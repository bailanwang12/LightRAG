"""Generate a reviewable enrichment file for schema_owl_to_lightrag.py.

For every table in the ontology this asks the configured LLM (LLM_* in .env)
for Chinese names of the tables, columns, foreign keys and record subsets that
the ontology leaves without one. With --reference-sql it also compares each
column's source DDL comment with the ontology annotation and records the DDL
comment verbatim as a note when the ontology lost information (code values
in particular). The DDL is reference material only: the converter never reads
it, it reads the JSON written here, which should be reviewed before import.

Usage (repository virtualenv):
    python owl_import/enrich_schema_owl.py --owl iotc_cmp.owl \
        --reference-sql iotc_cmp.sql --domain 物联网连接管理平台

Tables already enriched are skipped unless --force is given, so an interrupted
run resumes where it stopped.
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import os
import re
import sys
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from schema_owl_to_lightrag import REPO_DIR, Schema, Table  # noqa: E402

CODE_PATTERN = re.compile(r"(?<![\w.])(\d{1,6}|[A-Z][A-Z0-9_]{0,30})\s*[-=:：]\s*(?=[^\s,，;；、])")
NAME_MAX_LEN = 30


@dataclass
class DDLTable:
    name: str
    comment: str = ""
    columns: dict[str, str] = field(default_factory=dict)


def _unquote(text: str) -> str:
    text = text.replace("''", "'").replace("\\'", "'")
    return re.sub(r"\s*(\\[nrt])+\s*", " ", text).strip()


def parse_ddl(path: Path) -> dict[str, DDLTable]:
    text = path.read_text(encoding="utf-8", errors="replace")
    tables: dict[str, DDLTable] = {}
    block = re.compile(r"CREATE TABLE(?: IF NOT EXISTS)?\s+`?(\w+)`?\s*\((.*?)\n\)([^;]*);", re.S | re.I)
    column = re.compile(r"^\s*`(\w+)`\s.*?(?:COMMENT\s+'((?:[^'\\]|\\.|'')*)')?\s*,?\s*$", re.I)
    for m in block.finditer(text):
        table = DDLTable(m.group(1))
        tail = re.search(r"COMMENT\s*=\s*'((?:[^'\\]|\\.|'')*)'", m.group(3), re.I)
        table.comment = _unquote(tail.group(1)) if tail else ""
        for line in m.group(2).splitlines():
            cm = column.match(line)
            if cm:
                table.columns[cm.group(1)] = _unquote(cm.group(2) or "")
        tables[table.name] = table
    return tables


def missing_codes(ddl_comment: str, ontology_text: str) -> list[str]:
    codes = []
    for code in CODE_PATTERN.findall(ddl_comment):
        if not re.search(rf"(?<![\w]){re.escape(code)}(?![\w])", ontology_text) and code not in codes:
            codes.append(code)
    return codes


SYSTEM_PROMPT = """你是数据库元数据与业务术语专家，负责为本体中的数据表、字段等补充简洁准确的中文名。
规则：
1. 只为输入里 chinese_name 为 null 的条目给出中文名，已有中文名的不要输出。
2. 中文名 2~15 个字，使用该业务领域的常用术语；有源系统 DDL 注释时优先采用注释中的说法，
   去掉“，预留”“默认0”这类附加说明；缩写（ID、SIM、eSIM、APN、SKU、API、SMS 等）可保留。
3. 不要编造输入中没有依据的业务含义；实在无法判断时，按英文名直译。
4. missing_info_columns：列出 DDL 注释中包含、但本体注释（ontology_comment）中缺失的实质信息的字段名，
   例如编码取值、默认值含义、预留/废弃说明、单位。没有 DDL 注释或没有缺失时不要列出。
只输出 JSON，格式：
{"table_zh": "表中文名或null", "columns": {"物理字段名": "中文名"}, "object_properties": {"key": "中文名"},
 "subsets": {"key": "中文名"}, "missing_info_columns": ["物理字段名"]}"""


def table_payload(schema: Schema, t: Table, domain: str, ddl: DDLTable | None) -> dict:
    fks = [fk for fk in schema.fks if fk.src_key == t.key]
    return {
        "domain": domain,
        "table": {"physical_name": t.name, "english_labels": t.en, "chinese_name": t.zh or None,
                  "ontology_comments": t.comments, "ddl_table_comment": ddl.comment if ddl else None},
        "columns": [{"column": c.name, "type": c.datatype, "english_labels": c.en, "chinese_name": c.zh or None,
                     "ontology_comment": " ".join(c.comments),
                     "ddl_comment": ddl.columns.get(c.name) if ddl else None} for c in t.columns],
        "object_properties": [{"key": fk.key, "english_labels": fk.en, "chinese_name": fk.zh or None,
                               "comments": fk.comments} for fk in fks],
        "subsets": [{"key": k, "english_labels": schema.subsets[k].en,
                     "chinese_name": schema.subsets[k].zh or None,
                     "comments": schema.subsets[k].comments} for k in t.subsets],
    }


def _clean_name(value: object) -> str:
    if not isinstance(value, str):
        return ""
    value = value.strip().strip("\"'“”")
    return value if 0 < len(value) <= NAME_MAX_LEN and value.lower() != "null" else ""


async def ask_llm(client, model: str, payload: dict) -> dict:
    resp = await client.chat.completions.create(
        model=model, temperature=0, response_format={"type": "json_object"},
        messages=[{"role": "system", "content": SYSTEM_PROMPT},
                  {"role": "user", "content": json.dumps(payload, ensure_ascii=False)}])
    return json.loads(resp.choices[0].message.content or "{}")


async def enrich_table(schema: Schema, t: Table, ddl: DDLTable | None, domain: str,
                       client, model: str, overlay: dict) -> list[str]:
    """Fill overlay entries for one table; return the names the LLM failed to supply."""
    payload = table_payload(schema, t, domain, ddl)
    wanted_cols = {c.name for c in t.columns if not c.zh}
    answer: dict = {}
    for _ in range(2):
        answer = await ask_llm(client, model, payload)
        got = {k for k, v in (answer.get("columns") or {}).items() if _clean_name(v)}
        if wanted_cols <= got and (t.zh or _clean_name(answer.get("table_zh"))):
            break

    by_name = {c.name: c for c in t.columns}
    missing: list[str] = []
    entry = overlay["tables"].setdefault(t.key, {})
    if not t.zh:
        name = _clean_name(answer.get("table_zh"))
        if name:
            entry["zh"] = name
        else:
            missing.append(t.name)
    if ddl and ddl.comment and not any(ddl.comment in c for c in t.comments):
        entry["notes"] = [f"源系统表注释：{ddl.comment}"]
    if ddl:
        extra = [c for c in ddl.columns if c not in by_name]
        if extra:
            entry.setdefault("notes", []).append("源系统中另有未进入本体的字段：" + "、".join(extra))

    flagged = set(answer.get("missing_info_columns") or [])
    for c in t.columns:
        col_entry: dict = {}
        if not c.zh:
            name = _clean_name((answer.get("columns") or {}).get(c.name))
            if name:
                col_entry["zh"] = name
            else:
                missing.append(f"{t.name}.{c.name}")
        ddl_comment = ddl.columns.get(c.name, "") if ddl else ""
        ontology_text = " ".join(c.comments)
        if ddl_comment and (missing_codes(ddl_comment, ontology_text) or c.name in flagged):
            col_entry["notes"] = [f"源系统注释：{ddl_comment}"]
        if col_entry:
            overlay["columns"][c.key] = col_entry
        else:
            overlay["columns"].pop(c.key, None)
    for fk in schema.fks:
        if fk.src_key == t.key and not fk.zh:
            name = _clean_name((answer.get("object_properties") or {}).get(fk.key))
            if name:
                overlay["object_properties"][fk.key] = {"zh": name}
    for key in t.subsets:
        if not schema.subsets[key].zh:
            name = _clean_name((answer.get("subsets") or {}).get(key))
            if name:
                overlay["subsets"][key] = {"zh": name}
    entry["llm_done"] = True
    return missing


async def run(args: argparse.Namespace) -> None:
    from openai import AsyncOpenAI

    schema = Schema(args.owl)
    ddl_tables = parse_ddl(args.reference_sql) if args.reference_sql else {}
    out: Path = args.out or Path(__file__).with_name(f"{args.owl.stem}.enrich.json")
    overlay = json.loads(out.read_text(encoding="utf-8")) if out.exists() and not args.force else {}
    for section in ("tables", "columns", "object_properties", "subsets", "enums"):
        overlay.setdefault(section, {})
    overlay["meta"] = {
        "owl": args.owl.name, "owl_sha256": hashlib.sha256(args.owl.read_bytes()).hexdigest(),
        "reference_sql": args.reference_sql.name if args.reference_sql else None,
        "model": os.environ["LLM_MODEL"], "domain": args.domain,
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "note": "zh = LLM-suggested Chinese name (used only where the ontology has none); "
                "notes = source-system comments the ontology annotation lacks. Review before import.",
    }
    client = AsyncOpenAI(base_url=os.environ["LLM_BINDING_HOST"], api_key=os.environ["LLM_BINDING_API_KEY"],
                         timeout=180)
    todo = [t for t in schema.tables.values() if not overlay["tables"].get(t.key, {}).get("llm_done")]
    print(f"{len(schema.tables)} tables, {len(todo)} to enrich, DDL tables matched: "
          f"{sum(1 for t in schema.tables.values() if t.name in ddl_tables)}")
    sem = asyncio.Semaphore(args.concurrency)
    lock = asyncio.Lock()
    failures: dict[str, str] = {}
    unnamed: list[str] = []

    def save() -> None:
        out.write_text(json.dumps(overlay, ensure_ascii=False, indent=2), encoding="utf-8")

    async def one(t: Table) -> None:
        async with sem:
            try:
                miss = await enrich_table(schema, t, ddl_tables.get(t.name), args.domain,
                                          client, os.environ["LLM_MODEL"], overlay)
            except Exception as exc:  # keep going; the table stays pending for the next run
                failures[t.name] = f"{type(exc).__name__}: {exc}"[:300]
                return
            async with lock:
                unnamed.extend(miss)
                save()
                done = sum(1 for v in overlay["tables"].values() if v.get("llm_done"))
                print(f"  [{done}/{len(schema.tables)}] {t.name}")

    await asyncio.gather(*(one(t) for t in todo))
    save()
    print(f"enrichment -> {out}")
    if unnamed:
        print(f"LLM gave no Chinese name for {len(unnamed)} items: {', '.join(unnamed[:30])}")
    if failures:
        print(f"{len(failures)} tables failed and remain pending (rerun to retry):")
        for name, err in failures.items():
            print(f"  {name}: {err}")
        raise SystemExit(1)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--owl", required=True, type=Path)
    parser.add_argument("--reference-sql", type=Path, help="DDL used as reference for names and lost notes")
    parser.add_argument("--domain", default="业务系统")
    parser.add_argument("--out", type=Path, help="default owl_import/<stem>.enrich.json")
    parser.add_argument("--concurrency", type=int, default=4)
    parser.add_argument("--force", action="store_true", help="regenerate every table from scratch")
    args = parser.parse_args()

    from dotenv import load_dotenv

    load_dotenv(REPO_DIR / ".env", override=False)
    asyncio.run(run(args))


if __name__ == "__main__":
    main()
