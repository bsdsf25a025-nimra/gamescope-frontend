import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "https://gamescope-backend.vercel.app";
const regions = [["NA_Sales", "North America"], ["EU_Sales", "Europe"], ["JP_Sales", "Japan"], ["Other_Sales", "Other"], ["Global_Sales", "Global"]];

function GamePicker({ label, value, onChange }) {
  const [options, setOptions] = useState([]);

  useEffect(() => {
    let old = false;
    fetch(API + "/api/games?" + new URLSearchParams({ search: value }))
      .then((res) => res.json())
      .then((d) => !old && setOptions([...new Set(d.games.map((g) => g.Name))]))
      .catch(() => {});
    return () => { old = true; };
  }, [value]);

  return (
    <>
      <input list={label} value={value} placeholder={label} onChange={(e) => onChange(e.target.value)} />
      <datalist id={label}>
        {options.map((x) => <option key={x} value={x} />)}
      </datalist>
    </>
  );
}

export default function Compare() {
  const [first, setFirst] = useState("Wii Sports");
  const [second, setSecond] = useState("Mario Kart Wii");
  const [result, setResult] = useState([]);
  const [message, setMessage] = useState("");

  const compare = async () => {
    setMessage("Loading...");
    setResult([]);
    try {
      const res = await fetch(API + "/api/compare?" + new URLSearchParams({ game1: first, game2: second }));
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (!Array.isArray(data) || data.length < 2) throw new Error();
      setResult(data);
      setMessage("");
    } catch {
      setMessage("Could not compare. Choose two different game names from the list.");
    }
  };

  const [a, b] = result;

  return (
    <div>
      <h2>Compare Games</h2>
      <GamePicker label="Game 1" value={first} onChange={setFirst} />
      <b> vs </b>
      <GamePicker label="Game 2" value={second} onChange={setSecond} />
      <button onClick={compare}>Compare</button>
      <p>{message}</p>

      {a && b && (
        <>
          <h3>{a.Name} vs {b.Name}</h3>
          {regions.map(([key, name]) => {
            const max = Math.max(a[key], b[key]) || 1;
            return (
              <div key={key} style={{ marginBottom: 16 }}>
                <b>{name}</b>
                {[a, b].map((g, i) => (
                  <div key={i}>
                    <div style={{ width: `${(g[key] / max) * 60}%`, height: 14, background: i ? "var(--second)" : "var(--accent)" }} />
                    <small>{g.Name}: {g[key]} M {g[key] === max && a[key] !== b[key] ? "(winner)" : ""}</small>
                  </div>
                ))}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}