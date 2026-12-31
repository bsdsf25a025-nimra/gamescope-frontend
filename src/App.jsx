import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import TimeMachine from "./TimeMachine";
import Overview from "./Overview";
import Explore from "./Explore";
import Insights from "./Insights";
import Compare from "./Compare";
import Prediction from "./Prediction";
import Chatbot from "./Chatbot";
import About from "./About";

const pages = [
  ["/", "Overview", <Overview />],
  ["/explore", "Explore", <Explore />],
  ["/insights", "Insights", <Insights />],
  ["/compare", "Compare", <Compare />],
  ["/prediction", "Prediction", <Prediction />],
  ["/chatbot", "Chatbot", <Chatbot />],
  ["/about", "About", <About />],
];

export default function App() {
  return (
    <BrowserRouter>
      <h1>GameScope</h1>
      <TimeMachine />
      <nav style={{ display: "flex", gap: 20, justifyContent: "center", flexWrap: "wrap" }}>
        {pages.map(([path, name]) => (
          <NavLink key={path} to={path}>{name}</NavLink>
        ))}
      </nav>

      <Routes>
        {pages.map(([path, name, page]) => (
          <Route key={path} path={path} element={page} />
        ))}
      </Routes>
    </BrowserRouter>
  );
}