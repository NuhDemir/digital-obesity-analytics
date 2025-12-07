/**
 * Correlation Interpretation Utility
 * Interprets correlation coefficient strength
 */
export function interpretCorrelation(r) {
  const absR = Math.abs(r);

  if (absR >= 0.7) {
    return {
      strength: "Güçlü",
      color: "text-green-400",
      bg: "bg-green-500/20",
    };
  }

  if (absR >= 0.4) {
    return {
      strength: "Orta",
      color: "text-yellow-400",
      bg: "bg-yellow-500/20",
    };
  }

  if (absR >= 0.2) {
    return {
      strength: "Zayıf",
      color: "text-orange-400",
      bg: "bg-orange-500/20",
    };
  }

  return {
    strength: "Çok Zayıf",
    color: "text-red-400",
    bg: "bg-red-500/20",
  };
}

/**
 * Significance Level Interpretation
 * Returns significance interpretation based on p-value
 */
export function interpretSignificance(pValue) {
  if (pValue < 0.001) return "Çok Yüksek (p < 0.001)";
  if (pValue < 0.01) return "Yüksek (p < 0.01)";
  if (pValue < 0.05) return "Anlamlı (p < 0.05)";
  return "Anlamsız (p ≥ 0.05)";
}

/**
 * Effect Size Interpretation (Cohen's d)
 */
export function interpretEffectSize(d) {
  const absD = Math.abs(d);

  if (absD >= 0.8) return "Büyük Etki";
  if (absD >= 0.5) return "Orta Etki";
  if (absD >= 0.2) return "Küçük Etki";
  return "Çok Küçük Etki";
}
