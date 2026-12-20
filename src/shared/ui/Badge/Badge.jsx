import React from "react";
import "./badge.css";

/** Hipotez sonucu etiketi. kind: "yes" | "no" | "odd" */
export function Badge({ kind = "yes", children }) {
  return <span className={`badge badge--${kind}`}>{children}</span>;
}
