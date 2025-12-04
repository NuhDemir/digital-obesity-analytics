import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Pages
import Home from "./pages/Home";
import Hypotheses from "./pages/Hypotheses";
import Results from "./pages/Results";
import About from "./pages/About";
import H1Page from "./pages/H1Page";
import H2Page from "./pages/H2Page";

/**
 * Digital Obesity Analytics
 * Ana uygulama bileşeni - React Router ile sayfa yönetimi
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/hypotheses" element={<Hypotheses />} />
        <Route path="/hypotheses/h1" element={<H1Page />} />
        <Route path="/hypotheses/h2" element={<H2Page />} />
        <Route path="/results" element={<Results />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </BrowserRouter>
  );
}
