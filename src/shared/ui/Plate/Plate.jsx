import React from "react";
import "./plate.css";

/**
 * Proje görselleri için çerçeve: üstte mono etiket, altta "Şekil" satırı.
 * Görseller şeffaf PNG kökenli; zemin rengi çerçeveden gelir.
 */
export function Plate({ src, alt, width, height, tag, caption, figNo, className = "", priority = false, children }) {
  return (
    <figure className={`plate-fig ${className}`}>
      <div className="plate">
        {tag && <span className="plate__tag">{tag}</span>}
        {src && (
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading={priority ? "eager" : "lazy"}
            fetchpriority={priority ? "high" : undefined}
            decoding="async"
          />
        )}
        {children}
      </div>
      {(caption || figNo) && (
        <figcaption className="figcap">
          {figNo && <span>Şekil {figNo}</span>}
          {caption && <span>{caption}</span>}
        </figcaption>
      )}
    </figure>
  );
}
