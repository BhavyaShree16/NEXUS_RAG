# backend/ingest.py

import os
import fitz                     # PyMuPDF — reads PDFs
from docx import Document       # reads DOCX
from PIL import Image
from models import IngestResponse
from embedder import embed_text, embed_image
from vectorstore import add_chunks

# ─────────────────────────────────────────────
# Load Whisper ONCE at startup — loading takes
# ~10 seconds so we do it here, not per request.
# "base" model = good speed/accuracy balance.
# Switch to "small" for better accuracy if needed.
# ─────────────────────────────────────────────
try:
    import faster_whisper
    from faster_whisper import WhisperModel
    whisper_model = WhisperModel("base", device="cpu", compute_type="int8")
    WHISPER_BACKEND = "faster"
    print("faster-whisper loaded ✓")
except ImportError:
    import whisper
    whisper_model = whisper.load_model("base")
    WHISPER_BACKEND = "openai"
    print("openai-whisper loaded ✓")


def process_file(file_path: str, filename: str, username: str = "default") -> IngestResponse:
    from vectorstore import is_already_indexed
    if is_already_indexed(filename, username):
        return IngestResponse(
            filename=filename, chunks_created=0,
            modality="text", status="success",
            message="Already indexed"
        )
    ext = os.path.splitext(filename)[1].lower()
    if ext == ".pdf":   return _process_pdf(file_path, filename, username)
    elif ext == ".docx": return _process_docx(file_path, filename, username)
    elif ext in [".jpg",".jpeg",".png",".webp",".bmp"]: return _process_image(file_path, filename, username)
    elif ext in [".mp3",".wav",".m4a",".ogg",".flac"]: return _process_audio(file_path, filename, username)
    else:
        return IngestResponse(filename=filename, chunks_created=0,
            modality="unknown", status="error",
            message=f"Unsupported file type: {ext}")


def _chunk_text(text: str, chunk_size=500, overlap=50) -> list[str]:
    """
    Splits long text into overlapping chunks.

    chunk_size=500 chars ≈ 80-100 words per chunk — enough
    context for the LLM to give a meaningful answer.

    overlap=50 chars — ensures sentences at boundaries
    aren't cut off and lost between two chunks.
    """
    chunks, start = [], 0
    while start < len(text):
        chunks.append(text[start:start + chunk_size])
        start += chunk_size - overlap
    return [c.strip() for c in chunks if c.strip()]


def _process_pdf(file_path: str, filename: str, username: str) -> IngestResponse:
    doc = fitz.open(file_path)
    all_chunks = []

    for page_num, page in enumerate(doc):
        text = page.get_text().strip()
        if not text:
            continue

        for i, chunk in enumerate(_chunk_text(text)):
            all_chunks.append({
                "id": f"{filename}_p{page_num+1}_c{i}",
                "text": chunk,
                "embedding": embed_text(chunk),
                "metadata": {
                    "source_file": filename,
                    "page": page_num + 1,
                    "modality": "text",
                    "timestamp": None
                }
            })

    add_chunks(all_chunks,username)
    return IngestResponse(
        filename=filename,
        chunks_created=len(all_chunks),
        modality="text", status="success",
        message=f"Extracted {len(all_chunks)} chunks from {len(doc)} pages"
    )


def _process_docx(file_path: str, filename: str, username: str) -> IngestResponse:
    doc = Document(file_path)
    full_text = "\n".join(p.text for p in doc.paragraphs if p.text.strip())
    all_chunks = []

    for i, chunk in enumerate(_chunk_text(full_text)):
        all_chunks.append({
            "id": f"{filename}_c{i}",
            "text": chunk,
            "embedding": embed_text(chunk),
            "metadata": {
                "source_file": filename,
                "page": None,
                "modality": "text",
                "timestamp": None
            }
        })

    add_chunks(all_chunks, username)
    return IngestResponse(
        filename=filename,
        chunks_created=len(all_chunks),
        modality="text", status="success",
        message=f"Created {len(all_chunks)} chunks from DOCX"
    )


def _process_image(file_path: str, filename: str, username: str) -> IngestResponse:
    """
    Images are NOT chunked — one image = one chunk.
    CLIP embeds the entire image into a 512-dim vector.
    The text field stores a placeholder shown in citations.
    """
    image = Image.open(file_path).convert("RGB")
    embedding = embed_image(image)

    add_chunks([{
        "id": f"{filename}_img",
        "text": f"[IMAGE: {filename}]",
        "embedding": embedding,
        "metadata": {
            "source_file": filename,
            "page": None,
            "modality": "image",
            "timestamp": None
        }
    }],username)
    return IngestResponse(
        filename=filename, chunks_created=1,
        modality="image", status="success",
        message="Image embedded with CLIP"
    )


def _process_audio(file_path: str, filename: str, username: str) -> IngestResponse:
    """
    Audio pipeline:
    1. Whisper transcribes audio → text segments with timestamps
    2. Segments are buffered into ~500 char chunks
    3. Each chunk is embedded as text (sentence-transformers)
    4. Timestamp metadata lets React link back to exact audio position
    """
    all_chunks = []
    buffer, buffer_start = "", 0.0

    if WHISPER_BACKEND == "faster":
        segments, _ = whisper_model.transcribe(file_path, beam_size=5)
        segments = list(segments)
    else:
        result = whisper_model.transcribe(file_path)
        segments = result["segments"]

    for seg in segments:
        text = seg.text if WHISPER_BACKEND == "faster" else seg["text"]
        start = seg.start if WHISPER_BACKEND == "faster" else seg["start"]
        
        buffer += text + " "

        if len(buffer) >= 500:
            ts = f"{int(buffer_start//60):02d}:{int(buffer_start%60):02d}"
            all_chunks.append({
                "id": f"{filename}_t{int(buffer_start)}",
                "text": buffer.strip(),
                "embedding": embed_text(buffer.strip()),
                "metadata": {
                    "source_file": filename,
                    "page": None,
                    "modality": "audio",
                    "timestamp": ts
                }
            })
            buffer = ""
            buffer_start = start

    # Save any remaining text in buffer
    if buffer.strip():
        ts = f"{int(buffer_start//60):02d}:{int(buffer_start%60):02d}"
        all_chunks.append({
            "id": f"{filename}_t{int(buffer_start)}_end",
            "text": buffer.strip(),
            "embedding": embed_text(buffer.strip()),
            "metadata": {
                "source_file": filename, "page": None,
                "modality": "audio", "timestamp": ts
            }
        })

    add_chunks(all_chunks,username)
    return IngestResponse(
        filename=filename,
        chunks_created=len(all_chunks),
        modality="audio", status="success",
        message=f"Transcribed into {len(all_chunks)} chunks"
    )