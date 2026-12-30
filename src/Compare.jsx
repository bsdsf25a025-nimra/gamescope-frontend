import { useState } from "react";
import { games } from "./sampleData";

export default function Compare() {
  const [first, setFirst] = useState(games[0].name);
  const [second, setSecond] = useState(games[1].name);

  const a = games.find((g) => g.name === first);
  const b = games.find((g) => g.name === second);

  return (
    <div>
      <h2>Compare Games (sample data)</h2>
      <select value={first} onChange={(e) => setFirst(e.target.value)}>
        {games.map((g) => <option key={g.name}>{g.name}</option>)}
      </select>
      <select value={second} onChange={(e) => setSecond(e.target.value)}>
        {games.map((g) => <option key={g.name}>{g.name}</option>)}
      </select>

      <table width="100%">
        <thead>
          <tr><th>Feature</th><th>{a.name}</th><th>{b.name}</th></tr>
        </thead>
        <tbody>
          {["platform", "year", "genre", "publisher", "sales"].map((key) => (
            <tr key={key}>
              <td>{key}</td><td>{a[key]}</td><td>{b[key]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}