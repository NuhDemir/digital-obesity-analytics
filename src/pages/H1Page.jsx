import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  TrendingUp,
  Users,
  BarChart3,
  CheckCircle2,
  XCircle,
  Info,
  BookOpen,
  Target,
  Lightbulb,
} from "lucide-react";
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
import Navbar from "../components/layout/Navbar";
import { useData } from "../hooks/useData";

/**
 * H1 Hipotez Sayfası - Temel Korelasyon Analizi
 *
 * Hipotez: "Üniversite öğrencilerinin dijital obezite düzeyleri ile
 * akademik erteleme davranışları arasında istatistiksel olarak anlamlı,
 * pozitif yönlü bir ilişki vardır."
 */

// Pearson Korelasyon Hesaplama
function calculatePearsonCorrelation(data, xKey, yKey) {
  const n = data.length;
  if (n < 2) return { r: 0, pValue: 1, isSignificant: false };

  const xValues = data.map((d) => d[xKey]).filter((v) => v != null);
  const yValues = data.map((d) => d[yKey]).filter((v) => v != null);

  if (xValues.length !== yValues.length || xValues.length < 2) {
    return { r: 0, pValue: 1, isSignificant: false };
  }

  const xMean = xValues.reduce((a, b) => a + b, 0) / xValues.length;
  const yMean = yValues.reduce((a, b) => a + b, 0) / yValues.length;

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

  const tValue = r * Math.sqrt((n - 2) / (1 - r * r));
  const df = n - 2;

  // Simplified p-value approximation
  const absT = Math.abs(tValue);
  let pValue;
  if (df > 30) {
    const z = absT;
    const p = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
    pValue = Math.min(1, 2 * p * (1 + 0.33 * z + 0.04 * z * z));
  } else {
    const x = df / (df + tValue * tValue);
    pValue = Math.min(1, x);
  }

  const isSignificant = pValue < 0.05;

  return { r, tValue, pValue, df, isSignificant, n: xValues.length };
}

// Korelasyon gücü yorumlama
function interpretCorrelation(r) {
  const absR = Math.abs(r);
  if (absR >= 0.7)
    return {
      strength: "Güçlü",
      color: "text-green-400",
      bg: "bg-green-500/20",
    };
  if (absR >= 0.4)
    return {
      strength: "Orta",
      color: "text-yellow-400",
      bg: "bg-yellow-500/20",
    };
  if (absR >= 0.2)
    return {
      strength: "Zayıf",
      color: "text-orange-400",
      bg: "bg-orange-500/20",
    };
  return { strength: "Çok Zayıf", color: "text-red-400", bg: "bg-red-500/20" };
}

// Custom Tooltip
function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-forest-800/95 backdrop-blur-sm p-3 rounded-lg shadow-xl border border-cream-dark/20">
        <p className="font-medium text-sm text-cream-light">
          Katılımcı #{data.id || "N/A"}
        </p>
        <div className="mt-2 space-y-1 text-xs">
          <p className="text-accent-teal">
            Dijital Obezite:{" "}
            <span className="font-semibold">{data.x?.toFixed(1)}</span>
          </p>
          <p className="text-accent-coral">
            Akademik Erteleme:{" "}
            <span className="font-semibold">{data.y?.toFixed(1)}</span>
          </p>
        </div>
      </div>
    );
  }
  return null;
}

export default function H1Page() {
  const { data, loading, error } = useData();

  // Scatter data hazırla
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
      }));
  }, [data]);

  // Korelasyon hesapla
  const correlation = useMemo(() => {
    return calculatePearsonCorrelation(scatterData, "x", "y");
  }, [scatterData]);

  const interpretation = interpretCorrelation(correlation.r);

  // Trend çizgisi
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

  // Descriptive stats
  const stats = useMemo(() => {
    if (scatterData.length === 0) return null;
    const xValues = scatterData.map((d) => d.x);
    const yValues = scatterData.map((d) => d.y);

    return {
      xMean: (xValues.reduce((a, b) => a + b, 0) / xValues.length).toFixed(2),
      yMean: (yValues.reduce((a, b) => a + b, 0) / yValues.length).toFixed(2),
      xMin: Math.min(...xValues).toFixed(1),
      xMax: Math.max(...xValues).toFixed(1),
      yMin: Math.min(...yValues).toFixed(1),
      yMax: Math.max(...yValues).toFixed(1),
    };
  }, [scatterData]);

  if (loading) {
    return (
      <div className="min-h-screen gradient-forest flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-cream-muted">Veriler yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen gradient-forest flex items-center justify-center">
        <div className="text-center text-red-400">
          <p>Hata: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-forest relative overflow-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-20 pb-12">
        {/* Spotlight Effect */}
        <div className="hero-spotlight" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          {/* Back Button */}
          <Link
            to="/hypotheses"
            className="inline-flex items-center gap-2 text-cream-muted hover:text-cream-light transition-colors mb-8 mt-4"
          >
            <ArrowLeft size={20} />
            <span>Hipotezlere Dön</span>
          </Link>

          {/* Hero Content */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
            {/* Left - Text Content */}
            <div className="flex-1 space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-gold/20 border border-accent-gold/30">
                <span className="text-accent-gold font-semibold">H1</span>
                <span className="text-cream-muted text-sm">
                  Temel Korelasyon
                </span>
              </div>

              {/* Title */}
              <h1 className="fluid-4xl font-heading text-cream-light leading-tight">
                Dijital Obezite ve
                <br />
                <span className="text-accent-gold">Akademik Erteleme</span>
                <br />
                İlişkisi
              </h1>

              {/* Description */}
              <p className="fluid-lg text-cream-muted max-w-xl">
                Üniversite öğrencilerinin dijital obezite düzeyleri ile akademik
                erteleme davranışları arasında istatistiksel olarak anlamlı,
                pozitif yönlü bir ilişki vardır.
              </p>

              {/* Quick Stats */}
              <div className="flex flex-wrap gap-4 pt-4">
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Users className="w-5 h-5 text-accent-teal" />
                  <span className="text-cream-light font-medium">
                    {correlation.n}
                  </span>
                  <span className="text-cream-muted text-sm">Katılımcı</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <BarChart3 className="w-5 h-5 text-accent-coral" />
                  <span className="text-cream-light font-medium">Pearson</span>
                  <span className="text-cream-muted text-sm">Test</span>
                </div>
              </div>
            </div>

            {/* Right - Image */}
            <div className="flex-1 flex justify-center lg:justify-end">
              <div className="relative">
                {/* Glow Effect */}
                <div className="absolute -inset-8 bg-gradient-to-r from-accent-gold/20 via-forest-400/15 to-accent-teal/20 rounded-full blur-3xl opacity-60" />
                <img
                  src="/assets/hypotesis/h1.png"
                  alt="H1 Korelasyon Analizi"
                  className="relative z-10 w-[300px] lg:w-[400px] xl:w-[450px] h-auto drop-shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 px-4 sm:px-6">
        <div className="container mx-auto">
          {/* Results Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-12">
            {/* Correlation Coefficient */}
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  Korelasyon Katsayısı
                </span>
                <TrendingUp className="w-5 h-5 text-accent-gold" />
              </div>
              <div className="text-4xl font-bold text-cream-light mb-2">
                r = {correlation.r.toFixed(3)}
              </div>
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${interpretation.bg}`}
              >
                <span className={`text-sm font-medium ${interpretation.color}`}>
                  {interpretation.strength} İlişki
                </span>
              </div>
            </div>

            {/* P-Value */}
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">P Değeri</span>
                <Target className="w-5 h-5 text-accent-teal" />
              </div>
              <div className="text-4xl font-bold text-cream-light mb-2">
                {correlation.pValue < 0.001
                  ? "< 0.001"
                  : correlation.pValue?.toFixed(3)}
              </div>
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${
                  correlation.isSignificant
                    ? "bg-green-500/20"
                    : "bg-red-500/20"
                }`}
              >
                <span
                  className={`text-sm font-medium ${
                    correlation.isSignificant
                      ? "text-green-400"
                      : "text-red-400"
                  }`}
                >
                  {correlation.isSignificant
                    ? "Anlamlı (p < 0.05)"
                    : "Anlamsız"}
                </span>
              </div>
            </div>

            {/* R-Squared */}
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  Belirtme Katsayısı
                </span>
                <BarChart3 className="w-5 h-5 text-accent-coral" />
              </div>
              <div className="text-4xl font-bold text-cream-light mb-2">
                R² = {(correlation.r * correlation.r).toFixed(3)}
              </div>
              <p className="text-cream-muted text-sm">
                Varyansın %{(correlation.r * correlation.r * 100).toFixed(1)}'i
                açıklanıyor
              </p>
            </div>

            {/* Hypothesis Result */}
            <div
              className={`h1-stat-card ${
                correlation.isSignificant && correlation.r > 0
                  ? "ring-2 ring-green-500/50"
                  : "ring-2 ring-red-500/50"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">Hipotez Sonucu</span>
                {correlation.isSignificant && correlation.r > 0 ? (
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400" />
                )}
              </div>
              <div
                className={`text-2xl font-bold mb-2 ${
                  correlation.isSignificant && correlation.r > 0
                    ? "text-green-400"
                    : "text-red-400"
                }`}
              >
                {correlation.isSignificant && correlation.r > 0
                  ? "DESTEKLENİYOR"
                  : "DESTEKLENMİYOR"}
              </div>
              <p className="text-cream-muted text-sm">
                {correlation.isSignificant && correlation.r > 0
                  ? "H1 hipotezi kabul edildi"
                  : "H1 hipotezi reddedildi"}
              </p>
            </div>
          </div>

          {/* Scatter Plot Section */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-12">
            {/* Main Chart */}
            <div className="xl:col-span-2 h1-card">
              <h3 className="fluid-xl font-heading text-cream-light mb-6">
                Dağılım Grafiği (Scatter Plot)
              </h3>
              <div className="h-[400px] sm:h-[450px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart
                    margin={{ top: 20, right: 20, bottom: 60, left: 60 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(232, 220, 196, 0.1)"
                    />
                    <XAxis
                      type="number"
                      dataKey="x"
                      name="Dijital Obezite"
                      domain={["dataMin - 5", "dataMax + 5"]}
                      tick={{ fontSize: 12, fill: "#b8a88c" }}
                      stroke="rgba(232, 220, 196, 0.3)"
                    >
                      <Label
                        value="Dijital Obezite Skoru"
                        position="bottom"
                        offset={40}
                        style={{
                          fontSize: 14,
                          fontWeight: 500,
                          fill: "#e8dcc4",
                        }}
                      />
                    </XAxis>
                    <YAxis
                      type="number"
                      dataKey="y"
                      name="Akademik Erteleme"
                      domain={["dataMin - 5", "dataMax + 5"]}
                      tick={{ fontSize: 12, fill: "#b8a88c" }}
                      stroke="rgba(232, 220, 196, 0.3)"
                    >
                      <Label
                        value="Akademik Erteleme Skoru"
                        angle={-90}
                        position="left"
                        offset={40}
                        style={{
                          fontSize: 14,
                          fontWeight: 500,
                          fill: "#e8dcc4",
                        }}
                      />
                    </YAxis>
                    <Tooltip content={<CustomTooltip />} />
                    <Scatter
                      data={scatterData}
                      fill="#2dd4bf"
                      fillOpacity={0.7}
                      stroke="#14b8a6"
                      strokeWidth={1}
                    />
                    {trendLine && (
                      <ReferenceLine
                        segment={trendLine.points}
                        stroke="#c9a227"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                      />
                    )}
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-cream-muted mt-4 text-center">
                Altın kesikli çizgi: Doğrusal regresyon trend çizgisi
              </p>
            </div>

            {/* Stats Panel */}
            <div className="space-y-6">
              {/* Descriptive Stats */}
              <div className="h1-card">
                <h4 className="fluid-lg font-heading text-cream-light mb-4">
                  Betimsel İstatistikler
                </h4>
                <div className="space-y-4">
                  <div>
                    <p className="text-cream-muted text-sm mb-2">
                      Dijital Obezite
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-forest-800/50 rounded-lg p-2">
                        <p className="text-cream-light font-semibold">
                          {stats?.xMean}
                        </p>
                        <p className="text-cream-muted text-xs">Ortalama</p>
                      </div>
                      <div className="bg-forest-800/50 rounded-lg p-2">
                        <p className="text-cream-light font-semibold">
                          {stats?.xMin}
                        </p>
                        <p className="text-cream-muted text-xs">Min</p>
                      </div>
                      <div className="bg-forest-800/50 rounded-lg p-2">
                        <p className="text-cream-light font-semibold">
                          {stats?.xMax}
                        </p>
                        <p className="text-cream-muted text-xs">Max</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-cream-muted text-sm mb-2">
                      Akademik Erteleme
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-forest-800/50 rounded-lg p-2">
                        <p className="text-cream-light font-semibold">
                          {stats?.yMean}
                        </p>
                        <p className="text-cream-muted text-xs">Ortalama</p>
                      </div>
                      <div className="bg-forest-800/50 rounded-lg p-2">
                        <p className="text-cream-light font-semibold">
                          {stats?.yMin}
                        </p>
                        <p className="text-cream-muted text-xs">Min</p>
                      </div>
                      <div className="bg-forest-800/50 rounded-lg p-2">
                        <p className="text-cream-light font-semibold">
                          {stats?.yMax}
                        </p>
                        <p className="text-cream-muted text-xs">Max</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Test Details */}
              <div className="h1-card">
                <h4 className="fluid-lg font-heading text-cream-light mb-4">
                  Test Detayları
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-cream-dark/10">
                    <span className="text-cream-muted">Test Türü</span>
                    <span className="text-cream-light font-medium">
                      Pearson Korelasyon
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-cream-dark/10">
                    <span className="text-cream-muted">t Değeri</span>
                    <span className="text-cream-light font-mono">
                      {correlation.tValue?.toFixed(3)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-cream-dark/10">
                    <span className="text-cream-muted">
                      Serbestlik Derecesi
                    </span>
                    <span className="text-cream-light font-mono">
                      df = {correlation.df}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-cream-muted">Örneklem Büyüklüğü</span>
                    <span className="text-cream-light font-mono">
                      n = {correlation.n}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {/* What is Correlation */}
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-gold/20">
                  <BookOpen className="w-6 h-6 text-accent-gold" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Korelasyon Nedir?
                </h4>
              </div>
              <p className="text-cream-muted text-sm leading-relaxed">
                Korelasyon, iki değişken arasındaki ilişkinin gücünü ve yönünü
                gösteren istatistiksel bir ölçüdür. Pearson korelasyon katsayısı
                (r), -1 ile +1 arasında değer alır. Pozitif değerler, bir
                değişken arttığında diğerinin de arttığını gösterir.
              </p>
            </div>

            {/* Interpretation */}
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-teal/20">
                  <Lightbulb className="w-6 h-6 text-accent-teal" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Nasıl Yorumlanır?
                </h4>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-cream-muted">
                    |r| ≥ 0.7 → Güçlü ilişki
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <span className="text-cream-muted">
                    0.4 ≤ |r| &lt; 0.7 → Orta ilişki
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-orange-500" />
                  <span className="text-cream-muted">
                    0.2 ≤ |r| &lt; 0.4 → Zayıf ilişki
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-cream-muted">
                    |r| &lt; 0.2 → Çok zayıf ilişki
                  </span>
                </div>
              </div>
            </div>

            {/* Practical Meaning */}
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-coral/20">
                  <Info className="w-6 h-6 text-accent-coral" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Pratik Anlam
                </h4>
              </div>
              <p className="text-cream-muted text-sm leading-relaxed">
                Bu sonuçlar, dijital cihazlara aşırı maruz kalan öğrencilerin
                akademik görevlerini erteleme eğiliminde olduğunu
                göstermektedir. Ancak korelasyon, nedensellik anlamına gelmez -
                bu ilişkinin yönünü belirlemek için daha fazla araştırma
                gereklidir.
              </p>
            </div>
          </div>

          {/* Methodology Note */}
          <div className="h1-card">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-forest-600/50">
                <BookOpen className="w-6 h-6 text-cream-light" />
              </div>
              <div>
                <h4 className="fluid-lg font-heading text-cream-light mb-2">
                  Metodolojik Not
                </h4>
                <p className="text-cream-muted text-sm leading-relaxed">
                  Pearson korelasyon katsayısı, iki sürekli değişken arasındaki
                  doğrusal ilişkinin gücünü ve yönünü ölçer. İstatistiksel
                  anlamlılık için p &lt; 0.05 eşik değeri kullanılmıştır.
                  Cohen'in (1988) etki büyüklüğü kriterleri ilişki gücünü
                  yorumlamak için referans alınmıştır. R² (belirtme katsayısı),
                  bağımsız değişkenin bağımlı değişkendeki varyansın ne kadarını
                  açıkladığını gösterir.
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-12 pt-8 border-t border-cream-dark/20">
            <Link
              to="/hypotheses"
              className="btn-outline inline-flex items-center gap-2"
            >
              <ArrowLeft size={18} />
              Tüm Hipotezler
            </Link>
            <Link
              to="/hypotheses/h2"
              className="btn-primary inline-flex items-center gap-2"
            >
              H2: Yordayıcı Analiz
              <TrendingUp size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
