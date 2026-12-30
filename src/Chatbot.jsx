import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "https://gamescope-backend.vercel.app";

export default function Chatbot() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const send = async () => {
    const q = question.trim();
    if (!q || loading) return;
    setMessages((m) => [...m, { who: "You", text: q }]);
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
      setMessages((m) => [...m, { who: "Bot", text: data.answer, sources: data.sources }]);
    } catch {
      setMessages((m) => [...m, { who: "Bot", text: "Sorry, something went wrong. Please try again." }]);
    }
    setLoading(false);
  };

  return (
    <div>
      <h2>AI Assistant</h2>
      {messages.map((m, i) => (
        <div key={i}>
          <p style={{ whiteSpace: "pre-wrap" }}><b>{m.who}:</b> {m.text.replaceAll("**", "")}</p>
          {m.sources?.length > 0 && (
            <>
              <b>Sources (clues found):</b>
              <ul>
                {m.sources.map((s, j) => (
                  <li key={j}>
                    <a href={s.link} target="_blank" rel="noreferrer">{s.title}</a>
                    <br />
                    <small>{s.snippet}</small>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ))}
      {loading && <p>Thinking...</p>}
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
