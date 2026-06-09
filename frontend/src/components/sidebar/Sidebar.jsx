import { useState, useEffect } from "react";
import Icon            from "../Icon.jsx";
import SidebarChatItem from "./SidebarChatItem.jsx";
import SidebarDocItem  from "./SidebarDocItem.jsx";
import { PATHS, groupChats } from "../../constants.js";
import { getDocs }           from "../../services/api.js";


export default function Sidebar({ open, onClose, chats, activeId, onNew, onSwitch, onDelete ,username}) {
  const [tab,  setTab]  = useState("chats");
  const [docs, setDocs] = useState([]);
  const [dl,   setDl]   = useState(false);

  useEffect(() => { if (tab==="docs") load(); }, [tab]);

  const load = async () => {
    setDl(true);
    try { setDocs(await getDocs()); } catch { setDocs([]); } finally { setDl(false); }
  };

  const groups = groupChats(chats);

  return (
    <nav style={{
      width: open ? 260 : 0, minWidth: open ? 260 : 0,
      background:"#171717", display:"flex", flexDirection:"column",
      overflow:"hidden", flexShrink:0,
      borderRight:"1px solid rgba(255,255,255,.06)",
      transition:"width .22s cubic-bezier(.4,0,.2,1), min-width .22s cubic-bezier(.4,0,.2,1)",
    }}>

      {/* Logo + close */}
      <div style={{ display:"flex", alignItems:"center", padding:"14px 12px 10px", gap:6, flexShrink:0 }}>
        <div style={{ width:32, height:32, borderRadius:8, flexShrink:0,
          background:"linear-gradient(135deg,#a78bfa,#60a5fa)",
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:14, fontWeight:700, color:"#fff" }}>N</div>
        <span style={{ fontSize:15, fontWeight:600, color:"#ececec", flex:1, whiteSpace:"nowrap" }}>
          NexusRAG
        </span>
        <button onClick={onClose}
          style={{ background:"none", border:"none", cursor:"pointer", padding:4,
            borderRadius:6, color:"#9ca3af", display:"flex", transition:"color .13s" }}
          onMouseEnter={e => e.currentTarget.style.color="#ececec"}
          onMouseLeave={e => e.currentTarget.style.color="#9ca3af"}>
          <Icon path={PATHS.close} size={15} stroke="currentColor" />
        </button>
      </div>

      {/* New chat */}
      <div style={{ padding:"0 10px 8px", flexShrink:0 }}>
        <button onClick={onNew}
          style={{ width:"100%", display:"flex", alignItems:"center", gap:8,
            padding:"9px 12px", borderRadius:9, cursor:"pointer", fontFamily:"inherit",
            background:"transparent", border:"1px solid rgba(255,255,255,.12)",
            color:"#ececec", fontSize:13, fontWeight:500, transition:"background .13s" }}
          onMouseEnter={e => e.currentTarget.style.background="rgba(255,255,255,.07)"}
          onMouseLeave={e => e.currentTarget.style.background="transparent"}>
          <Icon path={PATHS.plus} size={15} stroke="#ececec" />
          New chat
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", padding:"0 10px 6px", gap:3, flexShrink:0 }}>
        {["chats","docs"].map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ flex:1, padding:"5px 0", borderRadius:7, fontSize:12, fontWeight:500,
              border:"none", cursor:"pointer", fontFamily:"inherit", transition:"all .13s",
              background: tab===t ? "rgba(255,255,255,.1)" : "transparent",
              color:      tab===t ? "#ececec" : "#9ca3af" }}>
            {t==="chats" ? "Chats" : "Documents"}
          </button>
        ))}
      </div>

      {/* Scrollable content */}
      <div style={{ flex:1, overflowY:"auto", padding:"0 10px 12px" }}>

        {/* CHATS */}
        {tab==="chats" && (
          <>
            {Object.entries(groups).map(([label, group]) =>
              group.length === 0 ? null : (
                <div key={label} style={{ marginBottom:6 }}>
                  <p style={{ fontSize:11, fontWeight:600, color:"#6b7280",
                    textTransform:"uppercase", letterSpacing:".06em", padding:"8px 2px 4px" }}>
                    {label}
                  </p>
                  {group.map(c => (
                    <SidebarChatItem key={c.id} chat={c} active={c.id===activeId}
                      onClick={() => onSwitch(c.id)} onDelete={() => onDelete(c.id)} />
                  ))}
                </div>
              )
            )}
            {chats.length===0 && (
              <p style={{ fontSize:12, color:"#6b7280", textAlign:"center", marginTop:24 }}>
                No conversations yet
              </p>
            )}
          </>
        )}

        {/* DOCS */}
        {tab==="docs" && (
          <>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"8px 2px 8px" }}>
              <p style={{ fontSize:11, fontWeight:600, color:"#6b7280", textTransform:"uppercase", letterSpacing:".06em" }}>
                Indexed Files
              </p>
              <button onClick={load}
                style={{ background:"none", border:"none", cursor:"pointer", padding:2, color:"#6b7280", display:"flex" }}>
                <Icon path={PATHS.refresh} size={13} stroke="#6b7280"
                  style={dl ? { animation:"spin 1s linear infinite" } : {}} />
              </button>
            </div>
            {dl && <p style={{ fontSize:12, color:"#6b7280", textAlign:"center" }}>Loading…</p>}
            {!dl && docs.length===0 && (
              <p style={{ fontSize:12, color:"#6b7280", textAlign:"center", padding:"20px 0", lineHeight:1.6 }}>
                No files indexed yet.<br />Upload via the + button in chat.
              </p>
            )}
            <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
              {docs.map((d,i) => <SidebarDocItem key={i} doc={d} />)}
            </div>
          </>
        )}
      </div>

      {/* User footer */}
      <div style={{ padding:"10px 12px", borderTop:"1px solid rgba(255,255,255,.06)",
        display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>
        <div style={{ width:28, height:28, borderRadius:"50%", flexShrink:0,
          background:"linear-gradient(135deg,#6366f1,#a78bfa)",
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:12, fontWeight:700, color:"#fff" }}>{username?.charAt(0)}</div>
        <div style={{ flex:1, overflow:"hidden" }}>
          <p style={{ fontSize:12, fontWeight:500, color:"#ececec", margin:0 }}>{username}</p>
        </div>
      </div>
    </nav>
  );
}