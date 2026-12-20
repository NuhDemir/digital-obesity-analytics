import React from "react";
import "./key-value.css";

/** İnce çizgili anahtar–değer listesi. rows: [[etiket, değer], ...] */
export function KeyValue({ rows, className = "" }) {
  return (
    <dl className={`kv ${className}`}>
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
