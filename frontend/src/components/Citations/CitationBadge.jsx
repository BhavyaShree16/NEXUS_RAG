import Icon from "../Icon.jsx";
import { PATHS, MODAL } from "../../constants.js";

export default function CitationBadge({ num, chunk, active, onClick }) {
  const m = MODAL[chunk?.modality] || MODAL.other;
  return (
    <button onClick={onClick} style={{
      display:"inline-flex", alignItems:"center", gap:3,
      padding:"1px 7px", borderRadius:5, fontSize:11, fontWeight:600,
      border:`1px solid ${active ? m.color : "rgba(255,255,255,.12)"}`,
      background: active ? m.bg : "rgba(255,255,255,.04)",
      color: active ? m.color : "#9ca3af",
      cursor:"pointer", transition:"all .15s", fontFamily:"inherit",
      verticalAlign:"middle", margin:"0 2px",
    }}>
      <Icon path={PATHS[m.icon]} size={9} stroke={active ? m.color : "#9ca3af"} />
      {num}
    </button>
  );
}