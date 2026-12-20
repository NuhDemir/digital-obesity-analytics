import React, { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../../lib/motion";

const toText = (v, decimals) =>
  v == null || Number.isNaN(v)
    ? "—"
    : Number(v).toLocaleString("tr-TR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/** Görünür olunca hedef değere sayan rakam; ekran okuyucu yalnızca son değeri okur. */
export function Counter({ value, decimals = 0, prefix = "", suffix = "", duration = 1400, className = "num" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? value : 0));

  useEffect(() => {
    if (value == null || Number.isNaN(value)) return undefined;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      setShown(value);
      return undefined;
    }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / duration);
        setShown(value * (1 - Math.pow(1 - k, 4)));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    if (ref.current) io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">
        {prefix}
        {toText(value == null ? null : shown, decimals)}
        {suffix}
      </span>
      <span className="sr-only">
        {prefix}
        {toText(value, decimals)}
        {suffix}
      </span>
    </span>
  );
}
