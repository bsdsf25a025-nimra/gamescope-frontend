import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const API = import.meta.env.VITE_API_URL || "https://gamescope-backend.vercel.app";

const getJson = async (path) => {
  const res = await fetch(API + path);
  if (!res.ok) throw new Error("API error " + res.status);
  return res.json();
};

function Score({ label, value }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let step = 0;
    const timer = setInterval(() => {
      step += 1;
      setShown(step >= 40 ? value : Math.round((value * step) / 40));
      if (step >= 40) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <div style={{ border: "3px solid currentColor", borderRadius: 8, padding: 16, minWidth: 140 }}>
      <div style={{ fontSize: 32, fontWeight: "bold" }}>{shown.toLocaleString()}</div>
      <div>{label}</div>
    </div>
  );
}

export default function Overview() {
  const [summary, setSummary] = useState(null);
  const [top, setTop] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getJson("/api/summary"), getJson("/api/top-games")])
      .then(([s, t]) => {
        setSummary(s);
        setTop(t);
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p>Could not load data: {error}</p>;
  if (!summary) return <p>Loading...</p>;

  return (
    <div>
      <h2>🏆 Scoreboard</h2>
      <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
        <Score label="Games" value={summary.total_games} />
        <Score label="Sales (million)" value={summary.total_sales} />
        <Score label="Platforms" value={summary.platforms} />
        <Score label="Genres" value={summary.genres} />
        <Score label="Publishers" value={summary.publishers} />
      </div>

      <h3>🕹️ HIGH SCORES</h3>
      <table width="100%">
        <thead>
          <tr><th>Rank</th><th>Game</th><th>Sales (M)</th></tr>
        </thead>
        <tbody>
          {top.map((g, i) => (
            <tr key={i}><td>{i + 1}</td><td>{g.Name}</td><td>{g.Global_Sales}</td></tr>
          ))}
        </tbody>
      </table>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={top}>
          <XAxis dataKey="Name" hide />
          <YAxis stroke="currentColor" />
          <Tooltip contentStyle={{ color: "#000" }} />
          <Bar dataKey="Global_Sales" fill="currentColor" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}