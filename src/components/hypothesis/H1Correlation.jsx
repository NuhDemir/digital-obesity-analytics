import React, { useMemo } from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Label,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  XCircle,
  Info,
} from "lucide-react";

/**
 * H1: Korelasyon Analizi Görünümü
 *
 * Hipotez: "Dijital obezite ile akademik erteleme arasında istatistiksel olarak
 * anlamlı, pozitif yönlü bir ilişki vardır."
 *
 * Grafik: Scatter Plot (Dağılım Grafiği)
 * İstatistik: Pearson Korelasyon Katsayısı (r)
 */

/**
 * Pearson Korelasyon Katsayısı hesaplama fonksiyonu
 * r = Σ((xi - x̄)(yi - ȳ)) / √(Σ(xi - x̄)² × Σ(yi - ȳ)²)
 */
function calculatePearsonCorrelation(data, xKey, yKey) {
  const n = data.length;
  if (n < 2) return { r: 0, pValue: 1, isSignificant: false };

  // X ve Y değerlerini al
  const xValues = data.map((d) => d[xKey]).filter((v) => v != null);
  const yValues = data.map((d) => d[yKey]).filter((v) => v != null);

  if (xValues.length !== yValues.length || xValues.length < 2) {
    return { r: 0, pValue: 1, isSignificant: false };
  }

  // Ortalamalar
  const xMean = xValues.reduce((a, b) => a + b, 0) / xValues.length;
  const yMean = yValues.reduce((a, b) => a + b, 0) / yValues.length;

  // Korelasyon hesaplama
  let numerator = 0;
  let sumXSquared = 0;
  let sumYSquared = 0;

  for (let i = 0; i < xValues.length; i++) {
    const xDiff = xValues[i] - xMean;
    const yDiff = yValues[i] - yMean;
    numerator += xDiff * yDiff;
    sumXSquared += xDiff * xDiff;
    sumYSquared += yDiff * yDiff;
  }

  const denominator = Math.sqrt(sumXSquared * sumYSquared);
  const r = denominator === 0 ? 0 : numerator / denominator;

  // T-değeri ve p-değeri hesaplama (yaklaşık)
  const tValue = r * Math.sqrt((n - 2) / (1 - r * r));

  // Basitleştirilmiş p-değeri tahmini (normal dağılım yaklaşımı)
  // Gerçek p-değeri için t-dağılımı tablosu gerekir
  const df = n - 2;
  const pValue = approximatePValue(tValue, df);
  const isSignificant = pValue < 0.05;

  return { r, tValue, pValue, df, isSignificant, n: xValues.length };
}

/**
 * P-değeri yaklaşık hesaplama (Student t-dağılımı için)
 * Not: Bu basit bir yaklaşımdır, gerçek istatistiksel analiz için
 * uygun kütüphaneler kullanılmalıdır
 */
function approximatePValue(t, df) {
  // İki kuyruklu test için yaklaşık p-değeri
  const absT = Math.abs(t);

  // Büyük df için normal dağılım yaklaşımı
  if (df > 30) {
    // Standart normal CDF yaklaşımı
    const z = absT;
    const p = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
    return Math.min(1, 2 * p * (1 + 0.33 * z + 0.04 * z * z));
  }

  // Küçük df için daha hassas yaklaşım
  const x = df / (df + t * t);
  const beta = 0.5; // Basitleştirilmiş
  return Math.min(1, x);
}

/**
 * Korelasyon gücü yorumlama
 */
function interpretCorrelation(r) {
  const absR = Math.abs(r);
  if (absR >= 0.7) return { strength: "Güçlü", color: "text-green-600" };
  if (absR >= 0.4) return { strength: "Orta", color: "text-yellow-600" };
  if (absR >= 0.2) return { strength: "Zayıf", color: "text-orange-600" };
  return { strength: "Çok Zayıf", color: "text-red-600" };
}

/**
 * Custom Tooltip bileşeni
 */
function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
        <p className="font-medium text-sm text-gray-900">
          Katılımcı #{data.id || "N/A"}
        </p>
        <div className="mt-1 space-y-1 text-xs">
          <p className="text-blue-600">
            Dijital Obezite:{" "}
            <span className="font-semibold">{data.x?.toFixed(1)}</span>
          </p>
          <p className="text-purple-600">
            Akademik Erteleme:{" "}
            <span className="font-semibold">{data.y?.toFixed(1)}</span>
          </p>
          {data.cinsiyet_label && (
            <p className="text-gray-500">Cinsiyet: {data.cinsiyet_label}</p>
          )}
        </div>
      </div>
    );
  }
  return null;
}

export default function H1Correlation({ data }) {
  // Veriyi scatter plot için hazırla
  const scatterData = useMemo(() => {
    if (!data || data.length === 0) return [];

    return data
      .filter(
        (d) =>
          d.total_dijital_obezite != null && d.total_akademik_erteleme != null
      )
      .map((d, index) => ({
        id: index + 1,
        x: Number(d.total_dijital_obezite) || 0,
        y: Number(d.total_akademik_erteleme) || 0,
        cinsiyet_label: d.cinsiyet_label,
      }));
  }, [data]);

  // Korelasyon hesapla
  const correlation = useMemo(() => {
    return calculatePearsonCorrelation(scatterData, "x", "y");
  }, [scatterData]);

  // Korelasyon yorumu
  const interpretation = interpretCorrelation(correlation.r);

  // Trend çizgisi için regresyon katsayıları
  const trendLine = useMemo(() => {
    if (scatterData.length < 2) return null;

    const n = scatterData.length;
    const sumX = scatterData.reduce((a, b) => a + b.x, 0);
    const sumY = scatterData.reduce((a, b) => a + b.y, 0);
    const sumXY = scatterData.reduce((a, b) => a + b.x * b.y, 0);
    const sumXX = scatterData.reduce((a, b) => a + b.x * b.x, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const minX = Math.min(...scatterData.map((d) => d.x));
    const maxX = Math.max(...scatterData.map((d) => d.x));

    return {
      slope,
      intercept,
      points: [
        { x: minX, y: slope * minX + intercept },
        { x: maxX, y: slope * maxX + intercept },
      ],
    };
  }, [scatterData]);

  // Eksik veri kontrolü
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Veri yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hipotez Açıklaması */}
      <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
        <div className="flex items-start gap-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Info className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-blue-900 mb-1">
              H1: Korelasyon Hipotezi
            </h3>
            <p className="text-sm text-blue-700">
              "Dijital obezite ile akademik erteleme arasında istatistiksel
              olarak anlamlı, pozitif yönlü bir ilişki vardır."
            </p>
          </div>
        </div>
      </div>

      {/* Ana Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scatter Plot - 2 sütun */}
        <div className="lg:col-span-2 bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h4 className="text-lg font-semibold mb-4 text-gray-900">
            Dağılım Grafiği (Scatter Plot)
          </h4>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart
                margin={{ top: 20, right: 20, bottom: 60, left: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  type="number"
                  dataKey="x"
                  name="Dijital Obezite"
                  domain={["dataMin - 5", "dataMax + 5"]}
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  stroke="#9ca3af"
                >
                  <Label
                    value="Dijital Obezite Skoru"
                    position="bottom"
                    offset={40}
                    style={{ fontSize: 14, fontWeight: 500, fill: "#374151" }}
                  />
                </XAxis>
                <YAxis
                  type="number"
                  dataKey="y"
                  name="Akademik Erteleme"
                  domain={["dataMin - 5", "dataMax + 5"]}
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  stroke="#9ca3af"
                >
                  <Label
                    value="Akademik Erteleme Skoru"
                    angle={-90}
                    position="left"
                    offset={40}
                    style={{ fontSize: 14, fontWeight: 500, fill: "#374151" }}
                  />
                </YAxis>
                <Tooltip content={<CustomTooltip />} />

                {/* Veri noktaları */}
                <Scatter
                  data={scatterData}
                  fill="#3b82f6"
                  fillOpacity={0.6}
                  stroke="#1d4ed8"
                  strokeWidth={1}
                />

                {/* Trend çizgisi */}
                {trendLine && (
                  <ReferenceLine
                    segment={trendLine.points}
                    stroke="#ef4444"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                  />
                )}
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-gray-500 mt-4 text-center">
            Kırmızı kesikli çizgi: Doğrusal regresyon trend çizgisi
          </p>
        </div>

        {/* Sonuç Kartları - 1 sütun */}
        <div className="space-y-4">
          {/* Korelasyon Katsayısı */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <h4 className="text-sm font-medium text-gray-500 mb-3">
              Pearson Korelasyon Katsayısı
            </h4>
            <div className="flex items-center gap-3">
              <span className="text-4xl font-bold text-gray-900">
                r = {correlation.r.toFixed(3)}
              </span>
              {correlation.r > 0 ? (
                <TrendingUp className="h-8 w-8 text-green-500" />
              ) : correlation.r < 0 ? (
                <TrendingDown className="h-8 w-8 text-red-500" />
              ) : (
                <Minus className="h-8 w-8 text-gray-400" />
              )}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className={`text-sm font-medium ${interpretation.color}`}>
                {interpretation.strength} İlişki
              </span>
              <span className="text-gray-400">•</span>
              <span className="text-sm text-gray-500">
                {correlation.r > 0
                  ? "Pozitif Yönlü"
                  : correlation.r < 0
                  ? "Negatif Yönlü"
                  : "İlişki Yok"}
              </span>
            </div>
          </div>

          {/* İstatistiksel Anlamlılık */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <h4 className="text-sm font-medium text-gray-500 mb-3">
              İstatistiksel Anlamlılık
            </h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">t değeri:</span>
                <span className="font-mono text-sm text-gray-800">
                  {correlation.tValue?.toFixed(3) || "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">p değeri:</span>
                <span className="font-mono text-sm text-gray-800">
                  {correlation.pValue < 0.001
                    ? "< 0.001"
                    : correlation.pValue?.toFixed(3) || "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">n:</span>
                <span className="font-mono text-sm text-gray-800">
                  {correlation.n}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">df:</span>
                <span className="font-mono text-sm text-gray-800">
                  {correlation.df}
                </span>
              </div>
            </div>
          </div>

          {/* Hipotez Sonucu */}
          <div
            className={`rounded-xl p-6 border shadow-sm ${
              correlation.isSignificant && correlation.r > 0
                ? "bg-green-50 border-green-200"
                : "bg-red-50 border-red-200"
            }`}
          >
            <div className="flex items-center gap-3 mb-3">
              {correlation.isSignificant && correlation.r > 0 ? (
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              ) : (
                <XCircle className="h-6 w-6 text-red-600" />
              )}
              <h4
                className={`font-semibold ${
                  correlation.isSignificant && correlation.r > 0
                    ? "text-green-700"
                    : "text-red-700"
                }`}
              >
                Hipotez Sonucu
              </h4>
            </div>
            <p
              className={`text-sm ${
                correlation.isSignificant && correlation.r > 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {correlation.isSignificant && correlation.r > 0 ? (
                <>
                  <strong>H1 Destekleniyor:</strong> Dijital obezite ile
                  akademik erteleme arasında istatistiksel olarak anlamlı,
                  pozitif yönlü bir ilişki bulunmuştur (r ={" "}
                  {correlation.r.toFixed(2)}, p &lt; 0.05).
                </>
              ) : correlation.r > 0 && !correlation.isSignificant ? (
                <>
                  <strong>H1 Kısmen Destekleniyor:</strong> Pozitif yönlü bir
                  ilişki gözlemlenmekle birlikte, istatistiksel anlamlılık
                  düzeyine ulaşılamamıştır (r = {correlation.r.toFixed(2)}, p
                  &gt; 0.05).
                </>
              ) : (
                <>
                  <strong>H1 Desteklenmiyor:</strong> Dijital obezite ile
                  akademik erteleme arasında pozitif yönlü bir ilişki
                  bulunamamıştır (r = {correlation.r.toFixed(2)}).
                </>
              )}
            </p>
          </div>

          {/* Etki Büyüklüğü (r²) */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <h4 className="text-sm font-medium text-gray-500 mb-3">
              Belirtme Katsayısı (R²)
            </h4>
            <div className="text-3xl font-bold text-gray-900 mb-2">
              R² = {(correlation.r * correlation.r).toFixed(3)}
            </div>
            <p className="text-sm text-gray-600">
              Dijital obezite, akademik erteleme varyansının
              <strong>
                {" "}
                %{(correlation.r * correlation.r * 100).toFixed(1)}
              </strong>
              'ini açıklamaktadır.
            </p>
          </div>
        </div>
      </div>

      {/* Metodolojik Not */}
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <h5 className="text-sm font-medium text-gray-700 mb-2">
          Metodolojik Not
        </h5>
        <p className="text-xs text-gray-600">
          Pearson korelasyon katsayısı, iki sürekli değişken arasındaki doğrusal
          ilişkinin gücünü ve yönünü ölçer. Değerler -1 ile +1 arasında değişir.
          Cohen'in (1988) kriterlerine göre: |r| &lt; 0.2 = çok zayıf, 0.2 ≤ |r|
          &lt; 0.4 = zayıf, 0.4 ≤ |r| &lt; 0.7 = orta, |r| ≥ 0.7 = güçlü ilişki
          olarak yorumlanır.
        </p>
      </div>
    </div>
  );
}
