/**
 * Application Constants
 * Global constants used across the application
 */

// CSV Data File
export const CSV_FILE =
  "/assets/Dijital Alışkanlıklar ve Akademik Yaşam Araştırması  (Yanıtlar) - Form Yanıtları 1.csv";

// Chart Color Palettes
export const CHART_COLORS = {
  primary: [
    "rgba(139, 92, 246, 0.8)", // violet
    "rgba(59, 130, 246, 0.8)", // blue
    "rgba(16, 185, 129, 0.8)", // emerald
    "rgba(245, 158, 11, 0.8)", // amber
    "rgba(239, 68, 68, 0.8)", // red
  ],
  border: [
    "rgba(139, 92, 246, 1)",
    "rgba(59, 130, 246, 1)",
    "rgba(16, 185, 129, 1)",
    "rgba(245, 158, 11, 1)",
    "rgba(239, 68, 68, 1)",
  ],
};

// Stat Card Variants
export const STAT_VARIANTS = {
  default: {
    card: "from-violet-500/10 to-purple-500/10 border-violet-200 dark:border-violet-800",
    icon: "bg-violet-100 text-violet-600 dark:bg-violet-900 dark:text-violet-400",
  },
  success: {
    card: "from-emerald-500/10 to-green-500/10 border-emerald-200 dark:border-emerald-800",
    icon: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900 dark:text-emerald-400",
  },
  warning: {
    card: "from-amber-500/10 to-orange-500/10 border-amber-200 dark:border-amber-800",
    icon: "bg-amber-100 text-amber-600 dark:bg-amber-900 dark:text-amber-400",
  },
  danger: {
    card: "from-red-500/10 to-pink-500/10 border-red-200 dark:border-red-800",
    icon: "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400",
  },
};

// Cache Configuration
export const CACHE_CONFIG = {
  KEY: "survey_data_cache_v3",
  DURATION: 5 * 60 * 1000, // 5 minutes in milliseconds
};

// API Endpoints
export const API_ENDPOINTS = {
  STATS_GENERAL: "stats-general",
  DISTRIBUTION: "distribution",
  CORRELATION: "correlation",
  GENDER_STATS: "gender-stats",
  RESPONSES: "responses",
  EXPORT_JASP: "export-jasp",
  H1_CORRELATION: "h1-correlation",
  H2_REGRESSION: "h2-regression",
  H3_DIFFERENCE: "h3-difference",
  H4_MEDIATION: "h4-mediation",
  H5_THRESHOLD: "h5-threshold",
  H6_MODERATION: "h6-moderation",
};
