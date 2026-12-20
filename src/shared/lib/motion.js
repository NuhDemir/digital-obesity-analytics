export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export const matches = (query) => typeof window !== "undefined" && window.matchMedia?.(query).matches;

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
