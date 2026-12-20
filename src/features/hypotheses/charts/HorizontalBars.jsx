import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, ReferenceLine, Cell, LabelList } from "recharts";
import { useThemeColors } from "@/shared/hooks";
import { fmt } from "@/shared/lib/format";
import { ChartTip, axisProps } from "./ChartTip";

/** Yatay katsayı çubukları; anlamlı olanlar koyu, olmayanlar haki */
export function HorizontalBars({ data, domain, tall, tip }) {
  const c = useThemeColors();
  return (
    <div className={`chart ${tall ? "chart--tall" : ""}`}>
      <ResponsiveContainer width="100%" height="100%" minHeight={tall ? 380 : 240}>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 48, bottom: 4, left: 8 }}>
          <XAxis type="number" domain={domain} hide />
          <YAxis type="category" dataKey="name" width={112} {...axisProps(c)} axisLine={false} />
          <ReferenceLine x={0} stroke={c.lineStrong} />
          {tip && <Tooltip cursor={{ fill: c.line }} content={<ChartTip render={tip} />} />}
          <Bar dataKey="value" barSize={16} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.strong ? c.forest : c.khaki} />
            ))}
            <LabelList dataKey="value" position="right" formatter={(v) => fmt(v, 2)}
              style={{ fill: c.t2, fontSize: 11, fontFamily: "var(--font-mono)" }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
