import { useRef, useEffect } from "react";
import Icon       from "../Icon.jsx";
import FileChip   from "./FileChip.jsx";
import FilePicker from "./FilePicker.jsx";
import { PATHS }  from "../../constants.js";

export default function InputBox({ value, onChange, onSend, loading, agent, onAgentToggle, files, onFiles, onRemove }) {
  const ta = useRef(null);

  useEffect(() => {
    const el = ta.current; if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 180) + "px";
  }, [value]);

  const ok = (value.trim() || files.length > 0) && !loading;

  return (
    <div style={{ flexShrink:0, padding:"10px 20px 18px" }}>
      <div style={{ maxWidth:720, margin:"0 auto" }}>
        <FilePicker onFiles={onFiles}>
          {({ drag, open }) => (
            <div style={{
              borderRadius:16,
              border:`1.5px solid ${drag ? "#a78bfa" : "rgba(255,255,255,.13)"}`,
              background: drag ? "rgba(167,139,250,.07)" : "rgba(255,255,255,.05)",
              padding:"12px 14px 10px", transition:"all .15s",
            }}>
              {/* File chips */}
              {files.length > 0 && (
                <div style={{ display:"flex", flexWrap:"wrap", gap:5,
                  marginBottom:8, paddingBottom:8,
                  borderBottom:"1px solid rgba(255,255,255,.07)" }}>
                  {files.map(e => <FileChip key={e.id} entry={e} onRemove={() => onRemove(e.id)} />)}
                </div>
              )}

              {/* Textarea */}
              <textarea ref={ta} value={value}
                onChange={e => onChange(e.target.value)}
                onKeyDown={e => { if (e.key==="Enter" && !e.shiftKey) { e.preventDefault(); ok && onSend(); } }}
                placeholder={drag ? "Drop files here…" : "Ask anything about your documents…"}
                rows={1}
                style={{ width:"100%", background:"none", border:"none", outline:"none",
                  resize:"none", color:"#ececec", fontSize:15, lineHeight:1.6,
                  fontFamily:"inherit", minHeight:24, maxHeight:180, overflowY:"auto", display:"block" }}
              />

              {/* Toolbar */}
              <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:8 }}>
                {/* + button */}
                <button onClick={open} title="Attach files"
                  style={{ width:32, height:32, borderRadius:"50%", flexShrink:0, cursor:"pointer",
                    background:"rgba(255,255,255,.08)", border:"1px solid rgba(255,255,255,.12)",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    color:"#9ca3af", transition:"all .13s" }}
                  onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,.15)";e.currentTarget.style.color="#ececec";}}
                  onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,.08)";e.currentTarget.style.color="#9ca3af";}}>
                  <Icon path={PATHS.plus} size={16} stroke="currentColor" />
                </button>

                <span style={{ flex:1, fontSize:11, color:"#4b5563" }}>
                   {drag ? "Drop to upload" : " Drag & drop files"}
                </span>
   {/* ── AGENT TOGGLE — like Claude's model selector ── */}
                <button onClick={() => onAgentToggle(!agent)}
                    style={{ display:"flex", alignItems:"center", gap:5,
                    padding:"4px 10px", borderRadius:8, cursor:"pointer",
                    fontFamily:"inherit", fontSize:12, fontWeight:500,
                    background:"rgba(255,255,255,.06)",
                    border:"1px solid rgba(255,255,255,.1)",
                    color: agent ? "#fbbf24" : "#9ca3af",
                    transition:"all .13s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background="rgba(255,255,255,.11)"}
                    onMouseLeave={e => e.currentTarget.style.background="rgba(255,255,255,.06)"}>
                    <Icon path={PATHS.zap} size={12} stroke={agent ? "#fbbf24" : "#9ca3af"} />
                    {agent ? "Agent" : "Standard"}
                    <Icon path={PATHS.chevron} size={11} stroke={agent ? "#fbbf24" : "#9ca3af"} />
                </button>    {/* Send */}
                <button onClick={onSend} disabled={!ok}
                  style={{ width:34, height:34, borderRadius:9, flexShrink:0, border:"none",
                    cursor: ok ? "pointer" : "not-allowed", transition:"all .15s",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    background: ok ? "linear-gradient(135deg,#a78bfa,#60a5fa)" : "rgba(255,255,255,.08)" }}>
                  {loading
                    ? <Icon path={PATHS.spin} size={15} stroke="#fff" style={{ animation:"spin 1s linear infinite" }} />
                    : <Icon path={PATHS.send} size={15} stroke={ok ? "#fff" : "#4b5563"} />}
                </button>
              </div>
            </div>
          )}
        </FilePicker>
      </div>
    </div>
  );
}