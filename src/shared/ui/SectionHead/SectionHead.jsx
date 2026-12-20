import React from "react";
import { CHAPTERS, chapterById } from "../../config/chapters";
import { Kicker } from "../Kicker/Kicker";
import { pad } from "../../lib/format";
import "./section-head.css";

/**
 * Bölüm başındaki ince çizgili satır: (07) Bulgular ·········· 07 / 11
 * Numara ve ad chapters.js'den gelir; tek kaynak.
 */
export function SectionHead({ id, meta }) {
  const c = chapterById(id);
  if (!c) return null;
  return (
    <div className="sec-head reveal">
      <Kicker n={c.n}>{c.label}</Kicker>
      <p className="sec-head__meta">{meta ?? `${pad(c.n)} / ${pad(CHAPTERS.length)}`}</p>
    </div>
  );
}
