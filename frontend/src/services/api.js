// frontend/src/services/api.js
const BASE = "http://localhost:8000";

// Get token from localStorage
const getToken = () => localStorage.getItem("nexusrag_token");

const apiFetch = async (path, opts = {}) => {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...opts.headers,
  };
  const r = await fetch(BASE + path, { ...opts, headers });
  if (r.status === 401) {
    localStorage.removeItem("nexusrag_token");
    localStorage.removeItem("nexusrag_username");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  if (!r.ok) {
  const err = await r.json();
  throw new Error(err.detail || `HTTP ${r.status}`);
   }
  return r.json();
};

export const register = (username, password) =>
  apiFetch("/register", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

export const login = (username, password) =>
  apiFetch("/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

export const uploadFile = (file, onPct) =>
  new Promise((res, rej) => {
    const fd = new FormData();
    fd.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${BASE}/ingest`);
    const token = getToken();
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.upload.onprogress = e => onPct?.(Math.round(e.loaded*100/e.total));
    xhr.onload = () => {
      if (xhr.status === 401) { window.location.href = "/login"; return; }
      try { res(JSON.parse(xhr.responseText)); }
      catch { rej(new Error("bad json")); }
    };
    xhr.onerror = () => rej(new Error("network"));
    xhr.send(fd);
  });

export const query = (q, k=5, f=null) =>
  apiFetch("/query", {
    method: "POST",
    body: JSON.stringify({ question:q, top_k:k, modality_filter:f }),
  });

export const agentQuery = q =>
  apiFetch("/agent-query", {
    method: "POST",
    body: JSON.stringify({ question:q, top_k:5 }),
  });

export const getDocs = () =>
  apiFetch("/documents").then(d => d.documents || []);