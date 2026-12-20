import React from "react";
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from "recharts";
import { useThemeColors } from "@/shared/hooks";
import { fmt } from "@/shared/lib/format";
import { ChartTip, axisProps } from "./ChartTip";

/** Her öğrenci bir nokta + en küçük kareler doğrusu */
export function ScatterPlot({ data, fit, xLabel, yLabel, tall }) {
  const c = useThemeColors();
  const [x0, x1] = [1, 5];
  return (
    <div className={`chart ${tall ? "chart--tall" : ""}`}>
      <ResponsiveContainer width="100%" height="100%" minHeight={tall ? 380 : 240}>
        <ScatterChart margin={{ top: 10, right: 12, bottom: 22, left: -8 }}>
          <CartesianGrid stroke={c.line} strokeDasharray="2 4" />
          <XAxis type="number" dataKey="x" domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} {...axisProps(c)}
            label={{ value: xLabel, position: "insideBottom", offset: -12, fill: c.t3, fontSize: 11 }} />
          <YAxis type="number" dataKey="y" domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} {...axisProps(c)}
            label={{ value: yLabel, angle: -90, position: "insideLeft", offset: 18, fill: c.t3, fontSize: 11 }} />
          <Tooltip
            cursor={{ stroke: c.lineStrong }}
            content={<ChartTip render={(p) => <>{xLabel} <b>{fmt(p.x)}</b><br />{yLabel} <b>{fmt(p.y)}</b></>} />}
          />
          <Scatter data={data} fill={c.sage} fillOpacity={0.55} isAnimationActive={false} />
          {fit && (
            <ReferenceLine
              segment={[{ x: x0, y: fit.intercept + fit.slope * x0 }, { x: x1, y: fit.intercept + fit.slope * x1 }]}
              stroke={c.ink}
              strokeWidth={2}
              ifOverflow="hidden"
            />
          )}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
