import Icon from "../Icon.jsx";
import { PATHS, MODAL } from "../../constants.js";

export default function SidebarDocItem({ doc }) {
  const m = MODAL[doc.modality] || MODAL.other;
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 10px",
      borderRadius:8, background:"rgba(255,255,255,.03)",
      border:"1px solid rgba(255,255,255,.06)" }}>
      <div style={{ width:26, height:26, borderRadius:7, background:m.bg, flexShrink:0,
        display:"flex", alignItems:"center", justifyContent:"center" }}>
        <Icon path={PATHS[m.icon]} size={13} stroke={m.color} />
      </div>
      <div style={{ flex:1, overflow:"hidden" }}>
        <p style={{ fontSize:12, color:"#d1d5db", margin:0,
          overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{doc.filename}</p>
      </div>
    </div>
  );
}