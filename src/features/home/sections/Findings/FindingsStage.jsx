import React from "react";
import { HypothesisChart } from "@/features/hypotheses/charts";

/** Sabit sahne: beklenti görseli ile verinin grafiği arasında geçiş yapar. */
export function FindingsStage({ items, active, phase, onChoose, study }) {
  const current = items[active];
  return (
    <div className="stage" aria-hidden="true">
      <div className="stage__screen">
        {items.map((h, i) => (
          <div key={h.id} className={`stage__layer ${i === active ? "is-on" : ""}`}>
            <img src={h.img} alt="" loading="lazy" decoding="async" />
          </div>
        ))}
        {items.map((h, i) => (
          <div key={h.id} className={`stage__chart ${i === active && phase === "data" ? "is-on" : ""}`}>
            {Math.abs(i - active) <= 1 && <HypothesisChart id={h.id} study={study} tall />}
          </div>
        ))}
        <span className="stage__tag">
          {current.code} · {phase === "expect" ? "Beklentimiz" : "Verinin cevabı"}
        </span>
      </div>
      <div className="stage__foot">
        <div className="stage__toggle" role="group">
          <button type="button" tabIndex={-1} aria-pressed={phase === "expect"} onClick={() => onChoose("expect")}>
            Beklentimiz
          </button>
          <button type="button" tabIndex={-1} aria-pressed={phase === "data"} onClick={() => onChoose("data")}>
            Verinin cevabı
          </button>
        </div>
        <div className="stage__dots">
          {items.map((h, i) => (
            <i key={h.id} className={i <= active ? "on" : ""} />
          ))}
        </div>
      </div>
    </div>
  );
}
