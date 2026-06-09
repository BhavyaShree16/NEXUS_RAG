// frontend/src/pages/AuthPage.jsx
import { useState } from "react";
import { login, register } from "../services/api.js";

export default function AuthPage({ onAuth }) {
  const [mode, setMode]       = useState("login"); // login | register
  const [username, setUser]   = useState("");
  const [password, setPass]   = useState("");
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    if (!username.trim() || !password.trim()) {
      setError("Please fill in all fields"); return;
    }
    setLoading(true); setError("");
    try {
      const fn   = mode === "login" ? login : register;
      const data = await fn(username.trim(), password);
      localStorage.setItem("nexusrag_token",    data.access_token);
      localStorage.setItem("nexusrag_username", data.username);
      onAuth(data.username);
    } catch (e) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const onKey = e => { if (e.key === "Enter") handle(); };

  return (
    <div style={{ height:"100vh", display:"flex", alignItems:"center",
      justifyContent:"center", background:"#212121" }}>
      <div style={{ width:360, padding:"36px 32px",
        background:"#171717", borderRadius:16,
        border:"1px solid rgba(255,255,255,.08)" }}>

        {/* Logo */}
        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ width:48, height:48, borderRadius:12,
            background:"linear-gradient(135deg,#a78bfa,#60a5fa)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:20, fontWeight:700, color:"#fff", margin:"0 auto 12px" }}>N</div>
          <h1 style={{ fontSize:20, fontWeight:600, color:"#ececec", margin:0 }}>
            NexusRAG
          </h1>
          <p style={{ fontSize:12, color:"#6b7280", marginTop:4 }}>
            Offline Multimodal Document Intelligence
          </p>
        </div>

        {/* Tab switcher */}
        <div style={{ display:"flex", background:"rgba(255,255,255,.05)",
          borderRadius:8, padding:3, marginBottom:20 }}>
          {["login","register"].map(m => (
            <button key={m} onClick={() => { setMode(m); setError(""); }}
              style={{ flex:1, padding:"7px 0", borderRadius:6, border:"none",
                cursor:"pointer", fontSize:13, fontWeight:500, fontFamily:"inherit",
                background: mode===m ? "rgba(255,255,255,.1)" : "transparent",
                color:      mode===m ? "#ececec" : "#6b7280",
                transition:"all .15s" }}>
              {m === "login" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        {/* Inputs */}
        <div style={{ marginBottom:12 }}>
          <label style={{ fontSize:12, color:"#9ca3af", display:"block", marginBottom:5 }}>
            Username
          </label>
          <input value={username} onChange={e => setUser(e.target.value)}
            onKeyDown={onKey} placeholder="Enter username"
            style={{ width:"100%", padding:"10px 12px", borderRadius:8,
              background:"rgba(255,255,255,.06)",
              border:"1px solid rgba(255,255,255,.1)",
              color:"#ececec", fontSize:14, outline:"none",
              fontFamily:"inherit" }} />
        </div>

        <div style={{ marginBottom:16 }}>
          <label style={{ fontSize:12, color:"#9ca3af", display:"block", marginBottom:5 }}>
            Password
          </label>
          <input type="password" value={password}
            onChange={e => setPass(e.target.value)}
            onKeyDown={onKey} placeholder="Enter password"
            style={{ width:"100%", padding:"10px 12px", borderRadius:8,
              background:"rgba(255,255,255,.06)",
              border:"1px solid rgba(255,255,255,.1)",
              color:"#ececec", fontSize:14, outline:"none",
              fontFamily:"inherit" }} />
        </div>

        {/* Error */}
        {error && (
          <p style={{ fontSize:12, color:"#f87171", marginBottom:12,
            background:"rgba(248,113,113,.1)", padding:"8px 12px",
            borderRadius:6, border:"1px solid rgba(248,113,113,.2)" }}>
            {error}
          </p>
        )}

        {/* Submit */}
        <button onClick={handle} disabled={loading}
          style={{ width:"100%", padding:"11px 0", borderRadius:9,
            border:"none", cursor: loading ? "not-allowed" : "pointer",
            background:"linear-gradient(135deg,#a78bfa,#60a5fa)",
            color:"#fff", fontSize:14, fontWeight:600,
            fontFamily:"inherit", opacity: loading ? .7 : 1,
            transition:"opacity .15s" }}>
          {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
        </button>

        <p style={{ fontSize:11, color:"#4b5563", textAlign:"center", marginTop:16 }}>
          Runs fully offline · Mistral 7B · ChromaDB
        </p>
      </div>
    </div>
  );
}