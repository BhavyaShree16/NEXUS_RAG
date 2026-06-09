// frontend/src/pages/Home.jsx

import { useState } from "react";
import { Database } from "lucide-react";
import FileUpload from "../components/FileUpload";
import DocumentList from "../components/DocumentList";
import ChatInterface from "../components/ChatInterface";

export default function Home() {
  // refreshTrigger increments every time a file is uploaded
  // DocumentList watches this and re-fetches the doc list
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleUploadComplete = () => {
    setRefreshTrigger((n) => n + 1);
  };

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>

      {/* LEFT SIDEBAR */}
      <div style={{
        width: "300px", flexShrink: 0,
        background: "#0a0c14",
        borderRight: "1px solid #1e2433",
        display: "flex", flexDirection: "column",
        overflowY: "auto",
      }}>
        {/* Logo */}
        <div style={{
          padding: "16px", borderBottom: "1px solid #1e2433",
          display: "flex", alignItems: "center", gap: "8px",
        }}>
          <Database size={18} color="#6366f1" />
          <span style={{ fontSize: "15px", fontWeight: 600, color: "#e2e8f0" }}>
            NexusRAG
          </span>
          <span style={{
            fontSize: "10px", background: "#1e2040",
            color: "#6366f1", padding: "2px 7px",
            borderRadius: "10px", marginLeft: "auto",
          }}>
            OFFLINE
          </span>
        </div>

        {/* File upload */}
        <FileUpload onUploadComplete={handleUploadComplete} />

        {/* Divider */}
        <div style={{ height: "1px", background: "#1e2433", margin: "4px 0" }} />

        {/* Document list */}
        <DocumentList refreshTrigger={refreshTrigger} />
      </div>

      {/* RIGHT — CHAT */}
      <div style={{ flex: 1, overflow: "hidden" }}>
        <ChatInterface />
      </div>
    </div>
  );
}