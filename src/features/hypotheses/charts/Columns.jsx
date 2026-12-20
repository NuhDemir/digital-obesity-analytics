import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, LabelList } from "recharts";
import { useThemeColors } from "@/shared/hooks";
import { fmt } from "@/shared/lib/format";
import { ChartTip, axisProps } from "./ChartTip";

/** Dikey sütunlar. highlight(d, i) true dönenler koyu boyanır. */
export function Columns({ data, valueKey, labelKey, domain, format = (v) => fmt(v), highlight, tall, tip }) {
  const c = useThemeColors();
  return (
    <div className={`chart ${tall ? "chart--tall" : ""}`}>
      <ResponsiveContainer width="100%" height="100%" minHeight={tall ? 380 : 240}>
        <BarChart data={data} margin={{ top: 22, right: 8, bottom: 4, left: -18 }}>
          <CartesianGrid vertical={false} stroke={c.line} strokeDasharray="2 4" />
          <XAxis dataKey={labelKey} {...axisProps(c)} axisLine={{ stroke: c.lineStrong }} interval={0} />
          <YAxis domain={domain} {...axisProps(c)} axisLine={false} tickFormatter={(v) => fmt(v, 1)} />
          {tip && <Tooltip cursor={{ fill: c.line }} content={<ChartTip render={tip} />} />}
          <Bar dataKey={valueKey} isAnimationActive={false} maxBarSize={64}>
            {data.map((d, i) => (
              <Cell key={i} fill={highlight?.(d, i) ? c.forest : c.khaki} />
            ))}
            <LabelList dataKey={valueKey} position="top" formatter={format}
              style={{ fill: c.t2, fontSize: 11, fontFamily: "var(--font-mono)" }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
