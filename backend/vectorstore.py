# backend/vectorstore.py

import chromadb
from chromadb.config import Settings
from datetime import datetime
from typing import Optional
from models import SourceChunk, IndexedDocument

# ─────────────────────────────────────────────
# WHY THREE COLLECTIONS?
#
# Text and image vectors have DIFFERENT dimensions:
#   text vectors  → 384 dimensions (sentence-transformers)
#   image vectors → 512 dimensions (CLIP)
#
# ChromaDB requires all vectors in a collection to have
# the same dimension. So we MUST separate them.
#
# Audio is stored in text collection because audio chunks
# are embedded as text (via Whisper transcript).
# ─────────────────────────────────────────────

# PersistentClient saves everything to disk in ./chroma_db/
# Data survives server restarts — no re-indexing needed
def get_user_collections(username: str):
    """
    Each user gets their own isolated ChromaDB collections.
    user 'bhavya' gets collections 'text_chunks_bhavya' and 'image_chunks_bhavya'
    This means users can only search their own uploaded documents.
    """
    text_col = client.get_or_create_collection(
        name=f"text_chunks_{username}",
        metadata={"hnsw:space": "cosine"}
    )
    image_col = client.get_or_create_collection(
        name=f"image_chunks_{username}",
        metadata={"hnsw:space": "cosine"}
    )
    return text_col, image_col

client = chromadb.PersistentClient(
    path="./chroma_db",
    settings=Settings(anonymized_telemetry=False)
)

# Collection for text chunks (PDFs, DOCX, audio transcripts)
text_collection = client.get_or_create_collection(
    name="text_chunks",
    metadata={"hnsw:space": "cosine"}  # use cosine similarity
)

# Collection for image chunks (CLIP embeddings)
image_collection = client.get_or_create_collection(
    name="image_chunks",
    metadata={"hnsw:space": "cosine"}
)

def add_chunks(chunks: list[dict], username: str = "default"):
    if not chunks:
        return

    def clean_meta(meta: dict) -> dict:
        return { k: (v if v is not None else "") for k, v in meta.items() }

    text_col, image_col = get_user_collections(username)

    text_chunks = [c for c in chunks if c["metadata"]["modality"] != "image"]
    img_chunks  = [c for c in chunks if c["metadata"]["modality"] == "image"]

    if text_chunks:
        text_col.add(
            ids        = [c["id"] for c in text_chunks],
            embeddings = [c["embedding"] for c in text_chunks],
            documents  = [c["text"] for c in text_chunks],
            metadatas  = [clean_meta(c["metadata"]) for c in text_chunks]
        )

    if img_chunks:
        image_col.add(
            ids        = [c["id"] for c in img_chunks],
            embeddings = [c["embedding"] for c in img_chunks],
            documents  = [c["text"] for c in img_chunks],
            metadatas  = [clean_meta(c["metadata"]) for c in img_chunks]
        )


def search_text(query_vector: list[float], top_k: int = 5, username: str = "default") -> list:
    text_col, _ = get_user_collections(username)
    if text_col.count() == 0:
        return []
    results = text_col.query(
        query_embeddings=[query_vector],
        n_results=min(top_k, text_col.count())
    )
    return _parse_results(results)


def search_images(query_vector: list[float], top_k: int = 3, username: str = "default") -> list:
    _, image_col = get_user_collections(username)
    if image_col.count() == 0:
        return []
    results = image_col.query(
        query_embeddings=[query_vector],
        n_results=min(top_k, image_col.count())
    )
    return _parse_results(results)


def search_by_modality(query_vector: list[float], modality: str, top_k: int = 5, username: str = "default") -> list:
    text_col, image_col = get_user_collections(username)
    collection = image_col if modality == "image" else text_col
    if collection.count() == 0:
        return []
    where_filter = {"modality": modality} if modality != "image" else None
    results = collection.query(
        query_embeddings=[query_vector],
        n_results=min(top_k, collection.count()),
        where=where_filter
    )
    return _parse_results(results)


def get_all_sources(username: str = "default") -> list:
    text_col, image_col = get_user_collections(username)
    docs = {}

    for item in text_col.get(include=["metadatas"])["metadatas"]:
        fn = item.get("source_file", "unknown")
        if fn not in docs:
            docs[fn] = {"modality": item.get("modality","text"), "count": 0}
        docs[fn]["count"] += 1

    for item in image_col.get(include=["metadatas"])["metadatas"]:
        fn = item.get("source_file", "unknown")
        if fn not in docs:
            docs[fn] = {"modality": "image", "count": 0}
        docs[fn]["count"] += 1

    from models import IndexedDocument
    from datetime import datetime
    return [
        IndexedDocument(
            filename=fn,
            modality=info["modality"],
            chunks=info["count"],
            uploaded_at=datetime.now().strftime("%Y-%m-%d")
        )
        for fn, info in docs.items()
    ]


def is_already_indexed(filename: str, username: str = "default") -> bool:
    try:
        text_col, image_col = get_user_collections(username)
        results = text_col.get(where={"source_file": filename}, limit=1)
        if results["ids"]:
            return True
        results = image_col.get(where={"source_file": filename}, limit=1)
        return bool(results["ids"])
    except:
        return False


def _parse_results(results: dict) -> list[SourceChunk]:
    chunks = []
    if not results["ids"] or not results["ids"][0]:
        return chunks

    for i, chunk_id in enumerate(results["ids"][0]):
        meta  = results["metadatas"][0][i]
        text  = results["documents"][0][i]
        score = 1 - results["distances"][0][i]

        # page was stored as "" (empty string) because ChromaDB can't store None
        # convert it back to None or int
        raw_page = meta.get("page", "")
        if raw_page == "" or raw_page is None:
            page = None
        else:
            page = int(raw_page)

        # same for timestamp
        raw_ts = meta.get("timestamp", "")
        timestamp = None if raw_ts == "" else raw_ts

        chunks.append(SourceChunk(
            chunk_id    = chunk_id,
            text        = text,
            source_file = meta.get("source_file", "unknown"),
            page        = page,
            modality    = meta.get("modality", "text"),
            score       = round(score, 4),
            timestamp   = timestamp,
        ))

    return chunks
