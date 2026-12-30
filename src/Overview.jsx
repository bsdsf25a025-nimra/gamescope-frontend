import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { games } from "./sampleData";

export default function Overview() {
  const totalSales = games.reduce((sum, g) => sum + g.sales, 0).toFixed(1);
  const platforms = new Set(games.map((g) => g.platform)).size;
  const genres = new Set(games.map((g) => g.genre)).size;

  return (
    <div>
      <h2>Overview (sample data)</h2>
      <p>Total games: {games.length}</p>
      <p>Total sales: {totalSales} million</p>
      <p>Platforms: {platforms}</p>
      <p>Genres: {genres}</p>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={games}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="sales" fill="#6366f1" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}