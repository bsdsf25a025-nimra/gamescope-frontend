import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "https://gamescope-backend.vercel.app";

export default function Prediction() {
  const [filters, setFilters] = useState({ genres: [], platforms: [], publishers: [] });
  const [form, setForm] = useState({ platform: "PS4", genre: "Action", publisher: "Nintendo", year: 2015 });
  const [result, setResult] = useState(null);
  const [spin, setSpin] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(API + "/api/filters")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setFilters)
      .catch(() => setMessage("Could not load the options."));
  }, []);

  const change = (key, value) => {
    setForm({ ...form, [key]: value });
    setResult(null);
  };

  const start = async () => {
    setMessage("");
    setResult(null);
    const timer = setInterval(() => setSpin((Math.random() * 10).toFixed(2)), 60);
    try {
      const wait = new Promise((done) => setTimeout(done, 1500));
      const res = await fetch(API + "/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, year: Number(form.year) }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      await wait;
      setResult(data);
    } catch {
      setMessage("Prediction failed. Please try again.");
    }
    clearInterval(timer);
    setSpin(null);
  };

  const dropdown = (key, list) => (
    <p>
      {key}:
      <select value={form[key]} disabled={spin !== null} onChange={(e) => change(key, e.target.value)}>
        {list.map((x) => <option key={x}>{x}</option>)}
      </select>
    </p>
  );

  return (
    <div>
      <h2>🎰 Guess the Sales</h2>
      {dropdown("platform", filters.platforms)}
      {dropdown("genre", filters.genres)}
      {dropdown("publisher", filters.publishers)}
      <p>year: <input type="number" value={form.year} disabled={spin !== null} onChange={(e) => change("year", e.target.value)} /></p>

      <button onClick={start} disabled={spin !== null}>▶ START</button>
      <p>{message}</p>

      {spin !== null && <div style={{ fontSize: 48 }}>{spin}</div>}
      {spin === null && result && (
        <>
          <div style={{ fontSize: 48 }}>{result.predicted_sales}</div>
          <p>{result.unit}</p>
          <p><small>{result.note}</small></p>
        </>
      )}
    </div>
  );
}