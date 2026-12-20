import React from "react";
import "./bridge.css";

/** Bölüm sonu köprü sorusu: bir sonraki bölüm bu soruyla açılır. */
export function Bridge({ children, label = "Sıradaki soru" }) {
  return (
    <p className="bridge reveal">
      <span className="bridge__label">{label}</span>
      {children}
    </p>
  );
}
