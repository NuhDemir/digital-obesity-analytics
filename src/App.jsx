import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Pages
import Home from "./pages/Home";
import Hypotheses from "./pages/Hypotheses";
import Results from "./pages/Results";
import About from "./pages/About";
import FindingsPage from "./pages/FindingsPage";
import SurveyPage from "./pages/SurveyPage";
import H1Page from "./pages/H1Page";
import H2Page from "./pages/H2Page";
import H3Page from "./pages/H3Page";
import H4Page from "./pages/H4Page";
import H5Page from "./pages/H5Page";
import H6Page from "./pages/H6Page";
import ScalePage from "./pages/ScalePage";
import ResearchPage from "./pages/ResearchPage";

/**
 * Digital Obesity Analytics
 * Ana uygulama bileşeni - React Router ile sayfa yönetimi
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/findings" element={<FindingsPage />} />
        <Route path="/hypotheses" element={<Hypotheses />} />
        <Route path="/hypotheses/h1" element={<H1Page />} />
        <Route path="/hypotheses/h2" element={<H2Page />} />
        <Route path="/hypotheses/h3" element={<H3Page />} />
        <Route path="/hypotheses/h4" element={<H4Page />} />
        <Route path="/hypotheses/h5" element={<H5Page />} />
        <Route path="/hypotheses/h6" element={<H6Page />} />
        <Route path="/results" element={<Results />} />
        <Route path="/scale" element={<ScalePage />} />
        <Route path="/research" element={<ResearchPage />} />
        <Route path="/survey" element={<SurveyPage />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </BrowserRouter>
  );
}
