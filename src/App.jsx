import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import Overview from "./Overview";
import Explore from "./Explore";

export default function App() {
  return (
    <BrowserRouter>
      <h1>GameScope</h1>
      <nav style={{ display: "flex", gap: 20, justifyContent: "center" }}>
        <NavLink to="/">Overview</NavLink>
        <NavLink to="/explore">Explore</NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/explore" element={<Explore />} />
      </Routes>
    </BrowserRouter>
  );
}