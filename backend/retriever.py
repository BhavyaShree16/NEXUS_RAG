# backend/retriever.py

from sentence_transformers import CrossEncoder
from embedder import embed_text, embed_text_with_clip
from vectorstore import search_text, search_images, search_by_modality
from models import SourceChunk

reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")
print("Reranker loaded ✓")


def retrieve_chunks(
    question: str,
    top_k: int = 5,
    modality_filter: str = None,
    username: str = "default"        # ← added
) -> list[SourceChunk]:

    all_chunks = []

    if modality_filter:
        if modality_filter == "image":
            clip_vector = embed_text_with_clip(question)
            all_chunks = search_images(clip_vector, top_k=top_k * 2, username=username)
        else:
            text_vector = embed_text(question)
            all_chunks = search_by_modality(text_vector, modality_filter, top_k=top_k * 2, username=username)
    else:
        text_vector = embed_text(question)
        clip_vector = embed_text_with_clip(question)

        text_results  = search_text(text_vector, top_k=top_k * 2, username=username)
        image_results = search_images(clip_vector, top_k=3, username=username)

        all_chunks = text_results + image_results

    if not all_chunks:
        return []

    text_chunks  = [c for c in all_chunks if c.modality != "image"]
    image_chunks = [c for c in all_chunks if c.modality == "image"]

    if text_chunks:
        pairs  = [(question, c.text) for c in text_chunks]
        scores = reranker.predict(pairs)
        ranked = sorted(zip(scores, text_chunks), key=lambda x: x[0], reverse=True)
        text_chunks = [c for _, c in ranked[:top_k]]

    final = text_chunks + image_chunks[:2]
    return final[:top_k + 2]