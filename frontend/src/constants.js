export const PATHS = {
  plus:    "M12 5v14M5 12h14",
  send:    ["M22 2L11 13","M22 2L15 22l-4-9-9-4 20-7z"],
  menu:    ["M3 6h18","M3 12h18","M3 18h18"],
  close:   "M18 6L6 18M6 6l12 12",
  chat:    "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  trash:   ["M3 6h18","M19 6l-1 14H6L5 6","M10 11v6","M14 11v6","M9 6V4h6v2"],
  pdf:     ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z","M14 2v6h6","M16 13H8","M16 17H8","M10 9H8"],
  image:   ["M21 19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z","M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z","M21 15l-5-5L5 21"],
  mic:     ["M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z","M19 10v2a7 7 0 0 1-14 0v-2","M12 19v4","M8 23h8"],
  docx:    ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","M16 17l5-5-5-5","M21 12H9"],
  check:   "M20 6L9 17l-5-5",
  zap:     "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  spin:    "M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83",
  edit:    ["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7","M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"],
  refresh: "M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15",
  chevron: "M6 9l6 6 6-6",
};

export const MODAL = {
  pdf:   { color:"#60a5fa", bg:"rgba(96,165,250,.15)",  icon:"pdf",   label:"PDF"   },
  docx:  { color:"#a78bfa", bg:"rgba(167,139,250,.15)", icon:"docx",  label:"DOCX"  },
  image: { color:"#34d399", bg:"rgba(52,211,153,.15)",  icon:"image", label:"Image" },
  audio: { color:"#fbbf24", bg:"rgba(251,191,36,.15)",  icon:"mic",   label:"Audio" },
  text:  { color:"#60a5fa", bg:"rgba(96,165,250,.15)",  icon:"pdf",   label:"Text"  },
  other: { color:"#94a3b8", bg:"rgba(148,163,184,.1)",  icon:"pdf",   label:"File"  },
};

export const ACCEPT = ".pdf,.docx,.jpg,.jpeg,.png,.webp,.bmp,.mp3,.wav,.m4a,.ogg,.flac";

let _n = 0;
export const uid = () => `${++_n}_${Date.now()}`;

export const fileModal = (name = "") => {
  const e = name.split(".").pop().toLowerCase();
  if (e === "pdf")  return "pdf";
  if (e === "docx") return "docx";
  if (["jpg","jpeg","png","webp","bmp"].includes(e)) return "image";
  if (["mp3","wav","m4a","ogg","flac"].includes(e))  return "audio";
  return "other";
};

// THIS is what Sidebar.jsx imports — make sure the name matches exactly
export const groupChats = (chats) => {
  const now  = new Date(); now.setHours(0,0,0,0);
  const yday = new Date(now); yday.setDate(yday.getDate()-1);
  const week = new Date(now); week.setDate(week.getDate()-7);
  const g = { Today:[], Yesterday:[], "Previous 7 days":[], Older:[] };
  chats.forEach(c => {
    const d = new Date(c.at); d.setHours(0,0,0,0);
    if      (d >= now)  g["Today"].push(c);
    else if (d >= yday) g["Yesterday"].push(c);
    else if (d >= week) g["Previous 7 days"].push(c);
    else                g["Older"].push(c);
  });
  return g;
};