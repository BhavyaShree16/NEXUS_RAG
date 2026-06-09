import { useState, useCallback } from "react";
import { uid, fileModal } from "../constants.js";
import { uploadFile } from "../services/api.js";

export function useFileUpload(onDone) {
  const [files, setFiles] = useState([]);

  const attach = useCallback(async (rawFiles) => {
    const entries = Array.from(rawFiles).map(f => ({
      id:uid(), file:f, modal:fileModal(f.name), status:"uploading", pct:0,
    }));
    setFiles(p => [...p, ...entries]);

    for (const e of entries) {
      try {
        const result = await uploadFile(e.file, pct =>
          setFiles(p => p.map(x => x.id===e.id ? {...x, pct} : x))
        );
        setFiles(p => p.map(x => x.id===e.id ? {...x, status:"done", pct:100} : x));
        onDone?.(result);
      } catch {
        setFiles(p => p.map(x => x.id===e.id ? {...x, status:"error"} : x));
      }
    }
  }, [onDone]);

  const remove = useCallback(id => setFiles(p => p.filter(x => x.id!==id)), []);
  const clear  = useCallback(() => setFiles([]), []);

  return { files, attach, remove, clear };
}