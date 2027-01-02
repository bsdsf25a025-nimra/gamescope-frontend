import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "https://gamescope-backend.vercel.app";

const getJson = async (path) => {
  const res = await fetch(API + path);
  if (!res.ok) throw new Error("API error " + res.status);
  return res.json();
};

export default function Explore() {
  const [filters, setFilters] = useState({ genres: [], platforms: [], publishers: [], years: [] });
  const [query, setQuery] = useState({ search: "", genre: "", platform: "", publisher: "", year: "", sort: "", order: "", page: 1 });
  const [data, setData] = useState(null);
  const [size, setSize] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    getJson("/api/filters").then(setFilters).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    let old = false;
    const params = new URLSearchParams(Object.entries(query).filter(([, v]) => v !== ""));
    getJson("/api/games?" + params)
      .then((d) => {
        if (old) return;
        setData(d);
        setError("");
        if (query.page === 1) setSize(d.games.length || 1);
      })
      .catch((e) => !old && setError(e.message));
    return () => { old = true; };
  }, [query]);

  const change = (key, value) => setQuery({ ...query, [key]: value, page: 1 });
  const pages = data ? Math.max(1, Math.ceil(data.total / size)) : 1;

  // First click: names from A, years and sales from the biggest. Next click: the other way round
  const sortBy = (key) => {
    const first = key === "Name" ? "asc" : "desc";
    const other = first === "asc" ? "desc" : "asc";
    setQuery({ ...query, sort: key, order: query.sort === key && query.order === first ? other : first, page: 1 });
  };

  const heading = (key, label) => {
    const on = query.sort === key;
    const up = query.order === "asc";
    return (
      <th aria-sort={!on ? "none" : up ? "ascending" : "descending"}>
        <button className="sort" onClick={() => sortBy(key)}>
          {label}<span aria-hidden="true">{on ? (up ? "\u25B2" : "\u25BC") : ""}</span>
        </button>
      </th>
    );
  };

  const dropdown = (key, list, label) => (
    <select value={query[key]} onChange={(e) => change(key, e.target.value)}>
      <option value="">All {label}</option>
      {list.map((x) => <option key={x}>{x}</option>)}
    </select>
  );

  return (
    <div>
      <h2>Explore</h2>
      <input placeholder="Search game..." value={query.search} onChange={(e) => change("search", e.target.value)} />
      {dropdown("genre", filters.genres, "genres")}
      {dropdown("platform", filters.platforms, "platforms")}
      {dropdown("publisher", filters.publishers, "publishers")}
      {dropdown("year", filters.years, "years")}

      {error && <p>Could not load data: {error}</p>}
      {!data ? <p>Loading...</p> : (
        <>
          <p>{data.total} games found</p>
          <table width="100%">
            <thead>
              <tr>
                {heading("Name", "Name")}
                <th>Platform</th>
                {heading("Year_of_Release", "Year")}
                <th>Genre</th>
                <th>Publisher</th>
                {heading("Global_Sales", "Sales (M)")}
              </tr>
            </thead>
            <tbody>
              {data.games.map((g, i) => (
                <tr key={i}>
                  <td>{g.Name}</td><td>{g.Platform}</td><td>{g.Year_of_Release}</td>
                  <td>{g.Genre}</td><td>{g.Publisher}</td><td>{g.Global_Sales}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button disabled={query.page <= 1} onClick={() => setQuery({ ...query, page: query.page - 1 })}>Previous</button>
          <span> Page {query.page} of {pages} </span>
          <button disabled={query.page >= pages} onClick={() => setQuery({ ...query, page: query.page + 1 })}>Next</button>
        </>
      )}
    </div>
  );
}