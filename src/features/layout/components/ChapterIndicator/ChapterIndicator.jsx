import React from "react";
import { CHAPTERS, chapterById } from "@/shared/config/chapters";
import { pad } from "@/shared/lib/format";
import "./chapter-indicator.css";

/** Sol altta "07 / 11 — Bulgular" ve ilerleme çizgisi: okurun nerede olduğunu söyler. */
export function ChapterIndicator({ active }) {
  const c = chapterById(active);
  return (
    <div className="chapter" data-on={!!c} aria-hidden="true">
      <span>
        {pad(c?.n ?? 0)} / {pad(CHAPTERS.length)}
      </span>
      <span className="chapter__bar">
        <i style={{ transform: `scaleX(${(c?.n ?? 0) / CHAPTERS.length})` }} />
      </span>
      <b>{c?.label}</b>
    </div>
  );
}
