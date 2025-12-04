import React from "react";

/**
 * Renk hesaplama utility (1-5 arası, 1=yeşil, 5=kırmızı)
 */
const getColor = (avg) => {
  const normalized = (avg - 1) / 4;
  if (normalized < 0.5) {
    const r = Math.round(255 * (normalized * 2));
    return `rgb(${r}, 200, 100)`;
  } else {
    const g = Math.round(200 * (1 - (normalized - 0.5) * 2));
    const b = Math.round(100 * (1 - (normalized - 0.5) * 2));
    return `rgb(255, ${g}, ${b})`;
  }
};

/**
 * Her soru için istatistik hesapla
 */
const calculateQuestionStats = (data, questionKeys) => {
  return questionKeys.map((q) => {
    const values = data
      .map((row) => parseFloat(row[q]))
      .filter((v) => !isNaN(v));
    const avg =
      values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
    const distribution = [0, 0, 0, 0, 0];
    values.forEach((v) => {
      const idx = Math.min(Math.max(Math.round(v) - 1, 0), 4);
      distribution[idx]++;
    });
    return { key: q, avg, distribution, total: values.length };
  });
};

/**
 * Isı haritası bileşeni
 */
export default function Heatmap({ data = [], questionKeys = [] }) {
  if (!data.length || !questionKeys.length) {
    return (
      <div className="flex items-center justify-center h-32 text-muted-foreground">
        Veri yükleniyor veya gösterilecek soru yok.
      </div>
    );
  }

  const questionStats = calculateQuestionStats(data, questionKeys);
  const barColors = [
    "bg-emerald-500",
    "bg-lime-500",
    "bg-yellow-500",
    "bg-orange-500",
    "bg-red-500",
  ];

  return (
    <div className="space-y-3">
      {questionStats.map((stat) => (
        <div
          key={stat.key}
          className="group flex items-center gap-4 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
        >
          {/* Soru numarası */}
          <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-bold text-primary">
              {stat.key.replace(/^(do_|ae_)/, "").replace("_R", "")}
            </span>
          </div>

          {/* Progress bar ve ortalama */}
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span
                className="font-medium text-foreground/80 truncate max-w-[200px]"
                title={stat.key}
              >
                {stat.key.includes("_R") ? `${stat.key} (Ters)` : stat.key}
              </span>
              <span
                className="font-bold px-2 py-0.5 rounded text-xs"
                style={{
                  backgroundColor: getColor(stat.avg),
                  color: stat.avg > 3 ? "#fff" : "#000",
                }}
              >
                {stat.avg.toFixed(2)}
              </span>
            </div>

            {/* Distribution bars */}
            <div className="flex gap-1 h-6">
              {stat.distribution.map((count, i) => {
                const pct = stat.total > 0 ? (count / stat.total) * 100 : 0;
                return (
                  <div
                    key={i}
                    className="relative flex-1 group/bar"
                    title={`${i + 1}: ${count} kişi (${pct.toFixed(1)}%)`}
                  >
                    <div className="absolute inset-0 bg-muted rounded" />
                    <div
                      className={`absolute bottom-0 left-0 right-0 ${barColors[i]} rounded transition-all duration-300`}
                      style={{ height: `${pct}%` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-[10px] font-medium opacity-70">
                        {i + 1}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Toplam yanıt sayısı */}
          <div className="flex-shrink-0 text-xs text-muted-foreground">
            n={stat.total}
          </div>
        </div>
      ))}

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 pt-4 border-t text-xs text-muted-foreground">
        <span>Düşük</span>
        <div className="flex gap-1">
          {barColors.map((color, i) => (
            <div
              key={i}
              className={`w-6 h-3 rounded ${color}`}
              title={`${i + 1}`}
            />
          ))}
        </div>
        <span>Yüksek</span>
      </div>
    </div>
  );
}
