import { useEffect, useRef } from "react";
import MessageBubble   from "./MessageBubble.jsx";
import TypingIndicator from "./TypingIndicator.jsx";
import EmptyState      from "./EmptyState.jsx";

export default function ChatWindow({ messages, loading, onPick }) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages, loading]);

  return (
    <div style={{ flex:1, overflowY:"auto", padding:"28px 0" }}>
      <div style={{ maxWidth:720, margin:"0 auto", padding:"0 20px" }}>
        {messages.length === 0 && !loading && <EmptyState onPick={onPick} />}
        {messages.map(m => (
          <div key={m.id} className="msg">
            <MessageBubble msg={m} />
          </div>
        ))}
        {loading && <div className="msg"><TypingIndicator /></div>}
        <div ref={ref} />
      </div>
    </div>
  );
}