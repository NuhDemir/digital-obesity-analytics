import React from "react";

/** Recharts için ortak tooltip kabuğu */
export function ChartTip({ active, payload, render }) {
  if (!active || !payload?.length) return null;
  return <div className="chart-tip">{render(payload[0].payload)}</div>;
}

export const axisProps = (c) => ({
  stroke: c.lineStrong,
  tick: { fill: c.t3, fontSize: 11 },
  tickLine: false,
});
