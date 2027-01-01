import { useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import "./theme.css";

const Background3D = lazy(() => import("./Background3D"));
const API = import.meta.env.VITE_API_URL || "https://gamescope-backend.vercel.app";

const eraOf = (year) => (year < 1990 ? "80s" : year < 2000 ? "90s" : year < 2010 ? "00s" : "10s");

// The 3D titles and years are ready-made pictures, so showing one is instant
const pictures = import.meta.glob("./assets/letters/*.webp", { eager: true, import: "default" });
const picture = (name) => pictures[`./assets/letters/${name}.webp`];

const DOTS = {
  Action: "#c2452f", Adventure: "#2f95a0", Fighting: "#b0407f", Misc: "#7a69cc", Platform: "#3f9c68", Puzzle: "#c9922e",
  Racing: "#d9701f", "Role-Playing": "#3f78cc", Shooter: "#76858e", Simulation: "#37a3b8", Sports: "#56a847", Strategy: "#a08c58",
};

// Count the genres, for example [["Shooter", 10], ["Sports", 4]]
function countGenres(games) {
  const count = {};
  games.forEach((g) => { count[g.Genre] = (count[g.Genre] || 0) + 1; });
  return Object.entries(count).sort((a, b) => b[1] - a[1]);
}

export default function TimeMachine({ children }) {
  const home = useLocation().pathname === "/"; // the top 5 chart is only on the first page
  const [year, setYear] = useState(1985);
  const [shown, setShown] = useState({ games: [], year: 1985 }); // the year on the shelves, and its games
  const games = shown.games;

  // Get all the pictures and fonts early, so dragging the slider never waits
  useEffect(() => {
    const wait = setTimeout(() => {
      Object.values(pictures).forEach((url) => { new Image().src = url; });
      document.fonts.forEach((font) => font.load().catch(() => {}));
    }, 1500);
    return () => clearTimeout(wait);
  }, []);

  useEffect(() => {
    document.body.dataset.era = eraOf(year);
    let old = false;
    // Wait a moment, so dragging the slider does not ask the API for every year it passes
    const wait = setTimeout(() => {
      fetch(API + "/api/games?year=" + year)
        .then((res) => res.json())
        .then((d) => !old && setShown({ games: d.games, year }))
        .catch(() => !old && setShown({ games: [], year }));
    }, 250);
    return () => { old = true; clearTimeout(wait); };
  }, [year]);

  return (
    <div className="top">
      <Suspense fallback={null}>
        <Background3D games={games} year={shown.year} era={eraOf(shown.year)} />
      </Suspense>

      <header className="stage">
        <h1><img src={picture("title-" + eraOf(year))} alt="GameScope" width="709" height="483" /></h1>
        <img className="year" src={picture(year)} alt={"Year " + year} width="652" height="483" />
        <p className="tagline">16,443 video game releases, 1980 to 2016</p>
      </header>

      {children}

      <div className="panel time">
      <label htmlFor="year">Time machine</label>
      <div className="slider">
        <span>1980</span>
        <input id="year" type="range" min="1980" max="2016" value={year} onChange={(e) => setYear(Number(e.target.value))} />
        <span>2016</span>
      </div>

      <p className="genre-line">
        On the shelves: the top {games.length} games of {shown.year}
        <br />
        {countGenres(games).map(([genre, n]) => <span key={genre}><i style={{ background: DOTS[genre] }} />{genre} {n}</span>)}
      </p>
      </div>

      {home && <div className="panel">
        <h3 className="bar">Top 5 of {shown.year} (million sold)</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={games.slice(0, 5)}>
            <XAxis dataKey="Name" stroke="currentColor" tick={{ fontSize: 11 }} interval={0} hide={window.innerWidth < 700}
              tickFormatter={(name) => (name.length > 16 ? name.slice(0, 15) + "…" : name)} />
            <YAxis stroke="currentColor" />
            <Tooltip contentStyle={{ color: "#000" }} />
            <Bar dataKey="Global_Sales" fill="var(--accent)" animationDuration={400} />
          </BarChart>
        </ResponsiveContainer>
      </div>}
    </div>
  );
}
