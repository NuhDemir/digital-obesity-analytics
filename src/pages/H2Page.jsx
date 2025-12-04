import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  TrendingUp,
  Users,
  BarChart3,
  CheckCircle2,
  XCircle,
  Info,
  BookOpen,
  Target,
  Lightbulb,
  Layers,
  Zap,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import Navbar from "../components/layout/Navbar";
import { useData } from "../hooks/useData";

/**
 * H2 Hipotez Sayfası - Yordayıcı Analiz (Çoklu Regresyon)
 *
 * Hipotez: "Dijital obezitenin 'Bağımlılık' ve 'Ego Sörfü' alt boyutları,
 * akademik erteleme davranışını diğer alt boyutlara göre daha güçlü yordamaktadır."
 */

// Alt boyut renkleri - dataCleaner.js'deki isimlere göre
const SUB_DIMENSION_COLORS = {
  sub_dependency: "#c9a227", // accent-gold - Bağımlılık
  sub_ego: "#2dd4bf", // accent-teal - Ego Sörfü
  sub_accessibility: "#fb7185", // accent-coral - Erişilebilirlik
  sub_content: "#a78bfa", // purple - İçerik Yüklemesi
  sub_reference: "#60a5fa", // blue - Referans
};

// Alt boyut isimleri (Türkçe)
const SUB_DIMENSION_NAMES = {
  sub_dependency: "Bağımlılık",
  sub_ego: "Ego Sörfü",
  sub_accessibility: "Erişilebilirlik",
  sub_content: "İçerik Yüklemesi",
  sub_reference: "Referans",
};

/**
 * Basit Lineer Regresyon Hesaplama
 */
function calculateSimpleRegression(xValues, yValues) {
  const n = xValues.length;
  if (n < 3) return null;

  const xMean = xValues.reduce((a, b) => a + b, 0) / n;
  const yMean = yValues.reduce((a, b) => a + b, 0) / n;

  let ssXY = 0,
    ssXX = 0,
    ssYY = 0;
  for (let i = 0; i < n; i++) {
    const xDiff = xValues[i] - xMean;
    const yDiff = yValues[i] - yMean;
    ssXY += xDiff * yDiff;
    ssXX += xDiff * xDiff;
    ssYY += yDiff * yDiff;
  }

  const beta = ssXX === 0 ? 0 : ssXY / ssXX;
  const intercept = yMean - beta * xMean;

  // R-squared
  const ssTot = ssYY;
  let ssRes = 0;
  for (let i = 0; i < n; i++) {
    const predicted = intercept + beta * xValues[i];
    ssRes += Math.pow(yValues[i] - predicted, 2);
  }
  const rSquared = ssTot === 0 ? 0 : 1 - ssRes / ssTot;

  // Standard error and t-value
  const mse = ssRes / (n - 2);
  const seBeta = Math.sqrt(mse / ssXX);
  const tValue = seBeta === 0 ? 0 : beta / seBeta;

  // Approximate p-value
  const df = n - 2;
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

  return {
    beta,
    intercept,
    rSquared,
    tValue,
    pValue,
    isSignificant: pValue < 0.05,
    n,
  };
}

/**
 * Standardize Beta hesaplama (karşılaştırma için)
 */
function calculateStandardizedBeta(xValues, yValues) {
  const n = xValues.length;
  if (n < 3) return 0;

  const xMean = xValues.reduce((a, b) => a + b, 0) / n;
  const yMean = yValues.reduce((a, b) => a + b, 0) / n;

  const xStd = Math.sqrt(
    xValues.reduce((a, b) => a + Math.pow(b - xMean, 2), 0) / n
  );
  const yStd = Math.sqrt(
    yValues.reduce((a, b) => a + Math.pow(b - yMean, 2), 0) / n
  );

  if (xStd === 0 || yStd === 0) return 0;

  let sumXY = 0;
  for (let i = 0; i < n; i++) {
    sumXY += ((xValues[i] - xMean) / xStd) * ((yValues[i] - yMean) / yStd);
  }

  return sumXY / n;
}

// Custom Tooltip
function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-forest-800/95 backdrop-blur-sm p-4 rounded-lg shadow-xl border border-cream-dark/20">
        <p className="font-medium text-cream-light mb-2">{data.name}</p>
        <div className="space-y-1 text-sm">
          <p className="text-cream-muted">
            β ={" "}
            <span className="text-accent-gold font-semibold">
              {data.beta?.toFixed(3)}
            </span>
          </p>
          <p className="text-cream-muted">
            R² ={" "}
            <span className="text-accent-teal font-semibold">
              {(data.rSquared * 100).toFixed(1)}%
            </span>
          </p>
          <p className={data.isSignificant ? "text-green-400" : "text-red-400"}>
            {data.isSignificant ? "✓ Anlamlı (p < 0.05)" : "✗ Anlamsız"}
          </p>
        </div>
      </div>
    );
  }
  return null;
}

export default function H2Page() {
  const { data, loading, error } = useData();

  // Her alt boyut için regresyon analizi
  const regressionResults = useMemo(() => {
    if (!data || data.length === 0) return [];

    // Alt boyutlar - dataCleaner.js'deki field isimlerine göre
    const subDimensions = [
      { key: "sub_dependency", field: "sub_dependency" },
      { key: "sub_ego", field: "sub_ego" },
      { key: "sub_accessibility", field: "sub_accessibility" },
      { key: "sub_content", field: "sub_content" },
      { key: "sub_reference", field: "sub_reference" },
    ];

    const results = subDimensions.map((dim) => {
      const validData = data.filter(
        (d) => d[dim.field] != null && d.total_akademik_erteleme != null
      );

      const xValues = validData.map((d) => Number(d[dim.field]));
      const yVals = validData.map((d) => Number(d.total_akademik_erteleme));

      const regression = calculateSimpleRegression(xValues, yVals);
      const standardizedBeta = calculateStandardizedBeta(xValues, yVals);

      return {
        key: dim.key,
        name: SUB_DIMENSION_NAMES[dim.key],
        color: SUB_DIMENSION_COLORS[dim.key],
        beta: regression?.beta || 0,
        standardizedBeta: Math.abs(standardizedBeta),
        rSquared: regression?.rSquared || 0,
        tValue: regression?.tValue || 0,
        pValue: regression?.pValue || 1,
        isSignificant: regression?.isSignificant || false,
        n: regression?.n || 0,
      };
    });

    // Standardize beta'ya göre sırala (en yüksekten en düşüğe)
    return results.sort((a, b) => b.standardizedBeta - a.standardizedBeta);
  }, [data]);

  // Hipotez sonucu kontrolü
  const hypothesisResult = useMemo(() => {
    if (regressionResults.length === 0) return null;

    // Güncellenmiş key isimleri: sub_dependency ve sub_ego
    const bagimlilik = regressionResults.find(
      (r) => r.key === "sub_dependency"
    );
    const egoSorfu = regressionResults.find((r) => r.key === "sub_ego");
    const others = regressionResults.filter(
      (r) => r.key !== "sub_dependency" && r.key !== "sub_ego"
    );

    const bagimlilikBeta = bagimlilik?.standardizedBeta || 0;
    const egoSorfuBeta = egoSorfu?.standardizedBeta || 0;
    const maxOtherBeta = Math.max(...others.map((r) => r.standardizedBeta));

    // H2 destekleniyor mu: Bağımlılık ve Ego Sörfü diğerlerinden yüksek mi?
    const isSupported =
      bagimlilikBeta > maxOtherBeta && egoSorfuBeta > maxOtherBeta;

    const topTwo = regressionResults.slice(0, 2);
    const isTopTwoCorrect =
      topTwo.some((r) => r.key === "sub_dependency") &&
      topTwo.some((r) => r.key === "sub_ego");

    return {
      isSupported: isSupported || isTopTwoCorrect,
      bagimlilikRank:
        regressionResults.findIndex((r) => r.key === "sub_dependency") + 1,
      egoSorfuRank: regressionResults.findIndex((r) => r.key === "sub_ego") + 1,
      topPredictor: regressionResults[0],
    };
  }, [regressionResults]);

  // Chart data
  const chartData = useMemo(() => {
    return regressionResults.map((r) => ({
      ...r,
      betaAbs: Math.abs(r.standardizedBeta),
    }));
  }, [regressionResults]);

  // Toplam açıklanan varyans
  const totalStats = useMemo(() => {
    if (!data || data.length === 0) return null;

    const n = regressionResults[0]?.n || 0;
    const totalRSquared = regressionResults.reduce(
      (sum, r) => sum + r.rSquared,
      0
    );
    const avgRSquared = totalRSquared / regressionResults.length;

    return {
      n,
      avgRSquared,
      significantCount: regressionResults.filter((r) => r.isSignificant).length,
    };
  }, [data, regressionResults]);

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
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-teal/20 border border-accent-teal/30">
                <span className="text-accent-teal font-semibold">H2</span>
                <span className="text-cream-muted text-sm">
                  Yordayıcı Analiz
                </span>
              </div>

              {/* Title */}
              <h1 className="fluid-4xl font-heading text-cream-light leading-tight">
                Bağımlılık ve
                <br />
                <span className="text-accent-teal">Ego Sörfü</span>
                <br />
                Alt Boyutları
              </h1>

              {/* Description */}
              <p className="fluid-lg text-cream-muted max-w-xl">
                Dijital obezitenin "Bağımlılık" ve "Ego Sörfü" alt boyutları,
                akademik erteleme davranışını diğer alt boyutlara göre daha
                güçlü yordamaktadır.
              </p>

              {/* Quick Stats */}
              <div className="flex flex-wrap gap-4 pt-4">
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Users className="w-5 h-5 text-accent-teal" />
                  <span className="text-cream-light font-medium">
                    {totalStats?.n || 0}
                  </span>
                  <span className="text-cream-muted text-sm">Katılımcı</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Layers className="w-5 h-5 text-accent-gold" />
                  <span className="text-cream-light font-medium">5</span>
                  <span className="text-cream-muted text-sm">Alt Boyut</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <BarChart3 className="w-5 h-5 text-accent-coral" />
                  <span className="text-cream-light font-medium">
                    Regresyon
                  </span>
                  <span className="text-cream-muted text-sm">Test</span>
                </div>
              </div>
            </div>

            {/* Right - Image */}
            <div className="flex-1 flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute -inset-8 bg-gradient-to-r from-accent-teal/20 via-forest-400/15 to-accent-gold/20 rounded-full blur-3xl opacity-60" />
                <img
                  src="/assets/hypotesis/h2.png"
                  alt="H2 Regresyon Analizi"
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
          {/* Results Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {/* Top Predictor */}
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  En Güçlü Yordayıcı
                </span>
                <Zap className="w-5 h-5 text-accent-gold" />
              </div>
              <div className="text-2xl font-bold text-cream-light mb-2">
                {hypothesisResult?.topPredictor?.name || "-"}
              </div>
              <div className="text-accent-gold text-sm">
                β ={" "}
                {hypothesisResult?.topPredictor?.standardizedBeta?.toFixed(3) ||
                  "-"}
              </div>
            </div>

            {/* Bağımlılık Rank */}
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  Bağımlılık Sırası
                </span>
                <Target className="w-5 h-5 text-accent-gold" />
              </div>
              <div className="text-4xl font-bold text-accent-gold mb-2">
                #{hypothesisResult?.bagimlilikRank || "-"}
              </div>
              <p className="text-cream-muted text-sm">5 alt boyut içinde</p>
            </div>

            {/* Ego Sörfü Rank */}
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  Ego Sörfü Sırası
                </span>
                <Target className="w-5 h-5 text-accent-teal" />
              </div>
              <div className="text-4xl font-bold text-accent-teal mb-2">
                #{hypothesisResult?.egoSorfuRank || "-"}
              </div>
              <p className="text-cream-muted text-sm">5 alt boyut içinde</p>
            </div>

            {/* Hypothesis Result */}
            <div
              className={`h1-stat-card ${
                hypothesisResult?.isSupported
                  ? "ring-2 ring-green-500/50"
                  : "ring-2 ring-red-500/50"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">Hipotez Sonucu</span>
                {hypothesisResult?.isSupported ? (
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400" />
                )}
              </div>
              <div
                className={`text-2xl font-bold mb-2 ${
                  hypothesisResult?.isSupported
                    ? "text-green-400"
                    : "text-red-400"
                }`}
              >
                {hypothesisResult?.isSupported
                  ? "DESTEKLENİYOR"
                  : "DESTEKLENMİYOR"}
              </div>
              <p className="text-cream-muted text-sm">
                {hypothesisResult?.isSupported
                  ? "H2 hipotezi kabul edildi"
                  : "H2 hipotezi reddedildi"}
              </p>
            </div>
          </div>

          {/* Main Analysis Section */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-12">
            {/* Bar Chart */}
            <div className="xl:col-span-2 h1-card">
              <h3 className="fluid-xl font-heading text-cream-light mb-6">
                Alt Boyutların Yordama Gücü Karşılaştırması
              </h3>
              <p className="text-cream-muted text-sm mb-6">
                Standartlaştırılmış beta katsayıları (|β|) - Büyük değerler daha
                güçlü yordamayı gösterir
              </p>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 20, right: 30, bottom: 20, left: 120 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(232, 220, 196, 0.1)"
                      horizontal={true}
                      vertical={false}
                    />
                    <XAxis
                      type="number"
                      domain={[0, "dataMax + 0.1"]}
                      tick={{ fontSize: 12, fill: "#b8a88c" }}
                      stroke="rgba(232, 220, 196, 0.3)"
                      tickFormatter={(v) => v.toFixed(2)}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tick={{ fontSize: 13, fill: "#e8dcc4" }}
                      stroke="rgba(232, 220, 196, 0.3)"
                      width={110}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine x={0} stroke="rgba(232, 220, 196, 0.3)" />
                    <Bar dataKey="betaAbs" radius={[0, 8, 8, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.color}
                          fillOpacity={entry.isSignificant ? 0.9 : 0.4}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 mt-6">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-accent-gold" />
                  <span className="text-cream-muted text-sm">Bağımlılık</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-accent-teal" />
                  <span className="text-cream-muted text-sm">Ego Sörfü</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-accent-coral" />
                  <span className="text-cream-muted text-sm">
                    Erişilebilirlik
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-purple-400" />
                  <span className="text-cream-muted text-sm">
                    İçerik Yüklemesi
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-blue-400" />
                  <span className="text-cream-muted text-sm">Referans</span>
                </div>
              </div>
            </div>

            {/* Detailed Stats */}
            <div className="space-y-6">
              {/* Sub-dimension Details */}
              <div className="h1-card">
                <h4 className="fluid-lg font-heading text-cream-light mb-4">
                  Regresyon Detayları
                </h4>
                <div className="space-y-4">
                  {regressionResults.map((result, index) => (
                    <div
                      key={result.key}
                      className="p-4 rounded-xl bg-forest-800/50 border border-cream-dark/10"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: result.color }}
                          />
                          <span className="text-cream-light font-medium">
                            {result.name}
                          </span>
                        </div>
                        <span className="text-cream-muted text-sm">
                          #{index + 1}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-cream-muted">β: </span>
                          <span className="text-cream-light font-mono">
                            {result.standardizedBeta.toFixed(3)}
                          </span>
                        </div>
                        <div>
                          <span className="text-cream-muted">R²: </span>
                          <span className="text-cream-light font-mono">
                            {(result.rSquared * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div>
                          <span className="text-cream-muted">t: </span>
                          <span className="text-cream-light font-mono">
                            {result.tValue.toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span
                            className={
                              result.isSignificant
                                ? "text-green-400"
                                : "text-red-400"
                            }
                          >
                            p{" "}
                            {result.pValue < 0.001
                              ? "< 0.001"
                              : `= ${result.pValue.toFixed(3)}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {/* What is Regression */}
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-gold/20">
                  <BookOpen className="w-6 h-6 text-accent-gold" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Regresyon Nedir?
                </h4>
              </div>
              <p className="text-cream-muted text-sm leading-relaxed">
                Regresyon analizi, bir veya daha fazla bağımsız değişkenin
                (yordayıcı) bağımlı değişkeni (sonuç) ne kadar iyi tahmin
                ettiğini inceler. Beta katsayısı (β), her bir değişkenin yordama
                gücünü gösterir.
              </p>
            </div>

            {/* Beta Interpretation */}
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-teal/20">
                  <Lightbulb className="w-6 h-6 text-accent-teal" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Beta Yorumu
                </h4>
              </div>
              <div className="space-y-2 text-sm">
                <p className="text-cream-muted">
                  <span className="text-accent-gold font-semibold">
                    Standardize β
                  </span>
                  : Farklı ölçeklerdeki değişkenleri karşılaştırmak için
                  kullanılır.
                </p>
                <p className="text-cream-muted">
                  <span className="text-accent-teal font-semibold">R²</span>:
                  Bağımsız değişkenin bağımlı değişkendeki varyansın ne kadarını
                  açıkladığını gösterir.
                </p>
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
                Bu sonuçlar, dijital obezite alt boyutlarından hangilerinin
                akademik erteleme davranışını en çok etkilediğini gösterir.
                Yüksek β değerine sahip boyutlar, erteleme davranışını daha
                güçlü yordamaktadır.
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
                  Her alt boyut için ayrı basit doğrusal regresyon analizi
                  yapılmıştır. Standardize beta katsayıları, farklı ölçeklerdeki
                  yordayıcıları karşılaştırmak için kullanılmıştır.
                  İstatistiksel anlamlılık için p &lt; 0.05 eşik değeri kabul
                  edilmiştir. Yordama gücü sıralaması, |β| değerlerine göre
                  belirlenmiştir.
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-12 pt-8 border-t border-cream-dark/20">
            <Link
              to="/hypotheses/h1"
              className="btn-outline inline-flex items-center gap-2"
            >
              <ArrowLeft size={18} />
              H1: Temel Korelasyon
            </Link>
            <Link
              to="/hypotheses/h3"
              className="btn-primary inline-flex items-center gap-2"
            >
              H3: Grup Karşılaştırması
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
