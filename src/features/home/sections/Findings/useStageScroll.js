import { useCallback, useEffect, useRef, useState } from "react";
import { clamp01, matches } from "@/shared/lib/motion";

/**
 * Hangi adımın ekranın ortasında olduğunu ve o adımın içinde ne kadar
 * ilerlendiğini izler. Adımın ilk %38'i "beklenti", sonrası "veri" evresi.
 * Kullanıcı düğmeyle evre seçerse o adım boyunca seçimi korunur.
 */
export function useStageScroll(count, { split = 0.38, staticBelow = 1000 } = {}) {
  const steps = useRef([]);
  const manual = useRef(false);
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState("expect");

  useEffect(() => {
    if (matches(`(max-width: ${staticBelow}px)`)) return undefined;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const mid = window.innerHeight * 0.5;
        let idx = 0;
        let local = 0;
        steps.current.forEach((el, i) => {
          if (!el) return;
          const r = el.getBoundingClientRect();
          if (r.top <= mid) {
            idx = i;
            local = clamp01((mid - r.top) / r.height);
          }
        });
        setActive((prev) => {
          if (prev !== idx) manual.current = false;
          return idx;
        });
        if (!manual.current) setPhase(local > split ? "data" : "expect");
      });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [count, split, staticBelow]);

  const register = useCallback((i) => (el) => (steps.current[i] = el), []);
  const choose = useCallback((p) => {
    manual.current = true;
    setPhase(p);
  }, []);

  return { active, phase, register, choose };
}
