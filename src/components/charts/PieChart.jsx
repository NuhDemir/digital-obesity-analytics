import React from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { CHART_COLORS } from "../../constants";

ChartJS.register(ArcElement, Tooltip, Legend);

/**
 * Veri agregasyonu - kategori bazlı ortalama hesaplar
 */
function aggregate(data, categoryKey, valueKey) {
  const map = {};
  const counts = {};

  data.forEach((row) => {
    const cat = row[categoryKey];
    if (
      cat === null ||
      cat === undefined ||
      cat === "" ||
      cat === "Bilinmiyor"
    ) {
      return;
    }
    const val = parseFloat(row[valueKey]) || 0;
    map[cat] = (map[cat] || 0) + val;
    counts[cat] = (counts[cat] || 0) + 1;
  });

  return Object.entries(map).map(([k, v]) => ({
    k,
    v: counts[k] > 0 ? v / counts[k] : 0,
    count: counts[k] || 0,
  }));
}

/**
 * Pasta/Doughnut grafik bileşeni
 */
export default function PieChart({
  data = [],
  categoryKey = "gender",
  valueKey = "screen_time_hours",
}) {
  const agg = aggregate(data, categoryKey, valueKey);
  const labels = agg.map((r) => `${r.k} (n=${r.count})`);
  const values = agg.map((r) => r.v.toFixed(1));

  const chartData = {
    labels,
    datasets: [
      {
        label: "Ortalama Skor",
        data: values,
        backgroundColor: CHART_COLORS.primary,
        borderColor: CHART_COLORS.border,
        borderWidth: 2,
        hoverOffset: 10,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          padding: 20,
          usePointStyle: true,
          pointStyle: "circle",
          font: {
            size: 12,
            family: "'Inter', sans-serif",
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        padding: 12,
        titleFont: { size: 14, weight: "bold" },
        bodyFont: { size: 13 },
        cornerRadius: 8,
        callbacks: {
          label: (context) => `Ortalama: ${context.parsed.toFixed(2)}`,
        },
      },
    },
    cutout: "60%",
  };

  return <Doughnut data={chartData} options={options} />;
}
