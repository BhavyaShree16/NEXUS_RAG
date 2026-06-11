# 🚀 NexusRAG

A multimodal Retrieval-Augmented Generation (RAG) platform that enables users to upload, index, and query documents, images, and audio using semantic search and AI-powered responses.

## ✨ Features

* 🔐 JWT-based Authentication
* 📄 Multimodal RAG (PDF, DOCX, Images, Audio)
* 👤 User-Specific Knowledge Bases
* 🔍 Semantic Search with ChromaDB
* 🤖 Agentic Query Processing
* 💬 AI-Powered Question Answering
* ⚡ FastAPI + React Architecture

## 🛠️ Tech Stack

**Frontend**

* React
* Vite
* JavaScript

**Backend**

* FastAPI
* Python

**AI & RAG**

* ChromaDB
* Sentence Transformers
* CLIP
* Whisper
* LangChain

**Authentication**

* JWT
* Passlib (bcrypt)

## 🚀 Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Runs on: `http://localhost:8000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on: `http://localhost:5173`


## 🎯 Highlights

* Multi-modal document intelligence
* Secure user-specific retrieval
* Agentic RAG workflow
* Local-first architecture
* Modern chat interface


