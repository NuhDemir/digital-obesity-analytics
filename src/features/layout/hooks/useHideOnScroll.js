import { useEffect, useState } from "react";

/** Aşağı kaydırınca true (gizle), yukarı kaydırınca false. */
export function useHideOnScroll({ after = 400, tolerance = 6 } = {}) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (Math.abs(y - last) < tolerance) return;
        setHidden(y > last && y > after);
        last = y;
      });
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
    };
  }, [after, tolerance]);
  return hidden;
}
