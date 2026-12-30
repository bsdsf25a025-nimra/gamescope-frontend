import { useState } from "react";
import { games } from "./sampleData";

export default function Explore() {
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All");

  const genres = ["All", ...new Set(games.map((g) => g.genre))];
  const rows = games.filter(
    (g) =>
      g.name.toLowerCase().includes(search.toLowerCase()) &&
      (genre === "All" || g.genre === genre)
  );

  return (
    <div>
      <h2>Explore (sample data)</h2>
      <input placeholder="Search game..." value={search} onChange={(e) => setSearch(e.target.value)} />
      <select value={genre} onChange={(e) => setGenre(e.target.value)}>
        {genres.map((x) => <option key={x}>{x}</option>)}
      </select>

      <table width="100%">
        <thead>
          <tr><th>Name</th><th>Platform</th><th>Year</th><th>Genre</th><th>Publisher</th><th>Sales</th></tr>
        </thead>
        <tbody>
          {rows.map((g) => (
            <tr key={g.name}>
              <td>{g.name}</td><td>{g.platform}</td><td>{g.year}</td>
              <td>{g.genre}</td><td>{g.publisher}</td><td>{g.sales}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}