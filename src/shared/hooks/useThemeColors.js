import { useState } from "react";

const TOKENS = {
  t1: "--t1",
  t2: "--t2",
  t3: "--t3",
  t4: "--t4",
  line: "--line",
  lineStrong: "--line-strong",
  ink: "--ink",
  forest: "--forest-2",
  sage: "--sage",
  khaki: "--khaki",
  blue: "--blue",
  mint: "--mint",
};

/**
 * SVG/Recharts düz renk ister; tasarım token'larını bir kez okuyup verir.
 * Grafikler her zaman açık kâğıt zemin üzerinde çizildiği için kök değerler yeterli.
 */
export function useThemeColors() {
  const [colors] = useState(() => {
    if (typeof window === "undefined") return {};
    const cs = getComputedStyle(document.documentElement);
    return Object.fromEntries(Object.entries(TOKENS).map(([k, v]) => [k, cs.getPropertyValue(v).trim()]));
  });
  return colors;
}
