import React from "react";
import { pad } from "../../lib/format";
import "./kicker.css";

/** (02) Açılış — bölüm etiketi */
export function Kicker({ n, children }) {
  return (
    <p className="kicker">
      {n != null && <span>({pad(n)})</span>}
      <b>{children}</b>
    </p>
  );
}
