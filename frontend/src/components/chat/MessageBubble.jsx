import { useState } from "react";
import CitationBadge from "../Citations/CitationBadge.jsx";
import SourceCard    from "../Citations/SourceCard.jsx";

function Body({ text, sources, open, toggle }) {
  if (!text) return null;
  return (
    <>
      {text.split(/(\[\d+\])/g).map((p,i) => {
        const m = p.match(/^\[(\d+)\]$/);
        if (m) {
          const idx   = parseInt(m[1])-1;
          const chunk = (sources||[])[idx];
          if (chunk) return <CitationBadge key={i} num={m[1]} chunk={chunk} active={!!open[idx]} onClick={()=>toggle(idx)} />;
        }
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

export default function MessageBubble({ msg }) {
  const [open, setOpen] = useState({});
  const toggle = i => setOpen(p => ({...p, [i]:!p[i]}));

  if (msg.role === "user") return (
    <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:22 }}>
      <div style={{ maxWidth:"72%", background:"rgba(255,255,255,.07)",
        border:"1px solid rgba(255,255,255,.1)", borderRadius:"18px 4px 18px 18px",
        padding:"11px 16px", fontSize:14, color:"#e5e7eb", lineHeight:1.7, whiteSpace:"pre-wrap" }}>
        {msg.content}
      </div>
    </div>
  );

  return (
    <div style={{ display:"flex", gap:12, marginBottom:26, alignItems:"flex-start" }}>
      <div style={{ width:30, height:30, borderRadius:"50%", flexShrink:0,
        background:"linear-gradient(135deg,#a78bfa,#60a5fa)",
        display:"flex", alignItems:"center", justifyContent:"center",
        fontSize:12, fontWeight:700, color:"#fff" }}>N</div>
      <div style={{ flex:1, minWidth:0 }}>
        <p style={{ fontSize:12, fontWeight:600, color:"#6b7280", marginBottom:6 }}>NexusRAG</p>
        <div style={{ fontSize:14, color:"#e5e7eb", lineHeight:1.75, whiteSpace:"pre-wrap" }}>
          <Body text={msg.content} sources={msg.sources} open={open} toggle={toggle} />
        </div>
        {(msg.sources||[]).length > 0 && (
          <div style={{ marginTop:12 }}>
            <div style={{ display:"flex", flexWrap:"wrap", gap:5, alignItems:"center" }}>
              <span style={{ fontSize:11, color:"#4b5563" }}>Sources:</span>
              {msg.sources.map((c,i) => (
                <CitationBadge key={i} num={i+1} chunk={c} active={!!open[i]} onClick={()=>toggle(i)} />
              ))}
            </div>
            {msg.sources.map((c,i) => open[i] && <SourceCard key={i} chunk={c} num={i+1} />)}
          </div>
        )}
      </div>
    </div>
  );
}