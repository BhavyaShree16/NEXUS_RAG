import { useState, useCallback } from "react";
import { uid } from "../constants.js";
import { query, agentQuery } from "../services/api.js";

const fresh = () => ({ id:uid(), title:"New conversation", messages:[], at:new Date().toISOString() });

export function useChat() {
  const init = fresh();
  const [chats,    setChats]    = useState([init]);
  const [activeId, setActive]   = useState(init.id);
  const [loading,  setLoading]  = useState(false);
  const [agent,    setAgent]    = useState(false);
  const [filter,   setFilter]   = useState(null);

  const active = chats.find(c => c.id === activeId) || chats[0];

  const push = useCallback((chatId, msg) =>
    setChats(p => p.map(c => c.id===chatId ? {...c, messages:[...c.messages, msg]} : c))
  , []);

  const title = useCallback((chatId, text) =>
    setChats(p => p.map(c =>
      c.id===chatId && c.title==="New conversation"
        ? {...c, title: text.slice(0,42)+(text.length>42?"…":"")}
        : c
    ))
  , []);

  const newChat = useCallback(() => {
    const c = fresh();
    setChats(p => [c, ...p]);
    setActive(c.id);
  }, []);

  const delChat = useCallback(id => {
    setChats(p => {
      const next = p.filter(c => c.id !== id);
      if (!next.length) { const c=fresh(); setActive(c.id); return [c]; }
      if (id === activeId) setActive(next[0].id);
      return next;
    });
  }, [activeId]);

  const send = useCallback(async (question) => {
    if (!question.trim() || loading) return;
    const cid = activeId;
    title(cid, question);
    push(cid, { id:uid(), role:"user", content:question });
    setLoading(true);
    try {
      const t0   = Date.now();
      const data = agent ? await agentQuery(question) : await query(question, 5, filter);
      push(cid, {
        id:uid(), role:"assistant",
        content:   data.answer || "No answer generated.",
        sources:   data.sources || [],
        time:      ((Date.now()-t0)/1000).toFixed(1),
        agent,
      });
    } catch {
      push(cid, { id:uid(), role:"assistant",
        content:"⚠️ Backend unreachable.\n\n• Run: uvicorn main:app --reload --port 8000\n• Run: ollama serve",
        sources:[] });
    } finally { setLoading(false); }
  }, [loading, activeId, agent, filter, push, title]);

  return { chats, active, activeId, loading, agent, filter,
           newChat, delChat, switchChat:setActive, send, setAgent, setFilter };
}