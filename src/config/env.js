/**
 * Environment Configuration
 * Centralized environment variables management
 */

export const ENV = {
  // API Configuration
  API_URL: import.meta.env.VITE_API_URL || "/.netlify/functions",

  // Environment
  IS_DEV: import.meta.env.DEV,
  IS_PROD: import.meta.env.PROD,
  MODE: import.meta.env.MODE,

  // Feature Flags
  ENABLE_ANALYTICS: import.meta.env.VITE_ENABLE_ANALYTICS === "true",
  ENABLE_DEBUG: import.meta.env.VITE_ENABLE_DEBUG === "true",
};
