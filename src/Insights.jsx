import { useEffect, useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const API = import.meta.env.VITE_API_URL || "https://gamescope-backend.vercel.app";
const regions = [["NA_Sales", "North America"], ["EU_Sales", "Europe"], ["JP_Sales", "Japan"], ["Other_Sales", "Other"]];
const box = { background: "var(--field)", color: "var(--field-ink)", border: "1px solid var(--line)", borderRadius: 0 };
const tick = { fill: "currentColor", fontSize: 13 };

const getJson = async (path) => {
  const res = await fetch(API + path);
  if (!res.ok) throw new Error("API error " + res.status);
  return res.json();
};

// A year with no games is missing from the API, so add it with 0 sales
const fillYears = (rows) => {
  if (!rows.length) return [];
  const sales = Object.fromEntries(rows.map((r) => [r.Year_of_Release, r.sales]));
  const years = Object.keys(sales).map(Number);
  const first = Math.min(...years);
  return Array.from({ length: Math.max(...years) - first + 1 }, (_, i) => ({ year: first + i, sales: sales[first + i] ?? 0 }));
};

// Every number here comes from the docs folder of the backend
const advice = [
  ["Start with Action or Sports for a worldwide game", "Action makes about 20 percent of all sales and Sports about 15 percent. Many games are released in these genres, so a new one also needs to stand out."],
  ["Make a different plan for Japan", "Role-Playing is the top genre there, with about 27 percent of sales. Shooter is the lowest, with about 3 percent."],
  ["Spend time on quality", "Games with a critic score above 90 sold about 3.25 million copies on average. Games scoring 60 to 70 sold about 0.38 million. The link is weak (0.25), so a good score is not a promise."],
  ["Do not plan the budget around a big hit", "Half of the games sold 0.17 million copies or less, and only about 12 percent reached 1 million."],
];

const charts = [
  ["01_global_sales_dist", "Global sales distribution", "Most games sold less than 2 million copies. Only a few became very big hits, so the data is highly skewed."],
  ["02_sales_by_genre", "Sales by genre", "Action has the highest total sales, followed by Sports and Shooter. Strategy has the lowest."],
  ["03_games_count_by_genre", "Number of games by genre", "Action and Sports have the most games. Shooter has fewer games than Misc but higher total sales."],
  ["04_top10_platforms", "Top 10 platforms", "PS2 leads in total sales, followed by X360 and PS3."],
  ["05_top10_publishers", "Top 10 publishers", "Nintendo is far ahead of the other publishers, followed by Electronic Arts and Activision."],
  ["06_sales_by_year", "Sales by year", "Sales peaked around 2008 and then fell. Recent years may be incomplete in the dataset."],
  ["07_regional_sales", "Regional sales", "North America is the largest market, followed by Europe, Japan and other regions."],
  ["08_critic_vs_sales", "Critic score vs sales", "Big hits mostly have high critic scores, but a high score does not guarantee high sales."],
  ["09_correlation_heatmap", "Correlation heatmap", "NA and EU sales are strongly linked to global sales, partly because they are included in it. Critic score has only a weak link (0.25)."],
  ["10_top10_games", "Top 10 games", "Wii Sports is far ahead of all other games. All games in this top 10 are from Nintendo."],
];

function LiveCharts() {
  const [filters, setFilters] = useState({ genres: [], platforms: [] });
  const [genre, setGenre] = useState("");
  const [platform, setPlatform] = useState("");
  const [trend, setTrend] = useState(null);
  const [publishers, setPublishers] = useState([]);
  const [regional, setRegional] = useState([]);
  const [regionGenre, setRegionGenre] = useState("Action");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getJson("/api/filters"), getJson("/api/top-publishers"), getJson("/api/regional-sales")])
      .then(([f, p, r]) => {
        setFilters(f);
        setPublishers(p);
        setRegional(r);
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    let old = false;
    const params = new URLSearchParams(Object.entries({ genre, platform }).filter(([, v]) => v !== ""));
    getJson("/api/trends?" + params)
      .then((rows) => {
        if (old) return;
        setTrend(fillYears(rows));
        setError("");
      })
      .catch((e) => !old && setError(e.message));
    return () => { old = true; };
  }, [genre, platform]);

  const row = regional.find((r) => r.Genre === regionGenre);
  const byRegion = row ? regions.map(([key, name]) => ({ name, sales: row[key] })) : [];
  const tooltip = <Tooltip contentStyle={box} itemStyle={{ color: "inherit" }} cursor={{ fill: "var(--line)", fillOpacity: 0.3 }} formatter={(v) => [v + " million", "Sales"]} />;

  return (
    <>
      {error && <p>Could not load data: {error}</p>}

      <h3>Sales per year (million copies)</h3>
      <select aria-label="Genre" value={genre} onChange={(e) => setGenre(e.target.value)}>
        <option value="">All genres</option>
        {filters.genres.map((x) => <option key={x}>{x}</option>)}
      </select>
      <select aria-label="Platform" value={platform} onChange={(e) => setPlatform(e.target.value)}>
        <option value="">All platforms</option>
        {filters.platforms.map((x) => <option key={x}>{x}</option>)}
      </select>
      {trend && !trend.length ? <p>No games found for this choice.</p> : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trend ?? []} margin={{ top: 10, right: 16 }}>
            <XAxis dataKey="year" stroke="currentColor" tick={tick} minTickGap={16} />
            <YAxis stroke="currentColor" tick={tick} width={48} />
            {tooltip}
            <Line dataKey="sales" stroke="var(--accent)" strokeWidth={3} dot={{ r: 2, fill: "var(--accent)" }} />
          </LineChart>
        </ResponsiveContainer>
      )}

      <h3>Top 10 publishers (million copies)</h3>
      <ResponsiveContainer width="100%" height={440}>
        <BarChart data={publishers} layout="vertical" margin={{ right: 16 }}>
          <XAxis type="number" stroke="currentColor" tick={tick} />
          <YAxis type="category" dataKey="Publisher" stroke="currentColor" tick={tick} width={120} interval={0} />
          {tooltip}
          <Bar dataKey="Global_Sales" fill="var(--accent)" />
        </BarChart>
      </ResponsiveContainer>

      <h3>Sales by region (million copies)</h3>
      <select aria-label="Genre for regions" value={regionGenre} onChange={(e) => setRegionGenre(e.target.value)}>
        {regional.map((r) => <option key={r.Genre}>{r.Genre}</option>)}
      </select>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={byRegion} layout="vertical" margin={{ right: 16 }}>
          <XAxis type="number" stroke="currentColor" tick={tick} />
          <YAxis type="category" dataKey="name" stroke="currentColor" tick={tick} width={120} interval={0} />
          {tooltip}
          <Bar dataKey="sales" fill="var(--accent)" />
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}

export default function Insights() {
  return (
    <div>
      <h2>Insights</h2>
      <LiveCharts />

      <h3>Business insights</h3>
      <ol>
        {advice.map(([title, reason]) => (
          <li key={title}><b>{title}.</b> {reason}</li>
        ))}
      </ol>
      <p>These are patterns in games from 1980 to 2016. They do not prove what will sell today.</p>

      {charts.map(([file, title, finding]) => (
        <div key={file}>
          <h3>{title}</h3>
          <img src={`/charts/${file}.png`} alt={title} style={{ maxWidth: "100%" }} />
          <p>{finding}</p>
        </div>
      ))}
    </div>
  );
}