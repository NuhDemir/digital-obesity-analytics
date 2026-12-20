import React, { useRef } from "react";
import { useInViewOnce } from "@/shared/hooks";
import { fmt } from "@/shared/lib/format";

const LABELS = ["Kesinlikle katılmıyorum", "Katılmıyorum", "Kararsızım", "Katılıyorum", "Kesinlikle katılıyorum"];

/** 1–5 Likert cetveli; ortalama işaretçisi görünür olunca yerine kayar. */
export function LikertRuler({ value }) {
  const ref = useRef(null);
  const seen = useInViewOnce(ref, { threshold: 0.6 });
  const left = 10 + (value - 1) * 20;
  return (
    <div className="likert" ref={ref} role="img" aria-label={`1 ile 5 arasındaki ölçekte ortalama ${fmt(value)}`}>
      <div className="likert__pin" style={{ left: `${seen ? left : 10}%` }} aria-hidden="true">
        <b>ort. {fmt(value)}</b>
        <i />
      </div>
      <div className="likert__track" aria-hidden="true">
        {LABELS.map((l, i) => (
          <span key={l}>
            <b>{i + 1}</b>
            <small>{l}</small>
          </span>
        ))}
      </div>
    </div>
  );
}
