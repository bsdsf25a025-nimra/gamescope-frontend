import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "https://gamescope-backend.vercel.app";

export default function Prediction() {
  const [filters, setFilters] = useState({ genres: [], platforms: [], publishers: [] });
  const [form, setForm] = useState({ platform: "PS4", genre: "Action", publisher: "Nintendo", year: 2015 });
  const [result, setResult] = useState(null);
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

  const predict = async () => {
    setMessage("Predicting...");
    setResult(null);
    try {
      const res = await fetch(API + "/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, year: Number(form.year) }),
      });
      if (!res.ok) throw new Error();
      setResult(await res.json());
      setMessage("");
    } catch {
      setMessage("Prediction failed. Please try again.");
    }
  };

  const dropdown = (key, list) => (
    <p>
      {key}:{" "}
      <select value={form[key]} onChange={(e) => change(key, e.target.value)}>
        {list.map((x) => <option key={x}>{x}</option>)}
      </select>
    </p>
  );

  return (
    <div>
      <h2>Sales Prediction</h2>
      {dropdown("platform", filters.platforms)}
      {dropdown("genre", filters.genres)}
      {dropdown("publisher", filters.publishers)}
      <p>year: <input type="number" value={form.year} onChange={(e) => change("year", e.target.value)} /></p>

      <button onClick={predict}>Predict</button>
      <p>{message}</p>
      {result && (
        <>
          <h3>{result.predicted_sales} {result.unit}</h3>
          <p><small>{result.note}</small></p>
        </>
      )}
    </div>
  );
}