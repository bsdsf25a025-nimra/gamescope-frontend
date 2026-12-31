import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "https://gamescope-backend.vercel.app";

const box = { border: "3px solid currentColor", borderRadius: 16, padding: 12, margin: 12, textAlign: "left" };

export default function Chatbot() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const send = async () => {
    const q = question.trim();
    if (!q || loading) return;
    setMessages((m) => [...m, { who: "🧑 You", text: q }]);
    setQuestion("");
    setLoading(true);
    try {
      const res = await fetch(API + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setMessages((m) => [...m, { who: "🧙 Game Guide", text: data.answer, sources: data.sources }]);
    } catch {
      setMessages((m) => [...m, { who: "🧙 Game Guide", text: "Sorry, something went wrong. Please try again." }]);
    }
    setLoading(false);
  };

  return (
    <div>
      <h2>🧙 Ask the Game Guide</h2>
      {messages.map((m, i) => (
        <div key={i} style={box}>
          <b>{m.who}</b>
          <p style={{ whiteSpace: "pre-wrap" }}>{m.text.replaceAll("**", "")}</p>
          {m.sources?.length > 0 && (
            <>
              <b>🔎 Clues found:</b>
              <ul>
                {m.sources.map((s, j) => (
                  <li key={j}>
                    <a href={s.link} target="_blank" rel="noreferrer" style={{ color: "inherit" }}>{s.title}</a>
                    <br />
                    <small>{s.snippet}</small>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ))}
      {loading && <p>🧙 Thinking...</p>}
      <input
        placeholder="Ask about video games..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && send()}
      />
      <button onClick={send}>Send</button>
    </div>
  );
}