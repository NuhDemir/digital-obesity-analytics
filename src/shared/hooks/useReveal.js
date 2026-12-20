import { useEffect } from "react";

const SELECTOR = ".reveal:not(.is-in), .reveal-mask:not(.is-in), .split:not(.is-in), [data-observe]:not(.is-in)";

/**
 * Görünür alana giren .reveal / .reveal-mask / .split / [data-observe] öğelerine
 * .is-in ekler. deps değişince (veri geldi, route değişti) yeni öğeleri de yakalar.
 */
export function useReveal(deps = []) {
  useEffect(() => {
    document.documentElement.classList.add("js");
    const els = [...document.querySelectorAll(SELECTOR)];
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return undefined;
    }
    els.forEach((el) => el.classList.contains("split") && el.classList.add("is-armed"));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
