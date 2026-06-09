import { useState } from "react";
import Sidebar    from "./components/Sidebar/Sidebar.jsx";
import ChatWindow from "./components/Chat/ChatWindow.jsx";
import InputBox   from "./components/Input/InputBox.jsx";
import Icon       from "./components/Icon.jsx";
import { useChat }       from "./hooks/useChat.js";
import { useFileUpload } from "./hooks/useFileUpload.js";
import { PATHS }  from "./constants.js";
import AuthPage from "./pages/AuthPage.jsx";
export default function App() {
  const [sidebar, setSidebar] = useState(true);
  const [text,    setText]    = useState("");

  const { chats, active, activeId, loading, agent, filter,
          newChat, delChat, switchChat, send, setAgent, setFilter } = useChat();

  const { files, attach, remove, clear } = useFileUpload();
    const [user, setUser] = useState(
    localStorage.getItem("nexusrag_username") || null
  );

  const handleAuth = (username) => setUser(username);

  const handleLogout = () => {
    localStorage.removeItem("nexusrag_token");
    localStorage.removeItem("nexusrag_username");
    setUser(null);
  };

  // Show login page if not authenticated
  if (!user) return <AuthPage onAuth={handleAuth} />;
  const handleSend = () => {
    const q = text.trim() || (files.length ? "What can you tell me about the uploaded files?" : "");
    if (!q) return;
    send(q);
    setText("");
    clear();
  };

  return (
    <>
      <style>{`
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html,body,#root{height:100%;overflow:hidden}
        body{font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
             background:#212121;color:#ececec;-webkit-font-smoothing:antialiased}
        textarea,button,input{font-family:inherit}
        ::-webkit-scrollbar{width:5px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,.15);border-radius:4px}
        ::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,.25)}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes bounce{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-6px);opacity:1}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
        .msg{animation:fadeUp .2s ease-out}
      `}</style>

      <div style={{ display:"flex", height:"100vh", overflow:"hidden" }}>

        {/* ── SIDEBAR ── */}
        <Sidebar
          open={sidebar}
          username={user}
          onClose={() => setSidebar(false)}
          chats={chats}
          activeId={activeId}
          onNew={newChat}
          onSwitch={switchChat}
          onDelete={delChat}
        />

        {/* ── MAIN ── */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minWidth:0 }}>

          {/* Top bar */}
          <header style={{ height:48, flexShrink:0, display:"flex", alignItems:"center",
            padding:"0 16px", gap:8, borderBottom:"1px solid rgba(255,255,255,.06)" }}>
            {/* Logout button — right side of header */}
          
            {!sidebar && (
              <>
                <button onClick={() => setSidebar(true)}
                  style={{ background:"none", border:"none", cursor:"pointer", padding:4,
                    borderRadius:6, color:"#9ca3af", display:"flex", transition:"color .13s" }}
                  onMouseEnter={e => e.currentTarget.style.color="#ececec"}
                  onMouseLeave={e => e.currentTarget.style.color="#9ca3af"}>
                  <Icon path={PATHS.menu} size={18} stroke="currentColor" />
                </button>
                <button onClick={newChat}
                  style={{ background:"none", border:"none", cursor:"pointer", padding:4,
                    borderRadius:6, color:"#9ca3af", display:"flex", transition:"color .13s" }}
                  onMouseEnter={e => e.currentTarget.style.color="#ececec"}
                  onMouseLeave={e => e.currentTarget.style.color="#9ca3af"}>
                  <Icon path={PATHS.edit} size={18} stroke="currentColor" />
                </button>
              </>
            )}

            <span style={{ flex:1, fontSize:14, color:"#9ca3af",
              overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
              {active?.title || "NexusRAG"}
            </span>
              <button onClick={handleLogout}
              style={{ fontSize:11, padding:"3px 10px", borderRadius:20,
                border:"1px solid rgba(255,255,255,.1)", cursor:"pointer",
                background:"transparent", color:"#6b7280", fontFamily:"inherit",
                transition:"all .13s" }}
              onMouseEnter={e => e.currentTarget.style.color="#f87171"}
              onMouseLeave={e => e.currentTarget.style.color="#6b7280"}>
              Sign out
            </button>
          </header>

          {/* Scrollable chat */}
          <ChatWindow
            messages={active?.messages || []}
            loading={loading}
            onPick={t => setText(t)}
          />

          {/* Input */}
          <InputBox
            value={text}
            onChange={setText}
            onSend={handleSend}
            loading={loading}
            agent={agent}
            onAgentToggle={setAgent}  
            files={files}
            onFiles={attach}
            onRemove={remove}
          />
        </div>
      </div>
    </>
  );
}