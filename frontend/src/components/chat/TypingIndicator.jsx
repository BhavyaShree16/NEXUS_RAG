export default function TypingIndicator() {
  return (
    <div style={{ display:"flex", gap:12, alignItems:"flex-start", marginBottom:24 }}>
      <div style={{ width:30, height:30, borderRadius:"50%", flexShrink:0,
        background:"linear-gradient(135deg,#a78bfa,#60a5fa)",
        display:"flex", alignItems:"center", justifyContent:"center",
        fontSize:12, fontWeight:700, color:"#fff" }}>N</div>
      <div>
        <p style={{ fontSize:12, fontWeight:600, color:"#6b7280", marginBottom:7 }}>NexusRAG</p>
        <span style={{ display:"inline-flex", gap:5 }}>
          {[0,1,2].map(i => (
            <span key={i} style={{ width:7, height:7, borderRadius:"50%",
              background:"#4b5563", display:"inline-block",
              animation:`bounce 1.3s ease-in-out ${i*.18}s infinite` }} />
          ))}
        </span>
      </div>
    </div>
  );
}