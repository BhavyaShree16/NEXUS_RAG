import { useState } from "react";
import Icon from "../Icon.jsx";
import { PATHS } from "../../constants.js";

export default function SidebarChatItem({ chat, active, onClick, onDelete }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display:"flex", alignItems:"center", gap:8, padding:"7px 10px",
        borderRadius:8, cursor:"pointer", userSelect:"none",
        background: active ? "rgba(255,255,255,.09)" : hov ? "rgba(255,255,255,.04)" : "transparent",
        transition:"background .13s" }}>
      <Icon path={PATHS.chat} size={13} stroke={active ? "#e5e7eb" : "#6b7280"} style={{ flexShrink:0 }} />
      <span style={{ flex:1, fontSize:13, color: active ? "#e5e7eb" : "#9ca3af",
        overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
        {chat.title}
      </span>
      {hov && (
        <button onClick={e => { e.stopPropagation(); onDelete(); }}
          style={{ background:"none", border:"none", cursor:"pointer", padding:2,
            display:"flex", alignItems:"center" }}>
          <Icon path={PATHS.trash} size={13} stroke="#6b7280" />
        </button>
      )}
    </div>
  );
}