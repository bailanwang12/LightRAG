"""Verify the ontology import: storage counts, Neo4j counts, and one test query."""

import asyncio
import json
import os
import sys
from functools import partial
from pathlib import Path

from dotenv import load_dotenv

LIGHTRAG_DIR = Path(r"D:\aiagent\lightrag\LightRAG")
load_dotenv(LIGHTRAG_DIR / ".env", override=False)
sys.path.insert(0, str(LIGHTRAG_DIR))

from neo4j import GraphDatabase  # noqa: E402

from lightrag import LightRAG, QueryParam  # noqa: E402
from lightrag.llm.openai import openai_complete_if_cache, openai_embed  # noqa: E402
from lightrag.utils import EmbeddingFunc  # noqa: E402

storage = LIGHTRAG_DIR / "rag_storage"
for name in ["kv_store_text_chunks.json", "vdb_entities.json", "vdb_relationships.json",
             "vdb_chunks.json", "kv_store_full_docs.json", "kv_store_llm_response_cache.json"]:
    path = storage / name
    if not path.exists():
        print(f"{name}: missing")
        continue
    data = json.loads(path.read_text(encoding="utf-8"))
    count = len(data.get("data", [])) if isinstance(data, dict) and "data" in data else len(data)
    print(f"{name}: {count}")

driver = GraphDatabase.driver(os.environ["NEO4J_URI"],
                              auth=(os.environ["NEO4J_USERNAME"], os.environ["NEO4J_PASSWORD"]))
with driver.session(database=os.environ.get("NEO4J_DATABASE", "neo4j")) as s:
    print("neo4j labels:", s.run("CALL db.labels() YIELD label RETURN collect(label) AS l").single()["l"])
    print("base nodes:", s.run("MATCH (n:base) RETURN count(n) AS c").single()["c"])
    print("base edges:", s.run("MATCH (:base)-[r]-(:base) RETURN count(r)/2 AS c").single()["c"])
    print("types:", s.run("MATCH (n:base) RETURN n.entity_type AS t, count(*) AS c ORDER BY c DESC").data())
    print("sample neighbours of 取消待处理订单动作类型:",
          s.run("MATCH (n:base {entity_id:'取消待处理订单动作类型'})-[]-(m) RETURN collect(m.entity_id)[..12] AS m").single()["m"])
driver.close()


async def llm(prompt, system_prompt=None, history_messages=None, **kwargs):
    return await openai_complete_if_cache(
        os.environ["LLM_MODEL"], prompt, system_prompt=system_prompt,
        history_messages=history_messages or [], base_url=os.environ["LLM_BINDING_HOST"],
        api_key=os.environ["LLM_BINDING_API_KEY"], **kwargs)


async def main():
    model = os.environ["EMBEDDING_MODEL"]
    rag = LightRAG(
        working_dir=str(storage),
        llm_model_func=llm,
        embedding_func=EmbeddingFunc(
            embedding_dim=int(os.environ.get("EMBEDDING_DIM", "1024")),
            func=partial(openai_embed.func, model=model,
                         base_url=os.environ["EMBEDDING_BINDING_HOST"],
                         api_key=os.environ["EMBEDDING_BINDING_API_KEY"]),
            max_token_size=8192, model_name=model),
        **{arg: os.environ[env] for arg, env in {
            "kv_storage": "LIGHTRAG_KV_STORAGE", "vector_storage": "LIGHTRAG_VECTOR_STORAGE",
            "graph_storage": "LIGHTRAG_GRAPH_STORAGE",
            "doc_status_storage": "LIGHTRAG_DOC_STATUS_STORAGE"}.items() if os.environ.get(env)},
    )
    await rag.initialize_storages()
    try:
        answer = await rag.aquery("取消一个订单需要满足哪些条件？", param=QueryParam(mode="hybrid"))
        print("=== ANSWER ===")
        print(answer)
    finally:
        await rag.finalize_storages()

asyncio.run(main())
