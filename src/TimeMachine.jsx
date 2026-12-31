import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import "./theme.css";

const API = import.meta.env.VITE_API_URL || "https://gamescope-backend.vercel.app";

const eraOf = (year) => (year < 1990 ? "80s" : year < 2000 ? "90s" : year < 2010 ? "00s" : "10s");

export default function TimeMachine() {
  const [year, setYear] = useState(2016);
  const [games, setGames] = useState([]);

  useEffect(() => {
    document.body.dataset.era = eraOf(year);
    let old = false;
    fetch(API + "/api/games?year=" + year)
      .then((res) => res.json())
      .then((d) => !old && setGames(d.games.slice(0, 5)))
      .catch(() => !old && setGames([]));
    return () => { old = true; };
  }, [year]);

  return (
    <div style={{ padding: 16 }}>
      <b>🕹️ Time Machine: {year}</b>
      <br />
      <input type="range" min="1980" max="2016" value={year}
        onChange={(e) => setYear(Number(e.target.value))} style={{ width: "80%" }} />
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={games}>
          <XAxis dataKey="Name" hide />
          <YAxis stroke="currentColor" />
          <Tooltip contentStyle={{ color: "#000" }} />
          <Bar dataKey="Global_Sales" fill="currentColor" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}