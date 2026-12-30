import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const API = import.meta.env.VITE_API_URL || "https://gamescope-backend.vercel.app";

const getJson = async (path) => {
  const res = await fetch(API + path);
  if (!res.ok) throw new Error("API error " + res.status);
  return res.json();
};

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
      <h2>Overview</h2>
      <p>Total games: {summary.total_games}</p>
      <p>Total sales: {summary.total_sales} million</p>
      <p>Platforms: {summary.platforms}</p>
      <p>Genres: {summary.genres}</p>
      <p>Publishers: {summary.publishers}</p>

      <h3>Top 10 games</h3>
      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={top}>
          <XAxis dataKey="Name" hide />
          <YAxis />
          <Tooltip />
          <Bar dataKey="Global_Sales" fill="#6366f1" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}