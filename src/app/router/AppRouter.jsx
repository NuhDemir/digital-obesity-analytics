import React, { Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import { Shell } from "@/features/layout";
import { HomePage, HypothesisPage, LEGACY_REDIRECTS } from "./routes";

function RouteFallback() {
  return (
    <div className="wrap" style={{ minHeight: "100svh", paddingTop: "calc(var(--header-h) + 4rem)" }}>
      <p className="muted">Yükleniyor…</p>
    </div>
  );
}

function LegacyHypothesis() {
  const { id } = useParams();
  return <Navigate to={`/hipotez/${id}`} replace />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Shell>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/hipotez/:id" element={<HypothesisPage />} />
            <Route path="/hypotheses/:id" element={<LegacyHypothesis />} />
            {LEGACY_REDIRECTS.map(([from, to]) => (
              <Route key={from} path={from} element={<Navigate to={to} replace />} />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Shell>
    </BrowserRouter>
  );
}
