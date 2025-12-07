import React from "react";
import { Info } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { LIKERT_LABELS, LIKERT_SHORT, BAR_COLORS } from "./scaleUtils";

function ItemStatsChart({ stats }) {
  if (!stats) {
    return (
      <div className="text-center py-6 sm:py-8 text-cream-muted">
        <Info className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>Bu madde için veri bulunamadı.</p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {/* Stats Summary */}
      <div className="flex flex-wrap gap-3 sm:gap-4 text-xs sm:text-sm">
        <div className="px-2 sm:px-3 py-1 rounded-lg bg-forest-800/50 border border-cream-dark/10">
          <span className="text-cream-muted">Yanıt Sayısı: </span>
          <span className="text-cream-light font-semibold">
            {stats.validCount}
          </span>
        </div>
        <div className="px-2 sm:px-3 py-1 rounded-lg bg-forest-800/50 border border-cream-dark/10">
          <span className="text-cream-muted">Ortalama: </span>
          <span className="text-cream-light font-semibold">{stats.mean}</span>
        </div>
      </div>
      {/* Bar Chart */}
      <div className="h-48 sm:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={stats.chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#374151"
              opacity={0.3}
            />
            <XAxis
              dataKey="fullName"
              tick={{ fill: "#9ca3af", fontSize: 10 }}
              angle={-45}
              textAnchor="end"
              height={80}
              interval={0}
            />
            <YAxis
              tick={{ fill: "#9ca3af", fontSize: 12 }}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1f2937",
                border: "1px solid #374151",
                borderRadius: "8px",
              }}
              labelStyle={{ color: "#f3f4f6" }}
              formatter={(value, name, props) => [
                `${props.payload.count} kişi (${value}%)`,
                "Yanıt",
              ]}
            />
            <Bar dataKey="percentage" radius={[4, 4, 0, 0]}>
              {stats.chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={BAR_COLORS[index]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-2 sm:gap-3 text-xs">
        {LIKERT_LABELS.map((label, index) => (
          <div key={label} className="flex items-center gap-1">
            <div
              className="w-3 h-3 rounded"
              style={{ backgroundColor: BAR_COLORS[index] }}
            />
            <span className="text-cream-muted">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ItemStatsChart;
