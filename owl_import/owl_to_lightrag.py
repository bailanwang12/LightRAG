"""Convert the e-commerce after-sales OWL/SWRL ontology into a LightRAG custom KG.

Usage (run with the LightRAG virtualenv):
    python owl_to_lightrag.py --owl <file.owl> --dry-run
    python owl_to_lightrag.py --owl <file.owl> --import --drop-existing

The LightRAG API server must be stopped before --import: the JSON/NanoVectorDB
stores live in the server's memory and its next flush would overwrite the import.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict
from dataclasses import dataclass
from pathlib import Path

RDF = "http://www.w3.org/1999/02/22-rdf-syntax-ns#"
RDFS = "http://www.w3.org/2000/01/rdf-schema#"
OWL = "http://www.w3.org/2002/07/owl#"
SWRL = "http://www.w3.org/2003/11/swrl#"
SWRLB = "http://www.w3.org/2003/11/swrlb#"
XSD = "http://www.w3.org/2001/XMLSchema#"
XML_LANG = "{http://www.w3.org/XML/1998/namespace}lang"
ECAS = "urn:ontology:ecommerce-after-sales#"
RULES = "urn:ontology:ecommerce-after-sales:rules#"

LIGHTRAG_DIR = Path(__file__).resolve().parent.parent
FILE_PATH = "ecommerce_after_sales_with_swrl_v0.2.0.owl"
DOC_ID = "owl-ecommerce-after-sales-v0.2.0"

# Provenance and bookkeeping annotations carry hashes and locators that only add
# noise to retrieval.
SKIPPED_LITERAL_PROPS = {
    ECAS + "datasetSha256", ECAS + "sourceKind", ECAS + "sourceLocator",
    ECAS + "evidenceStatus", RULES + "coreSha256", RULES + "datasetSha256",
    RULES + "evidenceLocator", RULES + "evidenceStatus", RULES + "ruleId",
}

BUILTIN_SYMBOLS = {
    "lessThan": "<", "lessThanOrEqual": "<=", "greaterThan": ">",
    "greaterThanOrEqual": ">=", "equal": "=", "notEqual": "!=",
}


@dataclass(frozen=True)
class Literal:
    value: str
    lang: str | None = None
    datatype: str | None = None


class Graph:
    """Minimal RDF/XML reader covering the constructs this ontology uses."""

    def __init__(self) -> None:
        self.triples: list[tuple[str, str, object]] = []
        self._blank = 0

    def _new_blank(self) -> str:
        self._blank += 1
        return f"_:b{self._blank}"

    @staticmethod
    def _uri(tag: str) -> str:
        return tag[1:].replace("}", "", 1) if tag.startswith("{") else tag

    def parse(self, path: Path) -> None:
        root = ET.parse(path).getroot()
        for node in root:
            self._node(node)

    def _node(self, elem: ET.Element) -> str:
        about = elem.get(f"{{{RDF}}}about")
        node_id = elem.get(f"{{{RDF}}}nodeID")
        subject = about or (f"_:{node_id}" if node_id else self._new_blank())
        tag = self._uri(elem.tag)
        if tag != RDF + "Description":
            self.triples.append((subject, RDF + "type", tag))
        for prop in elem:
            self._property(subject, prop)
        return subject

    def _property(self, subject: str, prop: ET.Element) -> None:
        pred = self._uri(prop.tag)
        resource = prop.get(f"{{{RDF}}}resource")
        node_id = prop.get(f"{{{RDF}}}nodeID")
        parse_type = prop.get(f"{{{RDF}}}parseType")
        if resource is not None:
            self.triples.append((subject, pred, resource))
        elif node_id is not None:
            self.triples.append((subject, pred, f"_:{node_id}"))
        elif parse_type == "Collection":
            self.triples.append((subject, pred, [self._node(c) for c in prop]))
        elif parse_type == "Resource":
            blank = self._new_blank()
            for child in prop:
                self._property(blank, child)
            self.triples.append((subject, pred, blank))
        elif len(prop):
            for child in prop:
                self.triples.append((subject, pred, self._node(child)))
        else:
            self.triples.append((subject, pred, Literal(
                (prop.text or "").strip(), prop.get(XML_LANG),
                prop.get(f"{{{RDF}}}datatype"))))

    def index(self) -> dict[str, dict[str, list[object]]]:
        idx: dict[str, dict[str, list[object]]] = defaultdict(lambda: defaultdict(list))
        for s, p, o in self.triples:
            idx[s][p].append(o)
        return idx


def local(uri: str) -> str:
    return uri.rsplit("#", 1)[-1]


class Converter:
    def __init__(self, idx: dict[str, dict[str, list[object]]]) -> None:
        self.idx = idx
        self.classes = self._of_type(OWL + "Class")
        self.obj_props = self._of_type(OWL + "ObjectProperty")
        self.data_props = self._of_type(OWL + "DatatypeProperty")
        self.individuals = self._of_type(OWL + "NamedIndividual")
        self.rules = self._of_type(SWRL + "Imp")
        self.names: dict[str, str] = {}
        self.entities: list[dict] = []
        self.chunks: list[dict] = []
        # Unordered pair -> list of descriptions; LightRAG keeps only one edge per pair.
        self.relations: dict[tuple[str, str], dict] = {}

    def _of_type(self, type_uri: str) -> list[str]:
        return [s for s, props in self.idx.items()
                if not s.startswith("_:") and type_uri in props.get(RDF + "type", [])]

    def lit(self, uri: str, prop: str, lang: str | None = "zh") -> str:
        values = [o for o in self.idx.get(uri, {}).get(prop, []) if isinstance(o, Literal)]
        for v in values:
            if lang is None or v.lang == lang:
                return v.value
        return values[0].value if values else ""

    def label(self, uri: str) -> str:
        if uri in self.names:
            return self.names[uri]
        return self.lit(uri, RDFS + "label") or local(uri)

    def objs(self, uri: str, prop: str) -> list[object]:
        return self.idx.get(uri, {}).get(prop, [])

    # ---------- naming ----------
    def assign_names(self) -> None:
        candidates: dict[str, str] = {}
        for uri in self.classes + self.individuals:
            candidates[uri] = self.lit(uri, RDFS + "label") or local(uri)
        for uri in self.rules:
            candidates[uri] = f"规则 {local(uri)}"
        counts = defaultdict(int)
        for name in candidates.values():
            counts[name] += 1
        for uri, name in candidates.items():
            self.names[uri] = f"{name}（{local(uri)}）" if counts[name] > 1 else name

    # ---------- helpers ----------
    def add_entity(self, uri: str, entity_type: str, text: str) -> None:
        alias = f"src:{local(uri)}"
        self.chunks.append({"content": text, "source_id": alias, "file_path": FILE_PATH,
                            "chunk_order_index": len(self.chunks)})
        self.entities.append({"entity_name": self.names[uri], "entity_type": entity_type,
                              "description": text, "source_id": alias, "file_path": FILE_PATH})

    def add_relation(self, src: str, tgt: str, description: str, keywords: str) -> None:
        if src not in self.names or tgt not in self.names or src == tgt:
            return
        a, b = self.names[src], self.names[tgt]
        key = tuple(sorted((a, b)))
        rel = self.relations.setdefault(key, {
            "src_id": a, "tgt_id": b, "descriptions": [], "keywords": [],
            "source_id": f"src:{local(src)}", "file_path": FILE_PATH, "weight": 1.0})
        if description not in rel["descriptions"]:
            rel["descriptions"].append(description)
        for kw in keywords.split():
            if kw not in rel["keywords"]:
                rel["keywords"].append(kw)

    def describe_restriction(self, node: str) -> str:
        prop = next((o for o in self.objs(node, OWL + "onProperty") if isinstance(o, str)), "")
        target = next((o for o in self.objs(node, OWL + "onClass") + self.objs(node, OWL + "someValuesFrom")
                       + self.objs(node, OWL + "allValuesFrom") if isinstance(o, str)), "")
        prop_name = f"「{self.label(prop)}」" if prop else "某属性"
        has_value = self.objs(node, OWL + "hasValue")
        if has_value:
            value = has_value[0]
            shown = value.value if isinstance(value, Literal) else self.label(value)
            return f"的{prop_name}固定为「{shown}」"
        target_name = f"「{self.label(target)}」" if target else ""
        for key, text in (("qualifiedCardinality", "恰好 {n} 个"), ("cardinality", "恰好 {n} 个"),
                          ("minQualifiedCardinality", "至少 {n} 个"), ("minCardinality", "至少 {n} 个"),
                          ("maxQualifiedCardinality", "至多 {n} 个"), ("maxCardinality", "至多 {n} 个")):
            vals = [o for o in self.objs(node, OWL + key) if isinstance(o, Literal)]
            if vals:
                return f"通过{prop_name}关联{text.format(n=vals[0].value)}{target_name}"
        if self.objs(node, OWL + "someValuesFrom"):
            return f"通过{prop_name}至少关联一个{target_name}"
        if self.objs(node, OWL + "allValuesFrom"):
            return f"通过{prop_name}关联的对象只能是{target_name}"
        return f"受{prop_name}约束"

    # ---------- classes ----------
    def convert_classes(self) -> None:
        props_by_domain: dict[str, list[str]] = defaultdict(list)
        for p in self.data_props + self.obj_props:
            for d in self.objs(p, RDFS + "domain"):
                if isinstance(d, str):
                    props_by_domain[d].append(p)
        subclasses: dict[str, list[str]] = defaultdict(list)
        for c in self.classes:
            for parent in self.objs(c, RDFS + "subClassOf"):
                if isinstance(parent, str) and not parent.startswith("_:"):
                    subclasses[parent].append(c)

        for c in self.classes:
            lines = [f"{self.names[c]}（英文：{self.lit(c, RDFS + 'label', 'en') or local(c)}，标识 {local(c)}）是电商售后本体中的一个概念类。"]
            comment = self.lit(c, RDFS + "comment")
            if comment:
                lines.append(f"定义：{comment}")
            parents, restrictions = [], []
            for parent in self.objs(c, RDFS + "subClassOf"):
                if isinstance(parent, str) and parent.startswith("_:"):
                    restrictions.append(self.describe_restriction(parent))
                elif isinstance(parent, str):
                    parents.append(parent)
                    self.add_relation(c, parent, f"{self.names[c]}是{self.names[parent]}的一种（子类）。", "子类 继承 是一种")
            if parents:
                lines.append("上位类：" + "、".join(self.names[p] for p in parents) + "。")
            if subclasses.get(c):
                lines.append("下位类：" + "、".join(self.names[s] for s in subclasses[c]) + "。")
            for parent in self.objs(c, RDFS + "subClassOf"):
                if isinstance(parent, str) and parent.startswith("_:"):
                    for value in self.objs(parent, OWL + "hasValue"):
                        if isinstance(value, str):
                            self.add_relation(c, value, f"{self.names[c]}的「{self.label(self.objs(parent, OWL + 'onProperty')[0])}」固定为{self.label(value)}。",
                                              self.label(self.objs(parent, OWL + "onProperty")[0]))
            if restrictions:
                lines.append("约束：" + "；".join(f"每个{self.names[c]}{r}" for r in restrictions) + "。")
            disjoint = [o for o in self.objs(c, OWL + "disjointWith") if isinstance(o, str)]
            disjoint += [s for s, props in self.idx.items() if c in props.get(OWL + "disjointWith", [])]
            if disjoint:
                lines.append("与以下类互斥：" + "、".join(sorted({self.label(d) for d in disjoint})) + "。")
            prop_lines = []
            for p in props_by_domain.get(c, []):
                desc = f"「{self.label(p)}」({local(p)})"
                rng = [r for r in self.objs(p, RDFS + "range") if isinstance(r, str)]
                if rng:
                    desc += "，取值为" + "、".join(self.label(r) if r in self.names or not r.startswith(XSD) else local(r) for r in rng)
                prop_lines.append(desc)
            if prop_lines:
                lines.append("属性：" + "；".join(prop_lines) + "。")
            instances = [i for i in self.individuals if c in self.objs(i, RDF + "type")]
            if instances:
                lines.append("实例：" + "、".join(self.names[i] for i in instances) + "。")
            self.add_entity(c, "概念类", "\n".join(lines))

    # ---------- object properties as relations ----------
    def convert_object_properties(self) -> None:
        for p in self.obj_props:
            domains = [d for d in self.objs(p, RDFS + "domain") if isinstance(d, str)]
            ranges = [r for r in self.objs(p, RDFS + "range") if isinstance(r, str)]
            comment = self.lit(p, RDFS + "comment")
            text = f"{{d}}通过属性「{self.label(p)}」({local(p)})关联到{{r}}" + (f"：{comment}" if comment and comment != self.label(p) else "。")
            for d in domains:
                for r in ranges:
                    if d in self.names and r in self.names:
                        self.add_relation(d, r, text.format(d=self.names[d], r=self.names[r]), self.label(p))

    # ---------- individuals ----------
    def convert_individuals(self) -> None:
        for i in self.individuals:
            types = [t for t in self.objs(i, RDF + "type") if isinstance(t, str) and t in self.names]
            type_names = [self.names[t] for t in types]
            lines = [f"{self.names[i]}（英文：{self.lit(i, RDFS + 'label', 'en') or local(i)}，标识 {local(i)}）是"
                     + ("、".join(type_names) or "本体个体") + "的一个实例。"]
            comment = self.lit(i, RDFS + "comment")
            if comment:
                lines.append(f"说明：{comment}")
            for t in types:
                self.add_relation(i, t, f"{self.names[i]}是{self.names[t]}的实例。", "实例 类型")
            grouped: dict[str, list[str]] = defaultdict(list)
            for pred, values in self.idx[i].items():
                if pred in (RDF + "type", RDFS + "label", RDFS + "comment") or pred in SKIPPED_LITERAL_PROPS:
                    continue
                pname = "与之互不相同" if pred == OWL + "differentFrom" else (
                    self.label(pred) if pred in self.idx else local(pred))
                for v in values:
                    if isinstance(v, Literal):
                        grouped[pname].append(v.value)
                    elif isinstance(v, str):
                        grouped[pname].append(self.label(v))
                        # differentFrom links every state to every other state; it only adds noise as edges.
                        if pred != OWL + "differentFrom":
                            self.add_relation(i, v, f"{self.names[i]}「{pname}」{self.label(v)}。", pname)
            for pname, vals in grouped.items():
                lines.append(f"{pname}：" + "、".join(vals).rstrip("。.") + "。")
            entity_type = type_names[0] if type_names else "本体个体"
            self.add_entity(i, entity_type, "\n".join(lines))

    # ---------- SWRL rules ----------
    def _arg(self, value: object) -> str:
        if isinstance(value, Literal):
            return f'"{value.value}"'
        if isinstance(value, str):
            if self.is_variable(value):
                return "?" + local(value)[len("var_"):]
            return f"「{self.label(value)}」"
        return str(value)

    def is_variable(self, uri: str) -> bool:
        return SWRL + "Variable" in self.objs(uri, RDF + "type") or local(uri).startswith("var_")

    def _rdf_list(self, node: object) -> list[object]:
        if isinstance(node, list):
            return node
        items = []
        while isinstance(node, str) and node != RDF + "nil":
            first = self.objs(node, RDF + "first")
            if not first:
                break
            items.append(first[0])
            rest = self.objs(node, RDF + "rest")
            node = rest[0] if rest else RDF + "nil"
        return items

    def _atom(self, atom: str, refs: set[str]) -> str:
        atype = next((t for t in self.objs(atom, RDF + "type") if isinstance(t, str)), "")
        a1 = (self.objs(atom, SWRL + "argument1") or [None])[0]
        a2 = (self.objs(atom, SWRL + "argument2") or [None])[0]
        for a in (a1, a2):
            if isinstance(a, str) and a in self.names:
                refs.add(a)
        if atype == SWRL + "ClassAtom":
            cls = self.objs(atom, SWRL + "classPredicate")[0]
            refs.add(cls)
            return f"{self._arg(a1)} 属于{self._arg(cls)}"
        if atype in (SWRL + "IndividualPropertyAtom", SWRL + "DatavaluedPropertyAtom"):
            prop = self.objs(atom, SWRL + "propertyPredicate")[0]
            return f"{self._arg(a1)} 的「{self.label(prop)}」为 {self._arg(a2)}"
        if atype == SWRL + "BuiltinAtom":
            builtin = local(self.objs(atom, SWRL + "builtin")[0])
            args = [self._arg(a) for a in self._rdf_list(self.objs(atom, SWRL + "arguments")[0])]
            if builtin in BUILTIN_SYMBOLS and len(args) == 2:
                return f"{args[0]} {BUILTIN_SYMBOLS[builtin]} {args[1]}"
            return f"{builtin}({', '.join(args)})"
        if atype == SWRL + "DifferentIndividualsAtom":
            return f"{self._arg(a1)} 与 {self._arg(a2)} 不同"
        if atype == SWRL + "SameIndividualAtom":
            return f"{self._arg(a1)} 与 {self._arg(a2)} 相同"
        return f"{local(atype)}({self._arg(a1)}, {self._arg(a2)})"

    def convert_rules(self) -> None:
        for r in self.rules:
            body_refs: set[str] = set()
            head_refs: set[str] = set()
            body = [self._atom(a, body_refs) for a in self._rdf_list(self.objs(r, SWRL + "body")[0])]
            head = [self._atom(a, head_refs) for a in self._rdf_list(self.objs(r, SWRL + "head")[0])]
            title = self.lit(r, RDFS + "label")
            lines = [f"{self.names[r]} 是电商售后本体中的一条 SWRL 推理规则：{title.split('：', 1)[-1] if title else local(r)}。",
                     "如果：" + "；并且 ".join(body) + "，",
                     "那么：" + "；并且 ".join(head) + "。",
                     "说明：规则只在有明确证据时得出结论，缺少证据不等于条件不成立。"]
            self.add_entity(r, "推理规则", "\n".join(lines))
            for ref in head_refs:
                self.add_relation(r, ref, f"{self.names[r]}推导出与{self.names[ref]}相关的结论。", "推导 结论")
            for ref in body_refs - head_refs:
                self.add_relation(r, ref, f"{self.names[r]}的判断条件涉及{self.names[ref]}。", "条件 前提")

    def build(self) -> dict:
        self.assign_names()
        self.convert_classes()
        self.convert_object_properties()
        self.convert_individuals()
        self.convert_rules()
        relationships = []
        for rel in self.relations.values():
            relationships.append({
                "src_id": rel["src_id"], "tgt_id": rel["tgt_id"],
                "description": "\n".join(rel["descriptions"]),
                "keywords": " ".join(rel["keywords"]),
                "weight": rel["weight"], "source_id": rel["source_id"], "file_path": rel["file_path"]})
        return {"chunks": self.chunks, "entities": self.entities, "relationships": relationships}


def storage_kwargs() -> dict[str, str]:
    # The LightRAG constructor ignores the LIGHTRAG_*_STORAGE variables (only the API
    # server reads them), so pass them explicitly to hit the same backends as the server.
    mapping = {"kv_storage": "LIGHTRAG_KV_STORAGE", "vector_storage": "LIGHTRAG_VECTOR_STORAGE",
               "graph_storage": "LIGHTRAG_GRAPH_STORAGE", "doc_status_storage": "LIGHTRAG_DOC_STATUS_STORAGE"}
    return {arg: os.environ[env] for arg, env in mapping.items() if os.environ.get(env)}


async def import_kg(custom_kg: dict, drop_existing: bool, workspace: str) -> None:
    from dotenv import load_dotenv

    load_dotenv(LIGHTRAG_DIR / ".env", override=False)
    sys.path.insert(0, str(LIGHTRAG_DIR))
    from functools import partial

    from lightrag import LightRAG
    from lightrag.llm.openai import openai_embed
    from lightrag.utils import EmbeddingFunc

    async def no_llm(*_args, **_kwargs):
        raise RuntimeError("LLM calls are not expected during a custom KG import")

    model = os.environ["EMBEDDING_MODEL"]
    embedding = EmbeddingFunc(
        embedding_dim=int(os.environ.get("EMBEDDING_DIM", "1024")),
        func=partial(openai_embed.func, model=model,
                     base_url=os.environ["EMBEDDING_BINDING_HOST"],
                     api_key=os.environ["EMBEDDING_BINDING_API_KEY"]),
        max_token_size=8192,
        model_name=model,
    )
    rag = LightRAG(
        working_dir=str(LIGHTRAG_DIR / os.environ.get("WORKING_DIR", "rag_storage")),
        workspace=workspace,
        llm_model_func=no_llm,
        embedding_func=embedding,
        **storage_kwargs(),
    )
    await rag.initialize_storages()
    print(f"Graph storage: {type(rag.chunk_entity_relation_graph).__name__}")
    try:
        if drop_existing:
            storages = [rag.text_chunks, rag.full_docs, rag.full_entities, rag.full_relations,
                        rag.entity_chunks, rag.relation_chunks, rag.entities_vdb,
                        rag.relationships_vdb, rag.chunks_vdb, rag.chunk_entity_relation_graph,
                        rag.doc_status, rag.llm_response_cache]
            results = await asyncio.gather(*(s.drop() for s in storages), return_exceptions=True)
            failed = [r for r in results if isinstance(r, Exception)
                      or (isinstance(r, dict) and r.get("status") == "error")]
            if failed:
                raise RuntimeError(f"Dropping existing data failed: {failed}")
            print(f"Dropped existing data in workspace '{workspace or 'default'}'.")
        await rag.ainsert_custom_kg(custom_kg, full_doc_id=DOC_ID)
        print("Import finished.")
    finally:
        await rag.finalize_storages()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--owl", required=True, type=Path)
    parser.add_argument("--out", type=Path, default=Path(__file__).with_name("custom_kg.json"))
    parser.add_argument("--dry-run", action="store_true", help="only write the custom KG JSON")
    parser.add_argument("--import", dest="do_import", action="store_true")
    parser.add_argument("--drop-existing", action="store_true",
                        help="delete ALL existing data in the target workspace before importing")
    parser.add_argument("--workspace", default=os.environ.get("WORKSPACE", ""))
    args = parser.parse_args()

    graph = Graph()
    graph.parse(args.owl)
    custom_kg = Converter(graph.index()).build()
    args.out.write_text(json.dumps(custom_kg, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"chunks={len(custom_kg['chunks'])} entities={len(custom_kg['entities'])} "
          f"relationships={len(custom_kg['relationships'])} -> {args.out}")

    if args.do_import:
        asyncio.run(import_kg(custom_kg, args.drop_existing, args.workspace))
    elif not args.dry_run:
        print("Nothing imported. Pass --import to write into LightRAG.")


if __name__ == "__main__":
    main()
