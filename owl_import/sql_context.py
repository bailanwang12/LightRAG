"""Deterministic Text-to-SQL context: pick tables from LightRAG hits, then hand over whole table cards.

LightRAG decides which tables are relevant; it does not decide which text the
SQL model reads. Steps:

1. ``aquery_data`` (default mode hybrid) returns the hit entities in relevance
   order. Every entity's ``source_id`` is the card chunk of the table it belongs
   to, so each hit is a vote for one table.
2. Tables are scored by reciprocal rank fusion, ``sum(1 / (k + rank))``, so a
   table hit by several highly ranked entities beats one hit by many tail
   entities. The best ``--max-tables`` tables scoring at least ``--min-ratio``
   of the top score are kept.
3. Foreign-key edges between the kept tables are read from the graph. If the
   kept tables are not connected, the tables on the shortest foreign-key path
   (up to ``--max-hops`` edges) from the top table are added as bridges; tables
   with no such path are flagged in the context.
4. The full cards of the kept tables, the JOIN conditions and the question form
   the context. ``--generate`` sends it to the configured LLM for SQL.

Usage (repository virtualenv; the server may keep running: the LLM cache is
disabled, so nothing is written to the workspace):
    python owl_import/sql_context.py -q "查询操作日志时如何获取操作人的角色名称？"
    python owl_import/sql_context.py -q "..." --generate
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import re
import sys
from dataclasses import dataclass, field
from functools import partial
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import verify_import  # noqa: E402  (loads .env and puts the repository on sys.path)

from lightrag import LightRAG, QueryParam  # noqa: E402
from lightrag.llm.openai import openai_embed  # noqa: E402
from lightrag.utils import EmbeddingFunc  # noqa: E402

GRAPH_FIELD_SEP = "<SEP>"
CARD_TITLE = re.compile(r"^# 数据表：(.+)$", re.M)
CARD_TABLE = re.compile(r"^- 物理表名：(\S+)", re.M)

SQL_SYSTEM_PROMPT = """你是 MySQL 8.0 专家，根据给定的数据表卡片为用户问题编写一条可直接在 MySQL 8.0 上执行的查询 SQL。

一、表和字段
1. 只能使用卡片中出现的表和字段，不得臆造表、字段或外键。
2. 表名和字段名一律用反引号包裹，多表查询给每张表起简短别名，字段都带别名前缀。
3. 多表查询使用“表关联”中给出的 JOIN 条件；外键字段可能为空或需要保留本表全部记录时用 LEFT JOIN。

二、取值和过滤
4. 枚举字段按卡片“说明”列中的编码取值过滤，不要用中文含义作为值。字面量类型与字段类型一致：字符类型（char、varchar）的编码加单引号，如 `status_cd` = '1000'；整数类型不加引号，如 `del_flag` = 0。
5. 字段大多是 NOT NULL 并带默认值，“未填写”“无上级”通常存为 0 或空字符串 ''，不是 NULL；判断“为空”时按卡片说明选择 = 0、= '' 或 IS NULL。
6. 表有 `del_flag` 字段时，默认加上 `del_flag` = 0 排除已删除数据，除非用户要求包含已删除数据。“有效”“启用”等状态只在用户提到时才加。
7. 时间条件用范围写法，不要对字段套函数，以便使用索引。例如最近 7 天：`create_time` >= NOW() - INTERVAL 7 DAY；某一天：`create_time` >= '2026-11-01' AND `create_time` < '2026-11-02'。

三、MySQL 8.0 写法
8. 可以使用 WITH 公用表表达式和窗口函数；多级上下级（如父子角色）用 WITH RECURSIVE 递归查询。
9. 遵守 ONLY_FULL_GROUP_BY：SELECT 中的非聚合列必须出现在 GROUP BY 中。
10. 没有聚合的明细查询默认加 LIMIT 100，用户指定数量时按用户要求。
11. 只写 SELECT 查询，不写 INSERT、UPDATE、DELETE 和任何 DDL。

四、无法确定时
12. 问题有歧义（例如多张表都有“发送状态”）时，选最贴切的一种写出 SQL，并在说明中写明假设和其他可能。
13. 卡片信息不足以回答时，明确说明缺什么，不要猜。

输出：先给出一个 ```sql 代码块，再用几句话说明用到的表、关联、过滤条件和所做的假设。"""


@dataclass
class TableHit:
    name: str
    entity: str
    chunk_id: str
    card: str
    score: float = 0.0
    hits: list[str] = field(default_factory=list)
    bridge: bool = False


def open_rag(workspace: str) -> LightRAG:
    model = os.environ["EMBEDDING_MODEL"]
    mapping = {"kv_storage": "LIGHTRAG_KV_STORAGE", "vector_storage": "LIGHTRAG_VECTOR_STORAGE",
               "graph_storage": "LIGHTRAG_GRAPH_STORAGE", "doc_status_storage": "LIGHTRAG_DOC_STATUS_STORAGE"}
    return LightRAG(
        working_dir=str(verify_import.REPO_DIR / os.environ.get("WORKING_DIR", "rag_storage")),
        workspace=workspace, llm_model_func=verify_import.llm,
        # No cache writes: the API server may own this workspace's cache file at the same time.
        enable_llm_cache=False,
        embedding_func=EmbeddingFunc(
            embedding_dim=int(os.environ.get("EMBEDDING_DIM", "1024")),
            func=partial(openai_embed.func, model=model, base_url=os.environ["EMBEDDING_BINDING_HOST"],
                         api_key=os.environ["EMBEDDING_BINDING_API_KEY"]),
            max_token_size=int(os.environ.get("EMBEDDING_TOKEN_LIMIT", "8192")), model_name=model),
        **{arg: os.environ[env] for arg, env in mapping.items() if os.environ.get(env)},
    )


async def load_cards(rag: LightRAG, chunk_ids: list[str]) -> dict[str, TableHit]:
    """chunk id -> table, for the chunks that are table cards."""
    rows = await rag.text_chunks.get_by_ids(chunk_ids)
    cards = {}
    for chunk_id, row in zip(chunk_ids, rows):
        content = (row or {}).get("content", "")
        title, table = CARD_TITLE.search(content), CARD_TABLE.search(content)
        if title and table:
            cards[chunk_id] = TableHit(table.group(1), title.group(1).strip(), chunk_id, content)
    return cards


def score_tables(entities: list[dict], cards: dict[str, TableHit], k: int) -> list[TableHit]:
    tables: dict[str, TableHit] = {}
    for rank, ent in enumerate(entities):
        for chunk_id in dict.fromkeys(str(ent.get("source_id", "")).split(GRAPH_FIELD_SEP)):
            hit = cards.get(chunk_id)
            if hit:
                hit = tables.setdefault(hit.name, hit)
                hit.score += 1 / (k + rank)
                hit.hits.append(ent["entity_name"])
    return sorted(tables.values(), key=lambda t: t.score, reverse=True)


async def fk_edges(rag: LightRAG, tables: list[TableHit]) -> dict[tuple[str, str], str]:
    """Foreign-key edges among the given tables, keyed by (table name, table name)."""
    by_entity = {t.entity: t.name for t in tables}
    names = list(by_entity)
    pairs = [{"src": a, "tgt": b} for i, a in enumerate(names) for b in names[i + 1:]]
    pairs += [{"src": p["tgt"], "tgt": p["src"]} for p in pairs]
    found = await rag.chunk_entity_relation_graph.get_edges_batch(pairs) if pairs else {}
    edges = {}
    for (a, b), props in found.items():
        if "外键" in (props.get("keywords") or ""):
            edges.setdefault(tuple(sorted((by_entity[a], by_entity[b]))), props.get("description", ""))
    return edges


def components(names: list[str], edges: dict[tuple[str, str], str]) -> list[set[str]]:
    groups = [{n} for n in names]
    for a, b in edges:
        ga = next(g for g in groups if a in g)
        gb = next(g for g in groups if b in g)
        if ga is not gb:
            ga |= gb
            groups.remove(gb)
    return groups


async def table_neighbors(rag: LightRAG, entity: str, cache: dict[str, dict[str, dict]]) -> dict[str, dict]:
    """Tables linked to a table entity by a table-level foreign-key edge, with their node data."""
    if entity not in cache:
        graph = rag.chunk_entity_relation_graph
        others = list({b if a == entity else a for a, b in await graph.get_node_edges(entity) or []})
        nodes = await graph.get_nodes_batch(others) if others else {}
        cache[entity] = {o: n for o, n in nodes.items() if n and n.get("entity_type") == "数据表"}
    return cache[entity]


async def connect_tables(rag: LightRAG, selected: list[TableHit], known: dict[str, TableHit],
                         max_hops: int) -> tuple[list[TableHit], dict[tuple[str, str], str], list[str]]:
    """Add the intermediate tables of the shortest foreign-key path from the top table's group to
    each other group (at most ``max_hops`` edges). Returns tables, edges and unreachable tables."""
    cache: dict[str, dict[str, dict]] = {}
    unreachable: list[str] = []
    while True:
        edges = await fk_edges(rag, selected)
        groups = components([t.name for t in selected], edges)
        anchor = next(g for g in groups if selected[0].name in g)
        others = {t.entity for t in selected if t.name not in anchor and t.entity not in unreachable}
        if not others:
            return selected, edges, unreachable
        frontier = {t.entity: [t.entity] for t in selected if t.name in anchor}
        seen, path = set(frontier), None
        for _ in range(max_hops):
            nxt = {}
            for entity, trail in frontier.items():
                for other in await table_neighbors(rag, entity, cache):
                    if other in others:
                        path = trail + [other]
                        break
                    if other not in seen:
                        seen.add(other)
                        nxt[other] = trail + [other]
                if path:
                    break
            if path or not nxt:
                break
            frontier = nxt
        if not path:
            unreachable += sorted(others)
            continue
        for entity in path[1:-1]:
            hit = known.get(entity)
            if not hit:
                node = (await rag.chunk_entity_relation_graph.get_node(entity)) or {}
                chunk_id = str(node.get("source_id", "")).split(GRAPH_FIELD_SEP)[0]
                hit = (await load_cards(rag, [chunk_id])).get(chunk_id)
            if hit and hit not in selected:
                hit.bridge = True
                selected.append(hit)


def render_context(question: str, tables: list[TableHit], edges: dict[tuple[str, str], str],
                   unreachable: list[str]) -> str:
    out = [f"# 用户问题\n\n{question}\n", "# 选中的数据表\n"]
    for t in tables:
        out.append(f"- {t.entity}" + ("（桥接表，用于连接其他表）" if t.bridge else ""))
    out.append("\n# 表关联\n")
    out += [f"## {a} — {b}\n\n{desc}\n" for (a, b), desc in edges.items()] or ["选中的表之间没有外键关联。\n"]
    if unreachable:
        out.append("注意：" + "、".join(unreachable) + " 与其他选中表之间没有已声明的外键路径，"
                   "如需关联请根据卡片字段判断，并在回答中说明。\n")
    out.append("# 数据表卡片\n")
    out += [t.card + "\n" for t in tables]
    return "\n".join(out)


async def build_context(rag: LightRAG, question: str, mode: str, max_tables: int, min_ratio: float,
                        k: int, max_hops: int = 3) -> tuple[str, list[TableHit], list[TableHit], dict]:
    data = await rag.aquery_data(question, param=QueryParam(mode=mode, enable_rerank=False))
    entities = data.get("data", {}).get("entities", [])
    chunk_ids = list(dict.fromkeys(cid for e in entities
                                   for cid in str(e.get("source_id", "")).split(GRAPH_FIELD_SEP) if cid))
    cards = await load_cards(rag, chunk_ids)
    ranked = score_tables(entities, cards, k)
    if not ranked:
        raise SystemExit("No table was hit; rephrase the question or check the workspace.")
    top = ranked[0].score
    selected = [t for t in ranked[:max_tables] if t.score >= top * min_ratio]
    selected, edges, unreachable = await connect_tables(rag, selected, {t.entity: t for t in ranked}, max_hops)
    meta = {**data.get("metadata", {}), "unreachable": unreachable}
    return render_context(question, selected, edges, unreachable), selected, ranked, meta


async def main_async(args: argparse.Namespace) -> None:
    rag = open_rag(args.workspace)
    await rag.initialize_storages()
    try:
        context, selected, ranked, meta = await build_context(
            rag, args.question, args.mode, args.max_tables, args.min_ratio, args.rrf_k, args.max_hops)
    finally:
        await rag.finalize_storages()
    print("keywords:", json.dumps(meta.get("keywords", {}), ensure_ascii=False))
    print("\ntable scores (top 8):")
    chosen = {t.name for t in selected}
    for t in ranked[:8]:
        mark = "*" if t.name in chosen else " "
        print(f" {mark} {t.score:.3f}  {t.entity}  hits={len(t.hits)}: {'、'.join(t.hits[:6])}")
    for t in selected:
        if t.bridge:
            print(f" + bridge table {t.entity}")
    if meta.get("unreachable"):
        print(" ! no foreign-key path to: " + "、".join(meta["unreachable"]))
    if args.out:
        args.out.write_text(context, encoding="utf-8")
        print(f"\ncontext ({len(context)} chars) -> {args.out}")
    if args.generate:
        answer = await verify_import.llm(context, system_prompt=SQL_SYSTEM_PROMPT)
        print("\n=== SQL ===\n" + answer)
    elif not args.out:
        print("\n" + context)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("-q", "--question", required=True)
    parser.add_argument("--workspace", default=os.environ.get("WORKSPACE", ""))
    parser.add_argument("--mode", default="hybrid", choices=["local", "global", "hybrid", "mix"])
    parser.add_argument("--max-tables", type=int, default=3)
    parser.add_argument("--min-ratio", type=float, default=0.5, help="keep tables scoring >= ratio * top score")
    parser.add_argument("--rrf-k", type=int, default=10, help="rank offset in 1 / (k + rank)")
    parser.add_argument("--max-hops", type=int, default=3, help="longest foreign-key path searched for bridges")
    parser.add_argument("--out", type=Path, help="write the context markdown here")
    parser.add_argument("--generate", action="store_true", help="also ask the configured LLM for SQL")
    asyncio.run(main_async(parser.parse_args()))


if __name__ == "__main__":
    main()
