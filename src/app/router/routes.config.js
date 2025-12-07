/**
 * Route Configuration
 * Centralized route definitions
 */

// Lazy load pages for better performance
import { lazy } from "react";

// Features
const DashboardPage = lazy(() =>
  import("@/features/dashboard").then((m) => ({ default: m.DashboardPage }))
);

// Survey Feature
const SurveyPage = lazy(() =>
  import("@/features/survey").then((m) => ({ default: m.SurveyPage }))
);

// About Feature
const AboutPage = lazy(() =>
  import("@/features/about").then((m) => ({ default: m.AboutPage }))
);

// Hypotheses Feature
const HypothesesDashboardPage = lazy(() =>
  import("@/features/hypotheses").then((m) => ({
    default: m.HypothesesDashboardPage,
  }))
);
const H1CorrelationPage = lazy(() =>
  import("@/features/hypotheses").then((m) => ({
    default: m.H1CorrelationPage,
  }))
);
const H2RegressionPage = lazy(() =>
  import("@/features/hypotheses").then((m) => ({
    default: m.H2RegressionPage,
  }))
);
const H3DifferenceTestsPage = lazy(() =>
  import("@/features/hypotheses").then((m) => ({
    default: m.H3DifferenceTestsPage,
  }))
);
const H4MediationPage = lazy(() =>
  import("@/features/hypotheses").then((m) => ({
    default: m.H4MediationPage,
  }))
);
const H5ThresholdPage = lazy(() =>
  import("@/features/hypotheses").then((m) => ({
    default: m.H5ThresholdPage,
  }))
);
const H6ModerationPage = lazy(() =>
  import("@/features/hypotheses").then((m) => ({
    default: m.H6ModerationPage,
  }))
);

// Legacy pages (still using old structure)
const ResearchPage = lazy(() => import("@/pages/ResearchPage"));
const ScalePage = lazy(() => import("@/pages/ScalePage"));
const FindingsPage = lazy(() => import("@/pages/FindingsPage"));
const Results = lazy(() => import("@/pages/Results"));

/**
 * Route Definitions
 */
export const routes = [
  {
    path: "/",
    element: DashboardPage,
    title: "Ana Sayfa",
  },
  {
    path: "/hypotheses",
    element: HypothesesDashboardPage,
    title: "Hipotezler",
  },
  {
    path: "/hypotheses/h1",
    element: H1CorrelationPage,
    title: "H1: Korelasyon Analizi",
  },
  {
    path: "/hypotheses/h2",
    element: H2RegressionPage,
    title: "H2: Regresyon Analizi",
  },
  {
    path: "/hypotheses/h3",
    element: H3DifferenceTestsPage,
    title: "H3: Fark Testleri",
  },
  {
    path: "/hypotheses/h4",
    element: H4MediationPage,
    title: "H4: Aracılık Analizi",
  },
  {
    path: "/hypotheses/h5",
    element: H5ThresholdPage,
    title: "H5: Eşik Değer Analizi",
  },
  {
    path: "/hypotheses/h6",
    element: H6ModerationPage,
    title: "H6: Moderasyon Analizi",
  },
  {
    path: "/survey",
    element: SurveyPage,
    title: "Anket",
  },
  {
    path: "/research",
    element: ResearchPage,
    title: "Araştırma",
  },
  {
    path: "/scale",
    element: ScalePage,
    title: "Ölçekler",
  },
  {
    path: "/findings",
    element: FindingsPage,
    title: "Bulgular",
  },
  {
    path: "/results",
    element: Results,
    title: "Sonuçlar",
  },
  {
    path: "/about",
    element: AboutPage,
    title: "Hakkında",
  },
];

export default routes;
