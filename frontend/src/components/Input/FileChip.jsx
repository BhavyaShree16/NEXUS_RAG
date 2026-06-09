import Icon from "../Icon.jsx";
import { PATHS, MODAL } from "../../constants.js";

export default function FileChip({ entry, onRemove }) {
  const m = MODAL[entry.modal] || MODAL.other;
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:5,
      padding:"3px 8px 3px 7px", borderRadius:8,
      background:m.bg, border:`1px solid ${m.color}44`,
      fontSize:11, color:m.color, flexShrink:0, maxWidth:190 }}>
      {entry.status==="uploading" && <Icon path={PATHS.spin} size={10} stroke={m.color} style={{ animation:"spin 1s linear infinite" }} />}
      {entry.status==="done"      && <Icon path={PATHS.check} size={10} stroke={m.color} />}
      {entry.status==="error"     && <Icon path={PATHS.close} size={10} stroke="#f87171" />}
      <span style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", flex:1 }}>
        {entry.file.name}
      </span>
      {entry.status==="uploading" && <span style={{ fontSize:10 }}>{entry.pct}%</span>}
      {entry.status!=="uploading" && (
        <button onClick={onRemove} style={{ background:"none", border:"none", cursor:"pointer",
          padding:0, color:m.color, fontSize:15, lineHeight:1, flexShrink:0 }}>×</button>
      )}
    </span>
  );
}