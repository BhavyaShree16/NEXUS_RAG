function Chip({ text, onClick }) {
  return (
    <button onClick={onClick} style={{
      display:"block", width:"100%", maxWidth:480, margin:"0 auto 8px",
      padding:"11px 18px", borderRadius:12, textAlign:"left", cursor:"pointer",
      background:"rgba(255,255,255,.03)", border:"1px solid rgba(255,255,255,.08)",
      color:"#9ca3af", fontSize:13, fontFamily:"inherit", transition:"all .15s",
    }}
      onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,.07)";e.currentTarget.style.color="#ececec";}}
      onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,.03)";e.currentTarget.style.color="#9ca3af";}}
    >{text}</button>
  );
}

export default function EmptyState({ onPick }) {
  const chips = [
    "Show me the report about international development in 2024",
    "Show the report that references the screenshot taken at 14:32",
    "What does the audio say about the policy update?",
    "Summarise everything about the infrastructure project",
  ];
  return (
    <div style={{ textAlign:"center", paddingTop:80 }}>
      <div style={{ width:56, height:56, borderRadius:16, margin:"0 auto 20px",
        background:"linear-gradient(135deg,#a78bfa,#60a5fa)",
        display:"flex", alignItems:"center", justifyContent:"center",
        fontSize:24, fontWeight:700, color:"#fff" }}>N</div>
      <h1 style={{ fontSize:24, fontWeight:600, color:"#ececec", marginBottom:8 }}>
        What can I help with?
      </h1>
      <p style={{ fontSize:14, color:"#9ca3af", marginBottom:32, lineHeight:1.65 }}>
        Upload documents, images or audio — then ask anything about them.
      </p>
      {chips.map((c,i) => <Chip key={i} text={c} onClick={() => onPick(c)} />)}
    </div>
  );
}