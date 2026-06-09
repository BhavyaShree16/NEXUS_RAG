# backend/agent.py

from langchain_ollama import OllamaLLM
from embedder import embed_text, embed_text_with_clip
from vectorstore import search_text, search_images, search_by_modality
from models import SourceChunk, AgentStep

llm = OllamaLLM(model="mistral:7b-instruct", temperature=0.1)

def plan_query(question: str) -> dict:
    prompt = f"""You are a query planner for a document retrieval system.
Analyze this question and decide the best search strategy.

Question: {question}

Respond in this exact format:
MODALITIES: [list which to search: text, audio, image]
SUBQUERIES: [list 1-3 specific search queries to find the answer]
COMPLEXITY: [simple/complex]
NEEDS_COMPARISON: [yes/no]

Example:
MODALITIES: text, audio
SUBQUERIES: adidas ocean plastic programme, Parley partnership shoes
COMPLEXITY: simple
NEEDS_COMPARISON: no"""

    response = llm.invoke(prompt)
    plan = {
        "modalities": ["text", "audio", "image"],
        "subqueries": [question],
        "complexity": "simple",
        "needs_comparison": False
    }
    try:
        lines = response.strip().split("\n")
        for line in lines:
            if line.startswith("MODALITIES:"):
                val = line.split(":", 1)[1].strip()
                plan["modalities"] = [m.strip() for m in val.strip("[]").split(",")]
            elif line.startswith("SUBQUERIES:"):
                val = line.split(":", 1)[1].strip()
                plan["subqueries"] = [q.strip() for q in val.strip("[]").split(",")]
            elif line.startswith("COMPLEXITY:"):
                plan["complexity"] = line.split(":", 1)[1].strip().lower()
            elif line.startswith("NEEDS_COMPARISON:"):
                plan["needs_comparison"] = "yes" in line.lower()
    except:
        pass
    return plan


def evaluate_confidence(question: str, chunks: list) -> dict:
    if not chunks:
        return {"confident": False, "missing": "No relevant documents found", "score": 0}
    context = "\n".join([f"- {c.text[:150]}" for c in chunks[:5]])
    prompt = f"""You are evaluating whether retrieved document chunks can answer a question.

Question: {question}

Retrieved chunks:
{context}

Can these chunks answer the question?
Respond in this exact format:
CONFIDENT: yes/no
SCORE: 0-10
MISSING: what information is still needed (or 'nothing' if confident)"""

    try:
        response = llm.invoke(prompt)
        result = {"confident": True, "missing": "nothing", "score": 7}
        for line in response.strip().split("\n"):
            if line.startswith("CONFIDENT:"):
                result["confident"] = "yes" in line.lower()
            elif line.startswith("SCORE:"):
                try: result["score"] = int(line.split(":")[1].strip())
                except: pass
            elif line.startswith("MISSING:"):
                result["missing"] = line.split(":", 1)[1].strip()
        return result
    except:
        return {"confident": True, "missing": "nothing", "score": 5}


def rewrite_query(original: str, missing: str) -> str:
    prompt = f"""Rewrite this search query to find the missing information.

Original question: {original}
Missing information: {missing}

Write ONE improved search query that would find the missing information.
Just write the query, nothing else."""

    try:
        rewritten = llm.invoke(prompt).strip().strip('"\'').split('\n')[0]
        return rewritten if rewritten else original
    except:
        return original


def detect_contradictions(chunks: list, question: str) -> str:
    if len(chunks) < 2:
        return ""
    sources = {}
    for c in chunks:
        src = c.source_file
        if src not in sources:
            sources[src] = []
        sources[src].append(c.text[:200])
    if len(sources) < 2:
        return ""
    source_texts = "\n".join([
        f"From {src}: {' '.join(texts[:1])}"
        for src, texts in list(sources.items())[:3]
    ])
    prompt = f"""Check if these sources contradict each other regarding: {question}

{source_texts}

Do they contradict? Reply with:
CONTRADICTS: yes/no
DETAIL: brief explanation or 'none'"""

    try:
        response = llm.invoke(prompt)
        for line in response.split("\n"):
            if "CONTRADICTS: yes" in line.lower():
                detail_line = [l for l in response.split("\n") if "DETAIL:" in l]
                if detail_line:
                    return detail_line[0].split(":", 1)[1].strip()
        return ""
    except:
        return ""


def run_agent(question: str, username: str = "default") -> dict:  # ← added username
    all_chunks = []
    seen_ids   = set()
    steps      = []
    iterations = 0
    max_iterations = 3

    print(f"\n[Agent] Planning query: {question}")
    plan = plan_query(question)
    print(f"[Agent] Plan: {plan}")

    steps.append(AgentStep(
        tool_used="query_planner",
        query_used=question,
        result_count=len(plan["subqueries"])
    ))

    queries_to_run = plan["subqueries"]

    while iterations < max_iterations:
        iterations += 1
        new_chunks = []

        for subquery in queries_to_run:
            print(f"[Agent] Searching: '{subquery}'")
            text_vector = embed_text(subquery)

            if "text" in plan["modalities"] or iterations > 1:
                results = search_text(text_vector, top_k=4, username=username)  # ←
                for c in results:
                    if c.chunk_id not in seen_ids:
                        new_chunks.append(c); seen_ids.add(c.chunk_id)

            if "audio" in plan["modalities"] or iterations > 1:
                audio_results = search_by_modality(text_vector, "audio", top_k=2, username=username)  # ←
                for c in audio_results:
                    if c.chunk_id not in seen_ids:
                        new_chunks.append(c); seen_ids.add(c.chunk_id)

            if "image" in plan["modalities"]:
                clip_vector = embed_text_with_clip(subquery)
                img_results = search_images(clip_vector, top_k=2, username=username)  # ←
                for c in img_results:
                    if c.chunk_id not in seen_ids:
                        new_chunks.append(c); seen_ids.add(c.chunk_id)

        all_chunks.extend(new_chunks)

        steps.append(AgentStep(
            tool_used=f"search_iteration_{iterations}",
            query_used=str(queries_to_run),
            result_count=len(new_chunks)
        ))

        print(f"[Agent] Evaluating confidence with {len(all_chunks)} chunks...")
        evaluation = evaluate_confidence(question, all_chunks)
        print(f"[Agent] Confidence: {evaluation}")

        steps.append(AgentStep(
            tool_used="confidence_evaluator",
            query_used=f"score={evaluation['score']}, missing={evaluation['missing']}",
            result_count=evaluation["score"]
        ))

        if evaluation["confident"] or evaluation["score"] >= 6 or iterations >= max_iterations:
            print(f"[Agent] Confident enough, stopping search.")
            break

        print(f"[Agent] Not confident. Rewriting query...")
        rewritten = rewrite_query(question, evaluation["missing"])
        print(f"[Agent] Rewritten query: {rewritten}")

        steps.append(AgentStep(
            tool_used="query_rewriter",
            query_used=rewritten,
            result_count=0
        ))

        queries_to_run = [rewritten]

    contradiction_note = ""
    if plan["needs_comparison"] and len(all_chunks) >= 2:
        print("[Agent] Checking for contradictions...")
        contradiction_note = detect_contradictions(all_chunks, question)
        if contradiction_note:
            print(f"[Agent] Contradiction found: {contradiction_note}")
            steps.append(AgentStep(
                tool_used="contradiction_detector",
                query_used=question,
                result_count=1
            ))

    if not all_chunks:
        return {
            "answer": "I couldn't find relevant information in the uploaded documents.",
            "sources": [], "steps": steps
        }

    context_parts = []
    for i, chunk in enumerate(all_chunks[:8]):
        if chunk.modality == "image":
            context_parts.append(f"[{i+1}] IMAGE SOURCE: {chunk.source_file}")
        elif chunk.modality == "audio":
            context_parts.append(
                f"[{i+1}] AUDIO ({chunk.source_file} @ {chunk.timestamp}):\n{chunk.text}"
            )
        else:
            page_info = f" page {chunk.page}" if chunk.page else ""
            context_parts.append(
                f"[{i+1}] DOCUMENT ({chunk.source_file}{page_info}):\n{chunk.text}"
            )

    context = "\n\n".join(context_parts)
    contradiction_instruction = f"\nIMPORTANT: Note this contradiction found across sources: {contradiction_note}\n" if contradiction_note else ""
    comparison_instruction    = "\nThis question requires comparison. Explicitly compare what different sources say." if plan["needs_comparison"] else ""

    prompt = f"""You are an intelligent document assistant with access to multiple source types.
You have searched across documents, audio transcripts, and images to answer this question.
Synthesise ALL relevant information from the sources below.
Cite sources using [1], [2], etc.
If the same fact appears in multiple sources, note it is confirmed across sources.
{contradiction_instruction}{comparison_instruction}

SOURCES:
{context}

QUESTION: {question}

COMPREHENSIVE ANSWER:"""

    try:
        answer = llm.invoke(prompt)
        return {
            "answer": answer.strip(),
            "sources": all_chunks[:8],
            "steps": steps
        }
    except Exception as e:
        return {
            "answer": f"Error generating answer: {str(e)}",
            "sources": all_chunks[:8],
            "steps": steps
        }