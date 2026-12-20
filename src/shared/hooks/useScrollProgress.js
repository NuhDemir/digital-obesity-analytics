import { useEffect, useRef } from "react";
import { clamp01, matches, prefersReducedMotion } from "../lib/motion";

/**
 * Bir öğenin kaydırma ilerlemesini (0 → 1) her karede bildirir.
 * Uzun (sticky) bölümlerde yükseklik boyunca, kısa öğelerde ekrana girişten
 * itibaren ölçer. Hareket azaltılmışsa ya da ekran küçükse bir kez 1 verir.
 */
export function useScrollProgress(ref, onProgress, { staticBelow } = {}) {
  const cb = useRef(onProgress);
  cb.current = onProgress;

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion() || (staticBelow && matches(`(max-width: ${staticBelow}px)`))) {
      cb.current(1, true);
      return undefined;
    }
    let raf = 0;
    const tick = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const total = r.height - vh;
        cb.current(total > 0 ? clamp01(-r.top / total) : clamp01((vh - r.top) / (vh + r.height)), false);
      });
    };
    tick();
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
    };
  }, [ref, staticBelow]);
}
