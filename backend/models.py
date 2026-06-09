# backend/models.py

from pydantic import BaseModel
from typing import List, Optional

# ─────────────────────────────────────────────
# Represents ONE retrieved chunk from ChromaDB
# Could be a text chunk, image, or audio segment
# ─────────────────────────────────────────────
class SourceChunk(BaseModel):
    chunk_id: str            # unique ID: "report.pdf_page3_chunk2"
    text: str                # actual text content of the chunk
    source_file: str         # which file it came from: "report.pdf"
    page: Optional[int]      # page number (None for audio/image)
    modality: str            # "text", "image", or "audio"
    score: float             # similarity score: how relevant it is (0.0–1.0)
    timestamp: Optional[str] # for audio: "02:34" (None for text/image)

# ─────────────────────────────────────────────
# What React sends when the user types a question
# ─────────────────────────────────────────────
class QueryRequest(BaseModel):
    question: str                          # the user's question
    top_k: int = 5                         # how many chunks to retrieve
    modality_filter: Optional[str] = None  # filter: "text"/"image"/"audio"/None

# ─────────────────────────────────────────────
# What FastAPI sends BACK to React after answering
# ─────────────────────────────────────────────
class QueryResponse(BaseModel):
    answer: str                  # LLM's answer with [1][2] citations
    sources: List[SourceChunk]   # the chunks used to build the answer
    query_time_seconds: float    # how long the whole process took

# ─────────────────────────────────────────────
# What FastAPI sends back after a file is uploaded
# ─────────────────────────────────────────────
class IngestResponse(BaseModel):
    filename: str          # "report.pdf"
    chunks_created: int    # how many chunks were created from this file
    modality: str          # "text", "image", or "audio"
    status: str            # "success" or "error"
    message: str           # human-readable description

# ─────────────────────────────────────────────
# Represents one indexed document in the system
# Used by DocumentList in React to show what's uploaded
# ─────────────────────────────────────────────
class IndexedDocument(BaseModel):
    filename: str
    modality: str
    chunks: int
    uploaded_at: str

# ─────────────────────────────────────────────
# Agentic RAG — the agent decides which tools to use
# Each tool call the agent makes is logged here
# ─────────────────────────────────────────────
class AgentStep(BaseModel):
    tool_used: str     # "search_text", "search_image", "search_audio"
    query_used: str    # what query the agent searched with
    result_count: int  # how many chunks it found

class AgentQueryResponse(BaseModel):
    answer: str
    sources: List[SourceChunk]
    steps: List[AgentStep]       # shows the agent's reasoning chain
    query_time_seconds: float