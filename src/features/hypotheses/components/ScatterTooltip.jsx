import React from "react";

/**
 * Custom Scatter Chart Tooltip
 * Reusable tooltip for scatter plots
 */
export function ScatterTooltip({
  active,
  payload,
  xLabel = "X",
  yLabel = "Y",
}) {
  if (!active || !payload || !payload.length) {
    return null;
  }

  const data = payload[0].payload;

  return (
    <div className="bg-forest-800/95 backdrop-blur-sm p-3 rounded-lg shadow-xl border border-cream-dark/20">
      <p className="font-medium text-sm text-cream-light">Katılımcı Verisi</p>
      <div className="mt-2 space-y-1 text-xs">
        <p className="text-accent-teal">
          {xLabel}: <span className="font-semibold">{data.x?.toFixed(1)}</span>
        </p>
        <p className="text-accent-coral">
          {yLabel}: <span className="font-semibold">{data.y?.toFixed(1)}</span>
        </p>
      </div>
    </div>
  );
}

export default ScatterTooltip;
