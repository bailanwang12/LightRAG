"""Verify an ontology import: storage counts, Neo4j counts, and optional test queries.

Usage (repository virtualenv):
    python owl_import/verify_import.py --workspace iotc_cmp
    python owl_import/verify_import.py --workspace iotc_cmp \
        -q "短信发送状态有哪些取值？" -q "业务入口限制表怎么关联受理业务类型配置？"

Test queries call the configured LLM (LLM_* in .env).
"""

import argparse
import asyncio
import json
import os
import sys
from functools import partial
from pathlib import Path

from dotenv import load_dotenv

REPO_DIR = Path(__file__).resolve().parent.parent
load_dotenv(REPO_DIR / ".env", override=False)
sys.path.insert(0, str(REPO_DIR))

from lightrag import LightRAG, QueryParam  # noqa: E402
from lightrag.llm.openai import openai_complete_if_cache, openai_embed  # noqa: E402
from lightrag.utils import EmbeddingFunc  # noqa: E402

STORAGE_FILES = ["kv_store_text_chunks.json", "vdb_entities.json", "vdb_relationships.json",
                 "vdb_chunks.json", "kv_store_full_docs.json", "kv_store_llm_response_cache.json"]


def file_counts(storage: Path) -> None:
    for name in STORAGE_FILES:
        path = storage / name
        if not path.exists():
            print(f"{name}: missing")
            continue
        data = json.loads(path.read_text(encoding="utf-8"))
        count = len(data.get("data", [])) if isinstance(data, dict) and "data" in data else len(data)
        print(f"{name}: {count}")


def neo4j_counts(label: str) -> None:
    if os.environ.get("LIGHTRAG_GRAPH_STORAGE") != "Neo4JStorage":
        return
    from neo4j import GraphDatabase

    driver = GraphDatabase.driver(os.environ["NEO4J_URI"],
                                  auth=(os.environ["NEO4J_USERNAME"], os.environ["NEO4J_PASSWORD"]))
    with driver.session(database=os.environ.get("NEO4J_DATABASE", "neo4j")) as s:
        print(f"neo4j label '{label}' nodes:", s.run(f"MATCH (n:`{label}`) RETURN count(n) AS c").single()["c"])
        print(f"neo4j label '{label}' edges:",
              s.run(f"MATCH (:`{label}`)-[r]->(:`{label}`) RETURN count(r) AS c").single()["c"])
        print("entity types:", s.run(f"MATCH (n:`{label}`) RETURN n.entity_type AS t, count(*) AS c "
                                     "ORDER BY c DESC").data())
    driver.close()


async def llm(prompt, system_prompt=None, history_messages=None, **kwargs):
    return await openai_complete_if_cache(
        os.environ["LLM_MODEL"], prompt, system_prompt=system_prompt,
        history_messages=history_messages or [], base_url=os.environ["LLM_BINDING_HOST"],
        api_key=os.environ["LLM_BINDING_API_KEY"], **kwargs)


async def run_queries(working_dir: Path, workspace: str, questions: list[str], mode: str) -> None:
    model = os.environ["EMBEDDING_MODEL"]
    mapping = {"kv_storage": "LIGHTRAG_KV_STORAGE", "vector_storage": "LIGHTRAG_VECTOR_STORAGE",
               "graph_storage": "LIGHTRAG_GRAPH_STORAGE", "doc_status_storage": "LIGHTRAG_DOC_STATUS_STORAGE"}
    rag = LightRAG(
        working_dir=str(working_dir), workspace=workspace, llm_model_func=llm,
        embedding_func=EmbeddingFunc(
            embedding_dim=int(os.environ.get("EMBEDDING_DIM", "1024")),
            func=partial(openai_embed.func, model=model, base_url=os.environ["EMBEDDING_BINDING_HOST"],
                         api_key=os.environ["EMBEDDING_BINDING_API_KEY"]),
            max_token_size=int(os.environ.get("EMBEDDING_TOKEN_LIMIT", "8192")), model_name=model),
        **{arg: os.environ[env] for arg, env in mapping.items() if os.environ.get(env)},
    )
    await rag.initialize_storages()
    try:
        for q in questions:
            answer = await rag.aquery(q, param=QueryParam(mode=mode, enable_rerank=False))
            print(f"\n=== Q: {q}\n{answer}")
    finally:
        await rag.finalize_storages()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--workspace", default=os.environ.get("WORKSPACE", ""))
    parser.add_argument("-q", "--question", action="append", default=[], help="test question (repeatable)")
    parser.add_argument("--mode", default="mix", choices=["local", "global", "hybrid", "mix", "naive"])
    args = parser.parse_args()

    working_dir = REPO_DIR / os.environ.get("WORKING_DIR", "rag_storage")
    print(f"workspace: '{args.workspace or '(default)'}'")
    file_counts(working_dir / args.workspace if args.workspace else working_dir)
    neo4j_counts(args.workspace or "base")
    if args.question:
        asyncio.run(run_queries(working_dir, args.workspace, args.question, args.mode))


if __name__ == "__main__":
    main()
