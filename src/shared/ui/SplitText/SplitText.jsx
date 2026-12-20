import React from "react";
import "./split-text.css";

/**
 * Kelime kelime maskeden yükselen metin. Ekran okuyucu tam cümleyi okur.
 * `as="em"` ile serif italik vurgu satırı olur.
 */
export function SplitText({ as: Tag = "span", text, className = "", start = 0 }) {
  const words = String(text).split(" ");
  return (
    <Tag className={`split ${className}`} aria-label={text}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span className="w" aria-hidden="true" style={{ "--i": i + start }}>
            <span>{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}
