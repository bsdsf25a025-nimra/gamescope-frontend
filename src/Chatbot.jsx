import { useState } from "react";

export default function Chatbot() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);

  const send = () => {
    if (!question.trim()) return;
    setMessages([
      ...messages,
      { who: "You", text: question },
      { who: "Bot", text: "Demo only: the chatbot is not connected yet. Sources will appear here." },
    ]);
    setQuestion("");
  };

  return (
    <div>
      <h2>AI Assistant</h2>
      {messages.map((m, i) => (
        <p key={i}><b>{m.who}:</b> {m.text}</p>
      ))}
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