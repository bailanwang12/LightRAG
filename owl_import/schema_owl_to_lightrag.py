"""Convert a schema-derived OWL ontology into a LightRAG custom KG.

The ontology is expected to describe a relational schema: one owl:Class per
table (its datatype properties are the columns, prov:wasDerivedFrom points at
``.../provenance/<table>[/<column>]``), object properties for foreign keys or
categorical columns, column-less classes for code concepts, and subclasses of a
table class for record subsets.

The ontology is the only required input. ``--enrich`` adds the reviewable file
written by enrich_schema_owl.py (Chinese names, source-system notes); the
ontology always wins where it already carries a value.

Usage (repository virtualenv):
    python owl_import/schema_owl_to_lightrag.py --owl iotc_cmp.owl \
        --domain 物联网连接管理平台 --enrich owl_import/iotc_cmp.enrich.json --dry-run
    python owl_import/schema_owl_to_lightrag.py ... --import --workspace iotc_cmp --drop-existing

--import writes the target workspace directly. The API server must not be
serving that workspace while it runs: file-backed stores keep the data in
server memory and the server's next flush would overwrite the import.

Field-to-table membership edges ("字段 属于 包含") stay in the graph but are
removed from the relation vector store after every import, so global retrieval
only matches foreign-key, code-concept and subset relations. Anything that
rewrites relation vectors (rebuild_vdb, editing such an entity or relation in
the WebUI) brings some of them back; rerun with --prune-rel-vectors to remove
them again without re-importing.
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import os
import re
import sys
import urllib.error
import urllib.request
from collections import defaultdict
from dataclasses import dataclass, field
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from owl_to_lightrag import OWL, RDF, RDFS, Graph, Literal  # noqa: E402

REPO_DIR = Path(__file__).resolve().parent.parent
PROV = "http://www.w3.org/ns/prov#"

# Comments the generator emits for every element; they carry no meaning.
BOILERPLATE = re.compile(r"^(Data property|Object property|Class) generated from ", re.I)
# Bookkeeping columns: kept in the table card, not promoted to entities.
AUDIT_COLUMN = re.compile(
    r"^((create|update|modify)_(staff|date|time|user|by)|remark\d*|shard\d+"
    r"|(crt|use)_version|status_date)$", re.I)
# Human-readable columns worth selecting after joining to a referenced table.
LABEL_COLUMN = re.compile(r"(?:^|_)(name|title|code|nbr)$", re.I)
MEMBERSHIP_KEYWORDS = "字段 属于 包含"
FK_KEYWORDS = "外键 引用 关联条件 JOIN 表关联"


def local(uri: str) -> str:
    return re.split(r"[#/]", uri)[-1]


def has_cjk(text: str) -> bool:
    return bool(re.search(r"[\u4e00-\u9fff]", text))


@dataclass
class Named:
    key: str
    zh: str = ""
    zh_source: str = ""
    en: list[str] = field(default_factory=list)
    comments: list[str] = field(default_factory=list)
    notes: list[str] = field(default_factory=list)
    entity: str = ""

    @property
    def display(self) -> str:
        return self.zh or (self.en[0] if self.en else self.key)


@dataclass
class Column(Named):
    table_key: str = ""
    name: str = ""
    datatype: str = ""
    is_pk: bool = False
    fks: list["ForeignKey"] = field(default_factory=list)
    enum_key: str = ""


@dataclass
class ForeignKey(Named):
    src_key: str = ""
    src_column: str = ""
    tgt_key: str = ""
    tgt_column: str = ""


@dataclass
class Table(Named):
    name: str = ""
    columns: list[Column] = field(default_factory=list)
    pk: list[str] = field(default_factory=list)
    subsets: list[str] = field(default_factory=list)


@dataclass
class EnumConcept(Named):
    table_key: str = ""
    column: str = ""


@dataclass
class Subset(Named):
    parent_key: str = ""


class Schema:
    """Relational view of the ontology: tables, columns, FKs, code concepts, subsets."""

    def __init__(self, path: Path) -> None:
        graph = Graph()
        graph.parse(path)
        self.idx = graph.index()
        self.tables: dict[str, Table] = {}
        self.columns: dict[str, Column] = {}
        self.enums: dict[str, EnumConcept] = {}
        self.subsets: dict[str, Subset] = {}
        self.fks: list[ForeignKey] = []
        self.issues: list[str] = []
        self.dangling_parents: set[str] = set()
        self.restored_fk_columns: list[str] = []
        self._build()

    # ---------- RDF helpers ----------
    def objs(self, uri: str, prop: str) -> list[object]:
        return self.idx.get(uri, {}).get(prop, [])

    def _named(self, type_uri: str) -> list[str]:
        return sorted(s for s, props in self.idx.items()
                      if not s.startswith("_:") and type_uri in props.get(RDF + "type", []))

    def _fill(self, item: Named, uri: str) -> None:
        for o in self.objs(uri, RDFS + "label"):
            if not isinstance(o, Literal) or not o.value:
                continue
            if o.lang and o.lang.startswith("zh"):
                item.zh = item.zh or o.value.strip()
            elif o.value.strip() not in item.en:
                item.en.append(o.value.strip())
        item.zh_source = "ontology" if item.zh else ""
        comments = [o for o in self.objs(uri, RDFS + "comment") if isinstance(o, Literal) and o.value]
        comments.sort(key=lambda o: 0 if (o.lang or "").startswith("zh") else 1)
        for o in comments:
            text = o.value.strip()
            if not BOILERPLATE.match(text) and text not in item.comments:
                item.comments.append(text)

    def _provenance(self, uri: str) -> list[str]:
        for o in self.objs(uri, PROV + "wasDerivedFrom"):
            if isinstance(o, str) and "/provenance/" in o:
                return o.split("/provenance/", 1)[1].strip("/").split("/")
        return []

    def _rdf_list(self, node: object) -> list[object]:
        if isinstance(node, list):
            return node
        items: list[object] = []
        while isinstance(node, str) and node != RDF + "nil":
            first = self.objs(node, RDF + "first")
            if not first:
                break
            items.append(first[0])
            rest = self.objs(node, RDF + "rest")
            node = rest[0] if rest else RDF + "nil"
        return items

    def column(self, table_key: str, name: str) -> Column | None:
        table = self.tables.get(table_key)
        return next((c for c in table.columns if c.name == name), None) if table else None

    # ---------- build ----------
    def _build(self) -> None:
        classes = self._named(OWL + "Class")
        class_set = set(classes)
        dps = self._named(OWL + "DatatypeProperty")
        ops = self._named(OWL + "ObjectProperty")

        dp_domains: dict[str, list[str]] = defaultdict(list)
        for p in dps:
            domains = [d for d in self.objs(p, RDFS + "domain") if isinstance(d, str)]
            if not domains:
                self.issues.append(f"数据属性 {local(p)} 没有 domain，已忽略")
            for d in domains:
                dp_domains[d].append(p)

        parents = {c: [p for p in self.objs(c, RDFS + "subClassOf")
                       if isinstance(p, str) and not p.startswith("_:")] for c in classes}
        for c in classes:
            for p in parents[c]:
                if p not in class_set:
                    self.dangling_parents.add(local(p))

        # A class with columns is a table; a column-less subclass of a table is a
        # record subset; any other column-less class is a code concept.
        for c in classes:
            if not dp_domains.get(c):
                continue
            prov = self._provenance(c)
            table = Table(key=local(c), name=prov[0] if prov else local(c))
            self._fill(table, c)
            for p in sorted(dp_domains[c]):
                p_prov = self._provenance(p)
                col = Column(key=local(p), table_key=table.key,
                             name=p_prov[1] if len(p_prov) == 2 else local(p))
                self._fill(col, p)
                ranges = [local(r) for r in self.objs(p, RDFS + "range") if isinstance(r, str)]
                col.datatype = ranges[0] if ranges else ""
                table.columns.append(col)
                self.columns[col.key] = col
            for node in self.objs(c, OWL + "hasKey"):
                for item in self._rdf_list(node):
                    if isinstance(item, str) and item in self.idx and local(item) in self.columns:
                        name = self.columns[local(item)].name
                        if name not in table.pk:
                            table.pk.append(name)
            for col in table.columns:
                col.is_pk = col.name in table.pk
            self.tables[table.key] = table

        table_by_uri = {c: self.tables[local(c)] for c in classes if local(c) in self.tables}
        table_by_name = {t.name: t for t in self.tables.values()}
        for c in classes:
            if local(c) in self.tables:
                continue
            table_parents = [table_by_uri[p] for p in parents[c] if p in table_by_uri]
            if table_parents:
                sub = Subset(key=local(c), parent_key=table_parents[0].key)
                self._fill(sub, c)
                self.subsets[sub.key] = sub
                table_parents[0].subsets.append(sub.key)
                continue
            enum = EnumConcept(key=local(c))
            self._fill(enum, c)
            prov = self._provenance(c)
            if len(prov) == 2 and prov[0] in table_by_name:
                enum.table_key, enum.column = table_by_name[prov[0]].key, prov[1]
            self.enums[enum.key] = enum

        enum_by_uri = {c: self.enums[local(c)] for c in classes if local(c) in self.enums}
        for p in ops:
            prov = self._provenance(p)
            src_col = prov[1] if len(prov) == 2 else ""
            domains = [d for d in self.objs(p, RDFS + "domain") if isinstance(d, str)]
            ranges = [r for r in self.objs(p, RDFS + "range") if isinstance(r, str)]
            for d in domains:
                src = table_by_uri.get(d)
                if src is None:
                    self.issues.append(f"对象属性 {local(p)} 的 domain {local(d)} 不是数据表，已忽略")
                    continue
                for r in ranges:
                    if r in table_by_uri:
                        tgt = table_by_uri[r]
                        fk = ForeignKey(key=local(p), src_key=src.key, src_column=src_col,
                                        tgt_key=tgt.key, tgt_column=tgt.pk[0] if len(tgt.pk) == 1 else "")
                        self._fill(fk, p)
                        self.fks.append(fk)
                        if not (fk.src_column and fk.tgt_column):
                            self.issues.append(f"外键 {fk.key} 无法确定完整的关联条件")
                        col = self.column(src.key, src_col) if src_col else None
                        if col is None and src_col:
                            # FK columns are often emitted only as object properties;
                            # restore them so the table card lists every column.
                            target_pk = self.column(tgt.key, fk.tgt_column)
                            col = Column(key=f"{fk.key}__column", table_key=src.key, name=src_col,
                                         datatype=target_pk.datatype if target_pk else "",
                                         zh=fk.zh, zh_source=fk.zh_source, en=list(fk.en),
                                         comments=list(fk.comments))
                            src.columns.append(col)
                            self.columns[col.key] = col
                            self.restored_fk_columns.append(f"{src.name}.{src_col}")
                        if col:
                            col.fks.append(fk)
                    elif r in enum_by_uri:
                        enum = enum_by_uri[r]
                        if not enum.column and src_col:
                            enum.table_key, enum.column = src.key, src_col
                    else:
                        self.issues.append(f"对象属性 {local(p)} 的 range {local(r)} 未识别，已忽略")

        for enum in self.enums.values():
            col = self.column(enum.table_key, enum.column)
            if col:
                col.enum_key = enum.key
            else:
                self.issues.append(f"枚举概念 {enum.key} 找不到对应字段")

    # ---------- enrichment ----------
    def apply_enrichment(self, overlay: dict) -> None:
        def apply(item: Named, data: dict) -> None:
            zh = (data.get("zh") or "").strip()
            if zh and not item.zh:
                item.zh, item.zh_source = zh, "llm"
            for note in data.get("notes", []):
                if note and note not in item.notes:
                    item.notes.append(note)

        groups = (("tables", self.tables), ("columns", self.columns),
                  ("subsets", self.subsets), ("enums", self.enums))
        for section, items in groups:
            for key, data in overlay.get(section, {}).items():
                if key in items:
                    apply(items[key], data)
                else:
                    self.issues.append(f"增补文件中的 {section}.{key} 在本体中不存在，已忽略")
        fk_by_key = defaultdict(list)
        for fk in self.fks:
            fk_by_key[fk.key].append(fk)
        for key, data in overlay.get("object_properties", {}).items():
            for fk in fk_by_key.get(key, []):
                apply(fk, data)


def _cell(text: str) -> str:
    return text.replace("|", "/").replace("\n", " ").strip()


class KGBuilder:
    """Turn a Schema into LightRAG custom-KG chunks, entities and relationships."""

    def __init__(self, schema: Schema, domain: str, file_path: str) -> None:
        from lightrag.utils import normalize_entity_name

        self.s = schema
        self.domain = domain
        self.file_path = file_path
        self.normalize = normalize_entity_name
        self.used: set[str] = set()
        self.chunks: list[dict] = []
        self.entities: list[dict] = []
        self.relations: dict[tuple[str, str], dict] = {}

    # ---------- naming ----------
    def _assign(self, item: Named, raw: str) -> None:
        name = self.normalize(raw)
        if name in self.used:
            name = self.normalize(f"{raw}[{item.key}]")
        self.used.add(name)
        item.entity = name

    def assign_names(self) -> None:
        for t in self.s.tables.values():
            self._assign(t, t.name if t.display == t.name else f"{t.display}({t.name})")
        for t in self.s.tables.values():
            for c in t.columns:
                base = f"{t.name}.{c.name}"
                label = c.zh or (c.en[0] if c.en else "")
                self._assign(c, f"{base}({label})" if label and label != c.name else base)
        for e in self.s.enums.values():
            t = self.s.tables.get(e.table_key)
            self._assign(e, f"{e.display}({t.name}.{e.column})" if t else f"{e.display}(枚举)")
        for sub in self.s.subsets.values():
            parent = self.s.tables[sub.parent_key]
            self._assign(sub, f"{sub.display}({parent.name}子集)")

    def promoted(self, c: Column) -> bool:
        return c.is_pk or bool(c.fks) or bool(c.enum_key) or not AUDIT_COLUMN.match(c.name)

    # ---------- helpers ----------
    def join(self, fk: ForeignKey) -> str:
        src, tgt = self.s.tables[fk.src_key], self.s.tables[fk.tgt_key]
        if fk.src_column and fk.tgt_column:
            return f"{src.name}.{fk.src_column} = {tgt.name}.{fk.tgt_column}"
        return f"{src.name} -> {tgt.name}（关联字段未知）"

    @staticmethod
    def col_label(c: Column | None, name: str) -> str:
        return f"{name}({c.zh})" if c and c.zh else name

    def label_columns(self, t: Table, limit: int = 3) -> list[Column]:
        stem = t.name.split("_")[0].lower()
        rank = {"name": 0, "title": 1, "code": 2, "nbr": 2}
        found = [(c, LABEL_COLUMN.search(c.name)) for c in t.columns
                 if not c.is_pk and not c.fks and not AUDIT_COLUMN.match(c.name)]
        found = [(c, m) for c, m in found if m]
        found.sort(key=lambda x: (not x[0].name.lower().startswith(stem), rank[x[1].group(1).lower()]))
        return [c for c, _ in found[:limit]]

    @staticmethod
    def nullable(c: Column | None) -> bool | None:
        text = " ".join(c.comments + c.notes) if c else ""
        if re.search(r"\bnot null\b|non-nullable|不可为空|非空", text, re.I):
            return False
        if re.search(r"nullable|可为空|允许为空", text, re.I):
            return True
        return None

    def fk_description(self, fk: ForeignKey) -> str:
        src, tgt = self.s.tables[fk.src_key], self.s.tables[fk.tgt_key]
        if not (fk.src_column and fk.tgt_column):
            return f"外键关联：{src.entity} 引用 {tgt.entity}，本体未给出关联字段。"
        col = self.s.column(fk.src_key, fk.src_column)
        src_col = self.col_label(col, f"{src.name}.{fk.src_column}")
        tgt_col = self.col_label(self.s.column(fk.tgt_key, fk.tgt_column), f"{tgt.name}.{fk.tgt_column}")
        labels = self.label_columns(tgt)
        if src.key == tgt.key:
            pick = labels[0].name if labels else fk.tgt_column
            lines = [
                f"自关联外键：{src.entity}的字段 {src_col} 引用同一张表的 {tgt_col}，表示记录之间的上下级（父子）关系。",
                f"JOIN 条件：{self.join(fk)}。同一张表要用两个别名：c 是当前记录，p 是被引用的上级记录。",
                f"SQL 写法：SELECT c.*, p.{pick} AS parent_{pick} FROM {src.name} c "
                f"LEFT JOIN {src.name} p ON c.{fk.src_column} = p.{fk.tgt_column}",
                f"顶层记录没有上级，用 LEFT JOIN 保留它们；查询某条记录的下级，用 c.{fk.src_column} = 该记录的 "
                f"{fk.tgt_column} 过滤。",
            ]
        else:
            one_to_one = src.pk == [fk.src_column]
            lines = [f"外键关联（{'一对一' if one_to_one else '多对一'}）：{src.entity} 通过字段 {src_col} "
                     f"引用 {tgt.entity} 的 {tgt_col}。",
                     f"JOIN 条件：{self.join(fk)}。"]
            if one_to_one:
                lines.append(f"业务含义：每条{src.display}记录对应一条{tgt.display}记录。")
            else:
                lines.append(f"业务含义：每条{src.display}记录指向一条{tgt.display}记录，"
                             f"一条{tgt.display}记录可被多条{src.display}记录引用。")
            if labels:
                lines.append(f"关联后可从 {tgt.name} 取得：" + "、".join(self.col_label(c, c.name) for c in labels) + "。")
            nullable = self.nullable(col)
            select = ", ".join(f"b.{c.name}" for c in labels[:2]) or "b.*"
            lines.append(f"SQL 写法：SELECT a.*, {select} FROM {src.name} a {'LEFT JOIN' if nullable else 'JOIN'} "
                         f"{tgt.name} b ON a.{fk.src_column} = b.{fk.tgt_column}")
            if not one_to_one:
                lines.append(f"反向用法：查某个{tgt.display}下的{src.display}记录，用 {src.name}.{fk.src_column} 过滤；"
                             f"统计每个{tgt.display}的{src.display}数量，按 {src.name}.{fk.src_column} 分组。")
            lines.append({False: "外键字段不可为空，用 JOIN 不会丢失本表记录。",
                          True: f"外键字段可以为空；要保留没有关联的{src.display}记录，用 LEFT JOIN。",
                          None: f"本体未说明外键字段是否可以为空；需要保留全部{src.display}记录时用 LEFT JOIN。"}[nullable])
        if col and col.comments:
            lines.append("字段说明：" + " ".join(col.comments))
        return "\n".join(lines)

    def names_line(self, item: Named) -> str:
        parts = []
        if item.zh:
            parts.append(f"中文名：{item.zh}")
        if item.en:
            parts.append("英文名：" + "；".join(item.en))
        return "；".join(parts)

    def add_entity(self, item: Named, entity_type: str, lines: list[str], source: str) -> None:
        self.entities.append({"entity_name": item.entity, "entity_type": entity_type,
                              "description": "\n".join(x for x in lines if x),
                              "source_id": source, "file_path": self.file_path})

    def add_relation(self, src: str, tgt: str, description: str, keywords: str, source: str) -> None:
        if src == tgt:
            return
        rel = self.relations.setdefault(tuple(sorted((src, tgt))), {
            "src_id": src, "tgt_id": tgt, "descriptions": [], "keywords": [],
            "source_id": source, "file_path": self.file_path, "weight": 1.0})
        if description not in rel["descriptions"]:
            rel["descriptions"].append(description)
        for kw in keywords.split():
            if kw not in rel["keywords"]:
                rel["keywords"].append(kw)

    def inbound(self, t: Table) -> list[ForeignKey]:
        return [fk for fk in self.s.fks if fk.tgt_key == t.key]

    # ---------- table card ----------
    def card(self, t: Table) -> str:
        lines = [f"# 数据表：{t.entity}", "", f"- 物理表名：{t.name}"]
        if self.names_line(t):
            lines.append(f"- {self.names_line(t)}")
        lines.append(f"- 所属系统：{self.domain}")
        if t.comments:
            lines.append("- 用途：" + " ".join(t.comments))
        for note in t.notes:
            lines.append(f"- {note}")
        lines.append("- 主键：" + ("、".join(t.pk) if t.pk else "本体未声明"))
        out = [f"{self.join(fk)}（{self.s.tables[fk.tgt_key].entity}）" for fk in self.s.fks if fk.src_key == t.key]
        if out:
            lines.append("- 外键（本表引用其他表）：")
            lines += [f"  - {x}" for x in out]
        inc = [f"{self.join(fk)}（{self.s.tables[fk.src_key].entity}）" for fk in self.inbound(t)
               if fk.src_key != t.key]
        if inc:
            lines.append("- 被引用（其他表引用本表）：")
            lines += [f"  - {x}" for x in inc]
        for key in t.subsets:
            sub = self.s.subsets[key]
            lines.append(f"- 记录子集 {sub.entity}：" + " ".join(sub.comments))
        lines += ["", "## 字段", "", "| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |", "|---|---|---|---|---|---|"]
        for c in t.columns:
            keys = []
            if c.is_pk:
                keys.append("主键")
            for fk in c.fks:
                keys.append(f"外键→{self.s.tables[fk.tgt_key].name}.{fk.tgt_column or '?'}")
            if c.enum_key:
                keys.append(f"枚举：{self.s.enums[c.enum_key].display}")
            desc = " ".join(c.comments + c.notes)
            lines.append(f"| {c.name} | {_cell(c.zh)} | {_cell('；'.join(c.en))} | {c.datatype} | "
                         f"{_cell('；'.join(keys))} | {_cell(desc)} |")
        return "\n".join(lines)

    # ---------- build ----------
    def build(self) -> dict:
        self.assign_names()
        for t in self.s.tables.values():
            alias = f"card:{t.name}"
            self.chunks.append({"content": self.card(t), "source_id": alias,
                                "file_path": self.file_path, "chunk_order_index": len(self.chunks)})
            self._table(t, alias)
            for c in t.columns:
                if self.promoted(c):
                    self._column(t, c, alias)
            for key in t.subsets:
                self._subset(self.s.subsets[key], t, alias)
        for fk in self.s.fks:
            src, tgt = self.s.tables[fk.src_key], self.s.tables[fk.tgt_key]
            self.add_relation(src.entity, tgt.entity, self.fk_description(fk), FK_KEYWORDS, f"card:{src.name}")
        for e in self.s.enums.values():
            self._enum(e)
        self._overview_chunks()
        relationships = [{
            "src_id": r["src_id"], "tgt_id": r["tgt_id"], "description": "\n".join(r["descriptions"]),
            "keywords": " ".join(r["keywords"]), "weight": r["weight"],
            "source_id": r["source_id"], "file_path": r["file_path"]} for r in self.relations.values()]
        return {"chunks": self.chunks, "entities": self.entities, "relationships": relationships}

    def _table(self, t: Table, alias: str) -> None:
        lines = [f"{t.entity}是{self.domain}数据库中的一张数据表，物理表名 {t.name}。", self.names_line(t)]
        if t.comments:
            lines.append("用途：" + " ".join(t.comments))
        lines += t.notes
        lines.append("主键：" + ("、".join(t.pk) if t.pk else "本体未声明") + "。")
        business = [f"{c.name}({c.zh})" if c.zh else c.name for c in t.columns if not AUDIT_COLUMN.match(c.name)]
        audit = [c.name for c in t.columns if AUDIT_COLUMN.match(c.name)]
        lines.append("业务字段：" + "、".join(business) + "。")
        if audit:
            lines.append("通用字段：" + "、".join(audit) + "。")
        for fk in self.s.fks:
            if fk.src_key == t.key:
                lines.append(f"外键：{self.join(fk)}，引用{self.s.tables[fk.tgt_key].entity}。")
        for fk in self.inbound(t):
            if fk.src_key != t.key:
                lines.append(f"被引用：{self.join(fk)}，来自{self.s.tables[fk.src_key].entity}。")
        for c in t.columns:
            if c.enum_key:
                lines.append(f"字段 {c.name} 的取值属于枚举概念{self.s.enums[c.enum_key].entity}。")
        for key in t.subsets:
            lines.append(f"记录子集：{self.s.subsets[key].entity}。")
        self.add_entity(t, "数据表", lines, alias)

    def _column(self, t: Table, c: Column, alias: str) -> None:
        lines = [f"{c.entity}是数据表{t.entity}中的字段，物理字段名 {t.name}.{c.name}，数据类型 {c.datatype or '未声明'}。",
                 self.names_line(c)]
        if c.comments:
            lines.append("说明：" + " ".join(c.comments))
        lines += c.notes
        if c.is_pk:
            lines.append(f"该字段是数据表 {t.name} 的主键。")
        for fk in c.fks:
            tgt = self.s.tables[fk.tgt_key]
            lines.append(f"该字段是外键，关联条件 {self.join(fk)}，引用{tgt.entity}。")
            self.add_relation(c.entity, tgt.entity, self.fk_description(fk), FK_KEYWORDS, alias)
        if c.enum_key:
            enum = self.s.enums[c.enum_key]
            lines.append(f"取值属于枚举概念{enum.entity}。")
        self.add_entity(c, "字段", lines, alias)
        self.add_relation(c.entity, t.entity, f"{c.entity}是数据表{t.entity}的字段。", MEMBERSHIP_KEYWORDS, alias)

    def _subset(self, sub: Subset, t: Table, alias: str) -> None:
        lines = [f"{sub.entity}是数据表{t.entity}中满足特定条件的一类记录（记录子集）。", self.names_line(sub)]
        if sub.comments:
            lines.append("条件与说明：" + " ".join(sub.comments))
        lines += sub.notes
        self.add_entity(sub, "记录子集", lines, alias)
        self.add_relation(sub.entity, t.entity, f"{sub.entity}是数据表{t.entity}的记录子集。"
                          + (" " + " ".join(sub.comments) if sub.comments else ""), "子集 筛选条件", alias)

    def _enum(self, e: EnumConcept) -> None:
        t = self.s.tables.get(e.table_key)
        col = self.s.column(e.table_key, e.column) if t else None
        alias = f"card:{t.name}" if t else "catalog"
        where = f"，对应字段 {t.name}.{e.column}" if t else ""
        lines = [f"{e.entity}是{self.domain}中的枚举概念（分类取值）{where}。", self.names_line(e)]
        if e.comments:
            lines.append("说明：" + " ".join(e.comments))
        if col and (col.comments or col.notes):
            lines.append("字段说明（含编码取值）：" + " ".join(col.comments + col.notes))
        lines += e.notes
        self.add_entity(e, "枚举概念", lines, alias)
        if col:
            self.add_relation(col.entity, e.entity, f"字段{col.entity}的取值属于枚举概念{e.entity}。",
                              "取值 枚举 编码", alias)
        if t:
            self.add_relation(t.entity, e.entity, f"数据表{t.entity}的 {e.column} 字段取值属于{e.entity}。",
                              "取值 枚举 编码", alias)

    def _overview_chunks(self) -> None:
        rows = ["# " + f"{self.domain}数据库：数据表目录", "",
                "| 物理表名 | 中文名 | 英文名 | 主键 | 字段数 | 实体名 |", "|---|---|---|---|---|---|"]
        for t in sorted(self.s.tables.values(), key=lambda x: x.name):
            rows.append(f"| {t.name} | {_cell(t.zh)} | {_cell('；'.join(t.en))} | {'、'.join(t.pk)} | "
                        f"{len(t.columns)} | {_cell(t.entity)} |")
        self.chunks.append({"content": "\n".join(rows), "source_id": "catalog",
                            "file_path": self.file_path, "chunk_order_index": len(self.chunks)})
        rows = [f"# {self.domain}数据库：表关联与枚举字段", "", "## 外键关联（JOIN 条件）", ""]
        for fk in self.s.fks:
            rows.append(f"- {self.join(fk)}：{self.s.tables[fk.src_key].entity} 引用 {self.s.tables[fk.tgt_key].entity}")
        rows += ["", "## 枚举字段", ""]
        for e in self.s.enums.values():
            t = self.s.tables.get(e.table_key)
            rows.append(f"- {t.name + '.' + e.column if t else '未知字段'}：{e.entity}")
        self.chunks.append({"content": "\n".join(rows), "source_id": "join-map",
                            "file_path": self.file_path, "chunk_order_index": len(self.chunks)})


# ---------- report ----------
def write_report(path: Path, schema: Schema, builder: KGBuilder, kg: dict) -> dict:
    import tiktoken

    enc = tiktoken.get_encoding("o200k_base")
    chunk_tokens = sorted(((len(enc.encode(c["content"])), c["source_id"]) for c in kg["chunks"]), reverse=True)
    cols = list(schema.columns.values())
    stats = {
        "tables": len(schema.tables), "columns": len(cols), "foreign_keys": len(schema.fks),
        "enums": len(schema.enums), "subsets": len(schema.subsets),
        "chunks": len(kg["chunks"]), "entities": len(kg["entities"]), "relationships": len(kg["relationships"]),
        "column_entities": sum(1 for e in kg["entities"] if e["entity_type"] == "字段"),
        "relation_vectors_after_prune": len(kg["relationships"]) - len(membership_pairs(kg)),
        "max_chunk_tokens": chunk_tokens[0][0] if chunk_tokens else 0,
    }
    named = list(schema.tables.values()) + cols + list(schema.subsets.values()) + list(schema.enums.values())
    lines = ["# 本体转换报告", "", "## 统计", ""] + [f"- {k}: {v}" for k, v in stats.items()]
    lines += ["", "## 中文名来源", "",
              f"- 本体自带：{sum(1 for x in named if x.zh_source == 'ontology')}",
              f"- LLM 补全：{sum(1 for x in named if x.zh_source == 'llm')}",
              f"- 仍缺中文名：{sum(1 for x in named if not x.zh)}"]
    missing = [x.key for x in named if not x.zh]
    if missing:
        lines.append("  - " + "、".join(missing[:200]))
    lines += ["", "## 带源系统补充说明的条目", ""]
    for x in named:
        for n in x.notes:
            lines.append(f"- {x.entity or x.key}：{n}")
    lines += ["", "## 外键关联", ""] + [f"- {builder.join(fk)}（{fk.key}）" for fk in schema.fks]
    lines += ["", "## 枚举字段", ""] + [f"- {e.entity}" for e in schema.enums.values()]
    lines += ["", "## 由外键对象属性还原的字段", "", "- " + ("、".join(schema.restored_fk_columns) or "无")]
    lines += ["", "## 被丢弃的未声明父类引用", "", "- " + "、".join(sorted(schema.dangling_parents))]
    lines += ["", "## 问题", ""] + ([f"- {i}" for i in schema.issues] or ["- 无"])
    lines += ["", "## 最长的文本块（tokens, o200k 估算）", ""] + [f"- {s}: {n}" for n, s in chunk_tokens[:5]]
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return stats


# ---------- import ----------
def _check_server(workspace: str) -> None:
    host = os.environ.get("HOST", "127.0.0.1")
    host = "127.0.0.1" if host in ("", "0.0.0.0") else host
    url = f"http://{host}:{os.environ.get('PORT', '9621')}/health"
    try:
        with urllib.request.urlopen(url, timeout=3) as resp:
            config = json.load(resp).get("configuration", {})
    except (urllib.error.URLError, OSError, ValueError):
        return
    served = config.get("workspace")
    if served is None or served == workspace:
        raise SystemExit(f"LightRAG server at {url} is serving workspace '{served}'. "
                         "Stop it before importing into the same workspace, or choose another --workspace.")
    print(f"Server is running on workspace '{served}', different from target '{workspace}'; continuing.")


def membership_pairs(custom_kg: dict) -> list[tuple[str, str]]:
    """Relations that only say "column belongs to table" (merged FK edges are excluded)."""
    return [(r["src_id"], r["tgt_id"]) for r in custom_kg["relationships"] if r["keywords"] == MEMBERSHIP_KEYWORDS]


async def prune_relation_vectors(rag, pairs: list[tuple[str, str]]) -> None:
    from lightrag.utils import make_relation_vdb_ids

    ids = sorted({rel_id for src, tgt in pairs for rel_id in make_relation_vdb_ids(src, tgt)})
    if ids:
        await rag.relationships_vdb.delete(ids)
        await rag.relationships_vdb.index_done_callback()
    print(f"Removed {len(pairs)} field-membership relations from the relation vector store (graph edges kept).")


async def write_workspace(custom_kg: dict, doc_id: str, workspace: str, drop_existing: bool,
                          do_import: bool) -> None:
    from functools import partial

    from lightrag import LightRAG
    from lightrag.llm.openai import openai_embed
    from lightrag.utils import EmbeddingFunc

    async def no_llm(*_args, **_kwargs):
        raise RuntimeError("LLM calls are not expected during a custom KG import")

    model = os.environ["EMBEDDING_MODEL"]
    embedding = EmbeddingFunc(
        embedding_dim=int(os.environ.get("EMBEDDING_DIM", "1024")),
        func=partial(openai_embed.func, model=model, base_url=os.environ["EMBEDDING_BINDING_HOST"],
                     api_key=os.environ["EMBEDDING_BINDING_API_KEY"]),
        max_token_size=int(os.environ.get("EMBEDDING_TOKEN_LIMIT", "8192")),
        model_name=model,
    )
    # The constructor ignores LIGHTRAG_*_STORAGE (only the API server reads them).
    mapping = {"kv_storage": "LIGHTRAG_KV_STORAGE", "vector_storage": "LIGHTRAG_VECTOR_STORAGE",
               "graph_storage": "LIGHTRAG_GRAPH_STORAGE", "doc_status_storage": "LIGHTRAG_DOC_STATUS_STORAGE"}
    rag = LightRAG(
        working_dir=str(REPO_DIR / os.environ.get("WORKING_DIR", "rag_storage")),
        workspace=workspace, llm_model_func=no_llm, embedding_func=embedding,
        **{arg: os.environ[env] for arg, env in mapping.items() if os.environ.get(env)},
    )
    await rag.initialize_storages()
    print(f"Workspace '{workspace}', graph storage {type(rag.chunk_entity_relation_graph).__name__}")
    try:
        if do_import and drop_existing:
            storages = [rag.text_chunks, rag.full_docs, rag.full_entities, rag.full_relations,
                        rag.entity_chunks, rag.relation_chunks, rag.entities_vdb, rag.relationships_vdb,
                        rag.chunks_vdb, rag.chunk_entity_relation_graph, rag.doc_status, rag.llm_response_cache]
            results = await asyncio.gather(*(s.drop() for s in storages), return_exceptions=True)
            failed = [r for r in results if isinstance(r, Exception)
                      or (isinstance(r, dict) and r.get("status") == "error")]
            if failed:
                raise RuntimeError(f"Dropping existing data failed: {failed}")
            print(f"Dropped existing data in workspace '{workspace}'.")
        if do_import:
            await rag.ainsert_custom_kg(custom_kg, full_doc_id=doc_id)
            print("Import finished.")
        await prune_relation_vectors(rag, membership_pairs(custom_kg))
    finally:
        await rag.finalize_storages()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--owl", required=True, type=Path)
    parser.add_argument("--domain", default="业务系统", help="system name used in descriptions")
    parser.add_argument("--enrich", type=Path, help="enrichment JSON from enrich_schema_owl.py")
    parser.add_argument("--out", type=Path, help="custom KG JSON (default owl_import/<stem>.custom_kg.json)")
    parser.add_argument("--dry-run", action="store_true", help="only write the custom KG JSON and report")
    parser.add_argument("--import", dest="do_import", action="store_true")
    parser.add_argument("--workspace", help="target workspace (default: WORKSPACE from .env, else the OWL stem)")
    parser.add_argument("--drop-existing", action="store_true",
                        help="delete ALL existing data in the target workspace before importing")
    parser.add_argument("--prune-rel-vectors", action="store_true",
                        help="only remove field-membership relation vectors from an existing workspace (no import)")
    args = parser.parse_args()

    from dotenv import load_dotenv

    load_dotenv(REPO_DIR / ".env", override=False)
    sys.path.insert(0, str(REPO_DIR))

    stem = args.owl.stem
    out = args.out or Path(__file__).with_name(f"{stem}.custom_kg.json")
    schema = Schema(args.owl)
    digest = hashlib.sha256(args.owl.read_bytes())
    if args.enrich:
        overlay = json.loads(args.enrich.read_text(encoding="utf-8"))
        if overlay.get("meta", {}).get("owl_sha256") not in (None, hashlib.sha256(args.owl.read_bytes()).hexdigest()):
            print("WARNING: enrichment file was generated from a different version of the ontology.")
        schema.apply_enrichment(overlay)
        digest.update(args.enrich.read_bytes())
    builder = KGBuilder(schema, args.domain, args.owl.name)
    kg = builder.build()
    out.write_text(json.dumps(kg, ensure_ascii=False, indent=2), encoding="utf-8")
    report = out.with_name(f"{stem}.report.md")
    stats = write_report(report, schema, builder, kg)
    print(json.dumps(stats, ensure_ascii=False))
    print(f"custom KG -> {out}\nreport    -> {report}")

    if args.do_import or args.prune_rel_vectors:
        workspace = args.workspace or os.environ.get("WORKSPACE") or re.sub(r"[^a-zA-Z0-9_]", "_", stem)
        _check_server(workspace)
        doc_id = f"owl-{re.sub(r'[^a-zA-Z0-9_]', '_', stem)}-{digest.hexdigest()[:8]}"
        asyncio.run(write_workspace(kg, doc_id, workspace, args.drop_existing, args.do_import))
    elif not args.dry_run:
        print("Nothing imported. Pass --import to write into LightRAG.")


if __name__ == "__main__":
    main()
