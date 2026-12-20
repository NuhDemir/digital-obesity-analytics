import { useEffect } from "react";

/** Route değişince başa ya da #hash hedefine kaydırır (içerik geç yüklenebilir). */
export function useScrollRestoration({ pathname, hash }) {
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return undefined;
    }
    let tries = 0;
    let t = 0;
    const go = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else if (tries++ < 30) t = setTimeout(go, 100);
    };
    go();
    return () => clearTimeout(t);
  }, [pathname, hash]);
}
