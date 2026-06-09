# backend/generator.py

import re
from langchain_ollama import OllamaLLM
from models import SourceChunk

# ─────────────────────────────────────────────
# Mistral 7B running locally via Ollama
# Make sure Ollama is running before starting FastAPI:
#   ollama serve   (in a separate terminal)
# ─────────────────────────────────────────────
llm = OllamaLLM(model="mistral:7b-instruct", temperature=0.1)
# temperature=0.1 → more factual, less creative
# Lower = sticks closer to retrieved context = fewer hallucinations
print("Ollama LLM connected ✓")


def generate_answer(question: str, chunks: list[SourceChunk]) -> str:
    """
    Builds a prompt from retrieved chunks and asks Mistral to answer.

    The prompt structure:
    1. System instruction — tells it to ONLY use provided context
    2. Numbered context blocks — each chunk gets a [N] citation number
    3. The user's question

    The LLM is instructed to cite [1], [2] etc. in its answer.
    React uses these numbers to link to the original source.
    """

    # Build numbered context string
    context_parts = []
    for i, chunk in enumerate(chunks):
        if chunk.modality == "image":
            context_parts.append(f"[{i+1}] IMAGE SOURCE: {chunk.source_file}")
        elif chunk.modality == "audio":
            context_parts.append(
                f"[{i+1}] AUDIO ({chunk.source_file} at {chunk.timestamp}):\n{chunk.text}"
            )
        else:
            page_info = f" (page {chunk.page})" if chunk.page else ""
            context_parts.append(
                f"[{i+1}] DOCUMENT ({chunk.source_file}{page_info}):\n{chunk.text}"
            )

    context = "\n\n".join(context_parts)

    prompt = f"""You are a document intelligence assistant for a government centre.
Answer questions ONLY using the provided context below.
If the answer is not in the context, say: "I don't have that information in the uploaded documents."
Always cite your sources using the reference numbers like [1], [2] at the end of each relevant sentence.
Be concise and factual.

CONTEXT:
{context}

QUESTION: {question}

ANSWER:"""

    response = llm.invoke(prompt)
    return response.strip()