import React from "react";
import { useThemeColors } from "@/shared/hooks";

/**
 * Aracılık yol diyagramı (X → M → Y ve doğrudan X → Y).
 * nodes: { x, m, y } etiketleri · paths: { a, b, c } her biri { label, sub, strong }
 */
export function PathDiagram({ nodes, paths, footnote, ariaLabel }) {
  const c = useThemeColors();
  const box = (x, y, label) => (
    <g>
      <rect x={x} y={y} width="150" height="46" rx="3" fill={c.mint} stroke={c.forest} strokeOpacity="0.35" />
      <text x={x + 75} y={y + 28} textAnchor="middle" fill={c.t1} fontSize="13" fontFamily="var(--font-sans)" fontWeight="500">
        {label}
      </text>
    </g>
  );
  const lab = (x, y, { label, sub, strong }) => (
    <g>
      <text x={x} y={y} textAnchor="middle" fill={strong ? c.t1 : c.t3} fontSize="13" fontFamily="var(--font-mono)">
        {label}
      </text>
      {sub && (
        <text x={x} y={y + 15} textAnchor="middle" fill={c.t3} fontSize="10" fontFamily="var(--font-mono)">
          {sub}
        </text>
      )}
    </g>
  );
  return (
    <svg className="chart" viewBox="0 0 520 272" role="img" aria-label={ariaLabel}>
      <defs>
        <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0L10 5L0 10z" fill={c.t2} />
        </marker>
      </defs>
      {box(185, 18, nodes.m)}
      {box(10, 180, nodes.x)}
      {box(360, 180, nodes.y)}
      <line x1="110" y1="178" x2="205" y2="66" stroke={c.t2} strokeWidth="1.5" markerEnd="url(#ah)" />
      <line x1="315" y1="66" x2="410" y2="178" stroke={c.t2} strokeWidth="1.5" markerEnd="url(#ah)" />
      <line x1="162" y1="203" x2="356" y2="203" stroke={c.ink} strokeWidth="2" markerEnd="url(#ah)" />
      {lab(128, 112, paths.a)}
      {lab(392, 112, paths.b)}
      {lab(260, 194, paths.c)}
      {footnote && lab(260, 238, footnote)}
    </svg>
  );
}
