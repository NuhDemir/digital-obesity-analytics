import { lazy } from "react";

export const HomePage = lazy(() => import("@/features/home/HomePage"));
export const HypothesisPage = lazy(() => import("@/features/hypotheses/pages/HypothesisPage/HypothesisPage"));

/** Eski çok sayfalı sürümün adresleri yeni tek sayfa akışına yönlenir. */
export const LEGACY_REDIRECTS = [
  ["/hypotheses", "/#bulgular"],
  ["/findings", "/#bulgular"],
  ["/results", "/#sonuc"],
  ["/research", "/#yontem"],
  ["/survey", "/#yontem"],
  ["/scale", "/#yontem"],
  ["/about", "/#acilis"],
];
