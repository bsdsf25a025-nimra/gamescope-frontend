import { useState } from "react";
import { games } from "./sampleData";

const list = (key) => [...new Set(games.map((g) => g[key]))];

export default function Prediction() {
  const [result, setResult] = useState("");

  return (
    <div>
      <h2>Sales Prediction</h2>
      {["platform", "genre", "publisher"].map((key) => (
        <p key={key}>
          {key}: <select>{list(key).map((x) => <option key={x}>{x}</option>)}</select>
        </p>
      ))}
      <p>year: <input type="number" defaultValue={2015} /></p>

      <button onClick={() => setResult("Demo only: the model is not connected yet.")}>
        Predict
      </button>
      <p>{result}</p>

      <p><small>Note: this will be a model estimate. Past sales do not guarantee future performance.</small></p>
    </div>
  );
}