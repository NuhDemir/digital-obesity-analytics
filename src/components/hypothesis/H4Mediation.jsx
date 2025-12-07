import React, { useMemo } from "react";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Moon,
  Smartphone,
  BookOpen,
  Info,
  TrendingUp,
  ArrowRight,
} from "lucide-react";

/**
 * H4: Aracılık Etkisi Görünümü (Mediation Analysis)
 *
 * Hipotez: "Uyku Kalitesi (M), Dijital Obezite (X) ile Akademik Erteleme (Y)
 * arasındaki ilişkide aracı (mediator) rol oynamaktadır."
 *
 * Mantık:
 * 1. Path A (X -> M): Dijital Obezite -> Uyku Kalitesi (Korelasyon hesaplanır)
 * 2. Path B (M -> Y): Uyku Kalitesi -> Akademik Erteleme (Korelasyon hesaplanır)
 * 3. Path C (X -> Y): Direkt Etki (Korelasyon hesaplanır)
 * 4. Indirect Effect: (Path A * Path B) çarpımı ile etkinin gücü tahmin edilir.
 */

// ============================================================================
// MATH ENGINE - İstatistiksel Hesaplama Fonksiyonları
// ============================================================================

function calculateMean(values) {
  if (!values || values.length === 0) return 0;
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

/**
 * Pearson Korelasyonu (r) Hesaplar
 */
function calculateCorrelation(array, keyX, keyY) {
  const validPairs = array.filter(
    (item) =>
      item[keyX] != null &&
      item[keyY] != null &&
      !isNaN(Number(item[keyX])) &&
      !isNaN(Number(item[keyY]))
  );

  const n = validPairs.length;
  if (n < 3) return { r: 0, n, significance: "Veri Yetersiz" };

  const xValues = validPairs.map((item) => Number(item[keyX]));
  const yValues = validPairs.map((item) => Number(item[keyY]));

  const xMean = calculateMean(xValues);
  const yMean = calculateMean(yValues);

  let numerator = 0;
  let sumXSquared = 0;
  let sumYSquared = 0;

  for (let i = 0; i < n; i++) {
    const xDiff = xValues[i] - xMean;
    const yDiff = yValues[i] - yMean;
    numerator += xDiff * yDiff;
    sumXSquared += xDiff * xDiff;
    sumYSquared += yDiff * yDiff;
  }

  const denominator = Math.sqrt(sumXSquared * sumYSquared);
  const r = denominator === 0 ? 0 : numerator / denominator;

  // Basit Anlamlılık Etiketi (Client-side simülasyon)
  let significance = "Zayıf";
  if (Math.abs(r) > 0.4) significance = "Güçlü";
  else if (Math.abs(r) > 0.2) significance = "Orta";

  return { r, n, significance };
}

// ============================================================================
// H4Mediation Component
// ============================================================================

export default function H4Mediation({ data }) {
  // --- 1. Veri İşleme ve İstatistiksel Analiz ---
  const mediationResults = useMemo(() => {
    if (!data || data.length === 0) return null;

    // Veri setindeki anahtarların doğru olduğundan emin olun (CSV/MongoDB yapısına göre)
    // Örn: total_dijital_obezite, Sleep_Quality_Score, total_akademik_erteleme

    // Path A: X -> M
    const pathA = calculateCorrelation(
      data,
      "total_dijital_obezite",
      "Sleep_Quality_Score" // MongoDB/CSV'den gelen field ismi
    );

    // Path B: M -> Y
    const pathB = calculateCorrelation(
      data,
      "Sleep_Quality_Score",
      "total_akademik_erteleme"
    );

    // Path C: X -> Y (Direkt Etki)
    const pathC = calculateCorrelation(
      data,
      "total_dijital_obezite",
      "total_akademik_erteleme"
    );

    // Indirect Effect Tahmini (Sobel Testi yerine basit çarpım)
    // Etki gücü = r(a) * r(b)
    const indirectEffectStrength = Math.abs(pathA.r * pathB.r);

    // Yüzdesel Aracılık (Ne kadarı uyku üzerinden geçiyor?)
    const mediationPercentage =
      (indirectEffectStrength / (Math.abs(pathC.r) + indirectEffectStrength)) *
      100;

    return { pathA, pathB, pathC, indirectEffectStrength, mediationPercentage };
  }, [data]);

  // --- 2. Dinamik İçgörü (Insight) Mantığı ---
  const insight = useMemo(() => {
    if (!mediationResults) return null;
    const { pathA, pathB, pathC, indirectEffectStrength } = mediationResults;

    // Rapor bulgularına dayalı mantık (H4 Raporu: p=.072, Sınırda Anlamlılık)
    // Eğer her iki yol da (A ve B) orta/güçlü ise ama çarpım düşükse -> Kısmi/Sınırda

    const isPathASignificant = Math.abs(pathA.r) > 0.15; // JASP Raporunda .149 idi (Sınır)
    const isPathBSignificant = Math.abs(pathB.r) > 0.15; // JASP Raporunda .153 idi
    const isDirectStrong = Math.abs(pathC.r) > 0.4; // JASP Raporunda .465 idi

    if (isPathASignificant && isPathBSignificant && isDirectStrong) {
      if (indirectEffectStrength > 0.05) {
        return {
          type: "partial",
          title: "Kısmi Aracılık / Sınırda Etki",
          message: `Veriler, H4 hipotezini **kısmen** destekleyen bir eğilim göstermektedir. Telefon kullanımı uykuyu bozmakta (r=${pathA.r.toFixed(
            2
          )}) ve bozulan uyku ertelemeyi artırmaktadır (r=${pathB.r.toFixed(
            2
          )}). Ancak direkt etki (r=${pathC.r.toFixed(
            2
          )}) o kadar güçlüdür ki, uyku faktörü sadece küçük bir rol oynamaktadır.`,
          icon: <AlertTriangle className="w-6 h-6 text-orange-400" />,
          color: "orange",
        };
      }
    }

    if (isDirectStrong) {
      return {
        type: "rejected",
        title: "Hipotez Desteklenmedi (Direkt Etki Baskın)",
        message: `Dijital obezitenin erteleme üzerindeki doğrudan etkisi (r=${pathC.r.toFixed(
          2
        )}) çok baskındır. Uyku kalitesi üzerinden geçen dolaylı yol, istatistiksel olarak anlamlı bir açıklayıcılığa sahip değildir. Sorun uykudan çok, dijital bağımlılığın kendisidir.`,
        icon: <XCircle className="w-6 h-6 text-red-400" />,
        color: "red",
      };
    }

    return {
      type: "success",
      title: "Tam Aracılık",
      message:
        "Uyku kalitesi, dijital obezite ile erteleme arasındaki ilişkinin ana nedenidir.",
      icon: <CheckCircle2 className="w-6 h-6 text-green-400" />,
      color: "green",
    };
  }, [mediationResults]);

  // --- 3. Render ---
  if (!data || !mediationResults) {
    return (
      <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300">
        <p className="text-slate-500">
          Veri analizi için yeterli veri bekleniyor...
        </p>
      </div>
    );
  }

  const { pathA, pathB, pathC } = mediationResults;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* BAŞLIK & ÖZET */}
      <div className="flex flex-col md:flex-row gap-6 items-stretch">
        {/* Sol: Diyagram */}
        <div className="flex-1 bg-white p-6 rounded-xl shadow-sm border border-slate-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <TrendingUp size={100} />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-6 text-center">
            Aracılık Modeli (SEM)
          </h3>

          <div className="relative h-[280px] w-full max-w-[500px] mx-auto">
            {/* SVG Diyagram */}
            <svg className="w-full h-full" viewBox="0 0 500 280">
              <defs>
                <marker
                  id="arrow-gold"
                  markerWidth="10"
                  markerHeight="7"
                  refX="9"
                  refY="3.5"
                  orient="auto"
                >
                  <polygon points="0 0, 10 3.5, 0 7" fill="#eab308" />
                </marker>
                <marker
                  id="arrow-purple"
                  markerWidth="10"
                  markerHeight="7"
                  refX="9"
                  refY="3.5"
                  orient="auto"
                >
                  <polygon points="0 0, 10 3.5, 0 7" fill="#a855f7" />
                </marker>
                <marker
                  id="arrow-teal"
                  markerWidth="10"
                  markerHeight="7"
                  refX="9"
                  refY="3.5"
                  orient="auto"
                >
                  <polygon points="0 0, 10 3.5, 0 7" fill="#14b8a6" />
                </marker>
              </defs>

              {/* Path A Line */}
              <path
                d="M 100 220 L 250 60"
                fill="none"
                stroke="#eab308"
                strokeWidth="3"
                markerEnd="url(#arrow-gold)"
                strokeDasharray={pathA.r < 0.2 ? "5,5" : "0"}
              />
              {/* Path B Line */}
              <path
                d="M 250 60 L 400 220"
                fill="none"
                stroke="#a855f7"
                strokeWidth="3"
                markerEnd="url(#arrow-purple)"
                strokeDasharray={pathB.r < 0.2 ? "5,5" : "0"}
              />
              {/* Path C Line (Direct) */}
              <path
                d="M 120 240 L 380 240"
                fill="none"
                stroke="#14b8a6"
                strokeWidth="4"
                markerEnd="url(#arrow-teal)"
                opacity="0.5"
              />

              {/* Labels */}
              <rect
                x="130"
                y="120"
                width="80"
                height="24"
                rx="4"
                fill="white"
                stroke="#eab308"
              />
              <text
                x="170"
                y="137"
                textAnchor="middle"
                className="text-xs font-bold fill-yellow-600"
              >
                r = {pathA.r.toFixed(2)}
              </text>

              <rect
                x="290"
                y="120"
                width="80"
                height="24"
                rx="4"
                fill="white"
                stroke="#a855f7"
              />
              <text
                x="330"
                y="137"
                textAnchor="middle"
                className="text-xs font-bold fill-purple-600"
              >
                r = {pathB.r.toFixed(2)}
              </text>

              <rect
                x="210"
                y="230"
                width="80"
                height="24"
                rx="4"
                fill="white"
                stroke="#14b8a6"
              />
              <text
                x="250"
                y="247"
                textAnchor="middle"
                className="text-xs font-bold fill-teal-600"
              >
                r = {pathC.r.toFixed(2)}
              </text>
            </svg>

            {/* Nodes */}
            <div className="absolute top-[10px] left-1/2 -translate-x-1/2 flex flex-col items-center">
              <div className="w-16 h-16 bg-purple-100 border-2 border-purple-500 rounded-full flex items-center justify-center shadow-lg">
                <Moon className="text-purple-600 w-8 h-8" />
              </div>
              <span className="text-xs font-bold text-purple-700 mt-1 bg-white px-2 py-0.5 rounded shadow-sm">
                Uyku (M)
              </span>
            </div>

            <div className="absolute bottom-[20px] left-[20px] flex flex-col items-center">
              <div className="w-16 h-16 bg-yellow-100 border-2 border-yellow-500 rounded-full flex items-center justify-center shadow-lg">
                <Smartphone className="text-yellow-600 w-8 h-8" />
              </div>
              <span className="text-xs font-bold text-yellow-700 mt-1 bg-white px-2 py-0.5 rounded shadow-sm">
                Obezite (X)
              </span>
            </div>

            <div className="absolute bottom-[20px] right-[20px] flex flex-col items-center">
              <div className="w-16 h-16 bg-teal-100 border-2 border-teal-500 rounded-full flex items-center justify-center shadow-lg">
                <BookOpen className="text-teal-600 w-8 h-8" />
              </div>
              <span className="text-xs font-bold text-teal-700 mt-1 bg-white px-2 py-0.5 rounded shadow-sm">
                Erteleme (Y)
              </span>
            </div>
          </div>
        </div>

        {/* Sağ: İstatistik Kartları */}
        <div className="w-full md:w-1/3 flex flex-col gap-4">
          {/* Path A Card */}
          <div className="bg-white p-4 rounded-xl border border-yellow-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-yellow-600 uppercase tracking-wider">
                Path A (Giriş)
              </span>
              <Smartphone size={16} className="text-yellow-400" />
            </div>
            <div className="text-2xl font-bold text-slate-800">
              {pathA.r.toFixed(3)}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Dijital Obezite → Uyku Kalitesi
            </p>
            <div
              className={`mt-2 text-xs font-medium px-2 py-1 rounded-md inline-block ${
                pathA.significance === "Güçlü"
                  ? "bg-green-100 text-green-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {pathA.significance} İlişki
            </div>
          </div>

          {/* Path B Card */}
          <div className="bg-white p-4 rounded-xl border border-purple-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">
                Path B (Çıkış)
              </span>
              <Moon size={16} className="text-purple-400" />
            </div>
            <div className="text-2xl font-bold text-slate-800">
              {pathB.r.toFixed(3)}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Uyku Kalitesi → Akademik Erteleme
            </p>
            <div
              className={`mt-2 text-xs font-medium px-2 py-1 rounded-md inline-block ${
                pathB.significance === "Güçlü"
                  ? "bg-green-100 text-green-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {pathB.significance} İlişki
            </div>
          </div>

          {/* Path C Card */}
          <div className="bg-white p-4 rounded-xl border border-teal-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">
                Path C (Direkt)
              </span>
              <ArrowRight size={16} className="text-teal-400" />
            </div>
            <div className="text-2xl font-bold text-slate-800">
              {pathC.r.toFixed(3)}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Dijital Obezite → Erteleme (Toplam)
            </p>
          </div>
        </div>
      </div>

      {/* SONUÇ & İÇGÖRÜ KUTUSU */}
      <div
        className={`rounded-xl border p-6 flex gap-4 ${
          insight.color === "green"
            ? "bg-green-50 border-green-200"
            : insight.color === "orange"
            ? "bg-orange-50 border-orange-200"
            : "bg-slate-50 border-slate-200" // Red yerine nötr/slate kullanıyoruz rapordaki "trend" vurgusu için
        }`}
      >
        <div
          className={`p-3 rounded-full h-fit ${
            insight.color === "green"
              ? "bg-green-100"
              : insight.color === "orange"
              ? "bg-orange-100"
              : "bg-white border border-slate-200"
          }`}
        >
          {insight.icon}
        </div>
        <div>
          <h4
            className={`text-lg font-bold mb-2 ${
              insight.color === "green"
                ? "text-green-800"
                : insight.color === "orange"
                ? "text-orange-800"
                : "text-slate-800"
            }`}
          >
            {insight.title}
          </h4>
          <p className="text-slate-600 text-sm leading-relaxed mb-4">
            {insight.message}
          </p>

          <div className="flex items-center gap-2 text-xs text-slate-400 bg-white/50 p-2 rounded w-fit">
            <Info size={14} />
            <span>Analiz {pathC.n} katılımcı verisiyle hesaplanmıştır.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
