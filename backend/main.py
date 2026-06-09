# backend/main.py
from fastapi import FastAPI, UploadFile, File, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
import time, shutil, os

from models import QueryRequest, QueryResponse, AgentQueryResponse, IngestResponse
from auth import (
    UserRegister, UserLogin, Token,
    register_user, authenticate_user,
    create_token, get_current_user
)
from ingest import process_file
from retriever import retrieve_chunks
from generator import generate_answer
from agent import run_agent

app = FastAPI(title="NexusRAG API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "./uploaded_files"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@app.get("/")
def health():
    return {"status": "NexusRAG running ✓"}


# ── Auth endpoints ────────────────────────────────────────────────
@app.post("/register")
def register(data: UserRegister):
    if len(data.username) < 3:
        raise HTTPException(400, "Username must be at least 3 characters")
    if len(data.password) < 6:
        raise HTTPException(400, "Password must be at least 6 characters")
    if not register_user(data.username, data.password):
        raise HTTPException(400, "Username already taken")
    token = create_token(data.username)
    return Token(
        access_token=token,
        token_type="bearer",
        username=data.username
    )


@app.post("/login")
def login(data: UserLogin):
    if not authenticate_user(data.username, data.password):
        raise HTTPException(401, "Invalid username or password")
    token = create_token(data.username)
    return Token(
        access_token=token,
        token_type="bearer",
        username=data.username
    )


@app.get("/me")
def me(username: str = Depends(get_current_user)):
    return {"username": username}


# ── Document endpoints ────────────────────────────────────────────
@app.post("/ingest", response_model=IngestResponse)
async def ingest(
    file: UploadFile = File(...),
    username: str = Depends(get_current_user)
):
    file_path = os.path.join(UPLOAD_DIR, f"{username}_{file.filename}")
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    try:
        return process_file(file_path, file.filename, username)
    except Exception as e:
        import traceback; traceback.print_exc()
        raise HTTPException(500, str(e))


@app.post("/query", response_model=QueryResponse)
async def query(
    req: QueryRequest,
    username: str = Depends(get_current_user)
):
    start = time.time()
    chunks = retrieve_chunks(req.question, req.top_k, req.modality_filter, username)
    if not chunks:
        return QueryResponse(
            answer="I couldn't find relevant information in your uploaded documents.",
            sources=[],
            query_time_seconds=round(time.time()-start, 2)
        )
    answer = generate_answer(req.question, chunks)
    return QueryResponse(
        answer=answer, sources=chunks,
        query_time_seconds=round(time.time()-start, 2)
    )


@app.post("/agent-query", response_model=AgentQueryResponse)
async def agent_query(
    req: QueryRequest,
    username: str = Depends(get_current_user)
):
    start = time.time()
    result = run_agent(req.question, username)
    return AgentQueryResponse(
        answer=result["answer"],
        sources=result.get("sources", []),
        steps=result.get("steps", []),
        query_time_seconds=round(time.time()-start, 2)
    )


@app.get("/documents")
def documents(username: str = Depends(get_current_user)):
    from vectorstore import get_all_sources
    return {"documents": get_all_sources(username)}