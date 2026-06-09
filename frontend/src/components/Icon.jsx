export default function Icon({ path, size=18, stroke="currentColor", fill="none", sw=1.8, style={} }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24"
      fill={fill} stroke={stroke} strokeWidth={sw}
      strokeLinecap="round" strokeLinejoin="round" style={style}>
      {Array.isArray(path) ? path.map((d,i)=><path key={i} d={d}/>) : <path d={path}/>}
    </svg>
  );
}