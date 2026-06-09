import { useRef, useState } from "react";
import { ACCEPT } from "../../constants.js";

export default function FilePicker({ onFiles, children }) {
  const ref = useRef(null);
  const [drag, setDrag] = useState(false);

  const handle = files => { if (files?.length) onFiles(files); };

  return (
    <div
      onDragOver={e  => { e.preventDefault(); setDrag(true); }}
      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDrag(false); }}
      onDrop={e      => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files); }}
      style={{ width:"100%" }}
    >
      <input ref={ref} type="file" multiple accept={ACCEPT} style={{ display:"none" }}
        onChange={e => { handle(e.target.files); e.target.value=""; }} />
      {children({
        drag,
        open: () => ref.current?.click(),
      })}
    </div>
  );
}