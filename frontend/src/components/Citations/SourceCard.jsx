import Icon from "../Icon.jsx";
import { PATHS, MODAL } from "../../constants.js";

export default function SourceCard({ chunk, num }) {
  const m = MODAL[chunk?.modality] || MODAL.other;
  return (
    <div style={{ marginTop:6, padding:"10px 14px", borderRadius:9,
      background:"rgba(255,255,255,.025)",
      border:`1px solid ${m.color}22`, borderLeft:`3px solid ${m.color}` }}>
      <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:5, flexWrap:"wrap" }}>
        <Icon path={PATHS[m.icon]} size={12} stroke={m.color} />
        <span style={{ fontSize:11, fontWeight:600, color:m.color }}>[{num}]</span>
        <span style={{ fontSize:11, color:"#d1d5db", flex:1,
          overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
          {chunk.source_file}
        </span>
      </div>
      <p style={{ fontSize:12, color:"#9ca3af", lineHeight:1.65, margin:0 }}>
        {chunk.modality==="image"
          ? "📸 Retrieved via CLIP visual-semantic search"
          : (chunk.text||"").slice(0,300)+((chunk.text||"").length>300?"…":"")}
      </p>
    </div>
  );
}