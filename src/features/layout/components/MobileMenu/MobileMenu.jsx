import React, { useEffect, useRef } from "react";
import { CHAPTERS } from "@/shared/config/chapters";
import { pad } from "@/shared/lib/format";
import { SectionLink } from "../SectionLink";
import "./mobile-menu.css";

/** Tam ekran bölüm listesi. Escape kapatır, açıkken sayfa kaymaz, odak içeride başlar. */
export function MobileMenu({ open, onClose, isHome, active, returnFocusRef }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    ref.current?.querySelector("a")?.focus();
    const back = returnFocusRef?.current;
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      back?.focus();
    };
  }, [open, onClose, returnFocusRef]);

  return (
    <div id="mobil-menu" ref={ref} className="mobile-menu" data-open={open} aria-hidden={!open}>
      <ul role="list">
        {CHAPTERS.map((c) => (
          <li key={c.id}>
            <SectionLink id={c.id} isHome={isHome} current={active === c.id} tabIndex={open ? 0 : -1} onClick={onClose}>
              <small>{pad(c.n)}</small>
              {c.label}
            </SectionLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
