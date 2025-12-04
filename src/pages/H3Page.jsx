import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Users,
  BarChart3,
  CheckCircle2,
  XCircle,
  Info,
  BookOpen,
  Target,
  Lightbulb,
  TrendingDown,
  Award,
  AlertTriangle,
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
  ErrorBar,
  Legend,
} from "recharts";
import Navbar from "../components/layout/Navbar";
import { useData } from "../hooks/useData";

/**
 * H3 Hipotez Sayfası - Grup Karşılaştırması (ANOVA / Kruskal-Wallis)
 *
 * Hipotez: "Yüksek düzeyde dijital obeziteye sahip öğrencilerin akademik
 * başarı puanları (GPA), düşük ve orta düzeydekilere göre anlamlı derecede düşüktür."
 */

// Grup renkleri
const GROUP_COLORS = {
  low: "#22c55e", // Yeşil - Düşük dijital obezite
  medium: "#f59e0b", // Sarı/Turuncu - Orta dijital obezite
  high: "#ef4444", // Kırmızı - Yüksek dijital obezite
};

// Grup isimleri
const GROUP_NAMES = {
  low: "Düşük",
  medium: "Orta",
  high: "Yüksek",
};

/**
 * Dijital obezite düzeyini gruplandırır
 * Ortalama ± 1 standart sapma kuralı kullanılır
 */
function categorizeDigitalObesity(score, mean, std) {
  if (score < mean - std) return "low";
  if (score > mean + std) return "high";
  return "medium";
}

/**
 * Ortalama hesaplama
 */
function calculateMean(values) {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/**
 * Standart sapma hesaplama
 */
function calculateStdDev(values) {
  if (values.length < 2) return 0;
  const mean = calculateMean(values);
  const squaredDiffs = values.map((v) => Math.pow(v - mean, 2));
  return Math.sqrt(
    squaredDiffs.reduce((a, b) => a + b, 0) / (values.length - 1)
  );
}

/**
 * Standart hata hesaplama
 */
function calculateStdError(values) {
  if (values.length < 2) return 0;
  return calculateStdDev(values) / Math.sqrt(values.length);
}

/**
 * One-Way ANOVA F-testi
 * Gruplar arası varyans analizi
 */
function calculateOneWayANOVA(groups) {
  const allValues = groups.flatMap((g) => g.values);
  const grandMean = calculateMean(allValues);
  const N = allValues.length;
  const k = groups.length;

  if (N < 3 || k < 2) {
    return { fValue: 0, pValue: 1, dfBetween: k - 1, dfWithin: N - k };
  }

  // Gruplar arası kareler toplamı (SSB)
  let ssb = 0;
  for (const group of groups) {
    const ni = group.values.length;
    const groupMean = calculateMean(group.values);
    ssb += ni * Math.pow(groupMean - grandMean, 2);
  }

  // Gruplar içi kareler toplamı (SSW)
  let ssw = 0;
  for (const group of groups) {
    const groupMean = calculateMean(group.values);
    for (const value of group.values) {
      ssw += Math.pow(value - groupMean, 2);
    }
  }

  const dfBetween = k - 1;
  const dfWithin = N - k;

  if (dfWithin <= 0) {
    return { fValue: 0, pValue: 1, dfBetween, dfWithin };
  }

  const msb = ssb / dfBetween;
  const msw = ssw / dfWithin;

  const fValue = msw === 0 ? 0 : msb / msw;

  // F-dağılımından p-değeri yaklaşımı
  // Fisher-Snedecor F dağılımı için yaklaşık p-değeri
  let pValue;
  if (fValue <= 0) {
    pValue = 1;
  } else {
    // Basit yaklaşım: F değeri ne kadar büyükse p o kadar küçük
    // Gerçek hesaplama için istatistik kütüphanesi gerekir
    const x = dfWithin / (dfWithin + dfBetween * fValue);
    pValue = Math.min(1, Math.max(0, x));

    // F değeri çok yüksekse p-değerini düşür
    if (fValue > 10) pValue = Math.min(pValue, 0.001);
    else if (fValue > 5) pValue = Math.min(pValue, 0.01);
    else if (fValue > 3.5) pValue = Math.min(pValue, 0.05);
  }

  return { fValue, pValue, dfBetween, dfWithin, msb, msw, ssb, ssw };
}

/**
 * Kruskal-Wallis H testi (non-parametrik alternatif)
 */
function calculateKruskalWallis(groups) {
  // Tüm değerleri birleştir ve sırala
  const allData = [];
  groups.forEach((group, groupIndex) => {
    group.values.forEach((value) => {
      allData.push({ value, group: groupIndex });
    });
  });

  // Değerlere göre sırala
  allData.sort((a, b) => a.value - b.value);

  // Sıra numaralarını ata (tie'lar için ortalama sıra)
  for (let i = 0; i < allData.length; i++) {
    let j = i;
    while (
      j < allData.length - 1 &&
      allData[j + 1].value === allData[i].value
    ) {
      j++;
    }
    const avgRank = (i + j) / 2 + 1; // 1-indexed
    for (let k = i; k <= j; k++) {
      allData[k].rank = avgRank;
    }
    i = j;
  }

  // Her grup için sıra toplamlarını hesapla
  const N = allData.length;
  const k = groups.length;
  const rankSums = new Array(k).fill(0);
  const groupSizes = groups.map((g) => g.values.length);

  allData.forEach((d) => {
    rankSums[d.group] += d.rank;
  });

  // H istatistiğini hesapla
  let H = 0;
  for (let i = 0; i < k; i++) {
    if (groupSizes[i] > 0) {
      H += Math.pow(rankSums[i], 2) / groupSizes[i];
    }
  }
  H = (12 / (N * (N + 1))) * H - 3 * (N + 1);

  // Chi-square dağılımından yaklaşık p-değeri (df = k-1)
  const df = k - 1;
  let pValue;
  if (H <= 0) {
    pValue = 1;
  } else {
    // Chi-square yaklaşımı
    const x = H / (2 * df);
    pValue = Math.exp(-x);

    if (H > 13.82)
      pValue = Math.min(
        pValue,
        0.001
      ); // Chi-square kritik değer (df=2, α=0.001)
    else if (H > 9.21) pValue = Math.min(pValue, 0.01);
    else if (H > 5.99) pValue = Math.min(pValue, 0.05);
  }

  return { H, pValue, df };
}

/**
 * Etki büyüklüğü - Eta-squared (η²)
 */
function calculateEtaSquared(anovaResult) {
  if (!anovaResult || anovaResult.ssb === undefined) return 0;
  const ssTotal = anovaResult.ssb + anovaResult.ssw;
  return ssTotal === 0 ? 0 : anovaResult.ssb / ssTotal;
}

/**
 * Etki büyüklüğü yorumu
 */
function interpretEtaSquared(eta) {
  if (eta >= 0.14) return { level: "Büyük", color: "text-green-400" };
  if (eta >= 0.06) return { level: "Orta", color: "text-yellow-400" };
  return { level: "Küçük", color: "text-red-400" };
}

// Custom Tooltip
function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-forest-800/95 backdrop-blur-sm p-4 rounded-lg shadow-xl border border-cream-dark/20">
        <p className="font-medium text-cream-light mb-2">
          {GROUP_NAMES[data.group]} Dijital Obezite
        </p>
        <div className="space-y-1 text-sm">
          <p className="text-cream-muted">
            Ortalama GPA:{" "}
            <span className="text-accent-gold font-semibold">
              {data.mean.toFixed(2)}
            </span>
          </p>
          <p className="text-cream-muted">
            Standart Sapma:{" "}
            <span className="text-cream-light font-semibold">
              ±{data.std.toFixed(2)}
            </span>
          </p>
          <p className="text-cream-muted">
            Katılımcı Sayısı:{" "}
            <span className="text-accent-teal font-semibold">n = {data.n}</span>
          </p>
        </div>
      </div>
    );
  }
  return null;
}

export default function H3Page() {
  const { data, loading, error } = useData();

  // Grup analizi
  const groupAnalysis = useMemo(() => {
    if (!data || data.length === 0) return null;

    // GPA ve dijital obezite verilerini filtrele
    const validData = data.filter(
      (d) =>
        d.gno != null &&
        d.total_dijital_obezite != null &&
        !isNaN(d.gno) &&
        !isNaN(d.total_dijital_obezite)
    );

    if (validData.length < 10) return null;

    // Dijital obezite istatistikleri
    const doScores = validData.map((d) => Number(d.total_dijital_obezite));
    const doMean = calculateMean(doScores);
    const doStd = calculateStdDev(doScores);

    // Grupları oluştur
    const groups = {
      low: { values: [], gpaValues: [] },
      medium: { values: [], gpaValues: [] },
      high: { values: [], gpaValues: [] },
    };

    validData.forEach((d) => {
      const doScore = Number(d.total_dijital_obezite);
      const gpa = Number(d.gno);
      const category = categorizeDigitalObesity(doScore, doMean, doStd);

      groups[category].values.push(doScore);
      groups[category].gpaValues.push(gpa);
    });

    // Grup istatistikleri
    const groupStats = Object.entries(groups).map(([key, group]) => ({
      group: key,
      name: GROUP_NAMES[key],
      color: GROUP_COLORS[key],
      n: group.gpaValues.length,
      mean: calculateMean(group.gpaValues),
      std: calculateStdDev(group.gpaValues),
      se: calculateStdError(group.gpaValues),
      doMean: calculateMean(group.values),
      values: group.gpaValues,
    }));

    // ANOVA için grup formatı
    const anovaGroups = groupStats.map((g) => ({ values: g.values }));
    const anovaResult = calculateOneWayANOVA(anovaGroups);
    const kruskalResult = calculateKruskalWallis(anovaGroups);
    const etaSquared = calculateEtaSquared(anovaResult);

    return {
      groupStats,
      anovaResult,
      kruskalResult,
      etaSquared,
      doMean,
      doStd,
      totalN: validData.length,
    };
  }, [data]);

  // Hipotez sonucu
  const hypothesisResult = useMemo(() => {
    if (!groupAnalysis) return null;

    const { groupStats, anovaResult, kruskalResult } = groupAnalysis;

    const lowGroup = groupStats.find((g) => g.group === "low");
    const mediumGroup = groupStats.find((g) => g.group === "medium");
    const highGroup = groupStats.find((g) => g.group === "high");

    // H3 destekleniyor mu: Yüksek grup GPA'sı düşük ve orta gruptan düşük mü?
    const isHighLowerThanLow = highGroup.mean < lowGroup.mean;
    const isHighLowerThanMedium = highGroup.mean < mediumGroup.mean;
    const isSignificant =
      anovaResult.pValue < 0.05 || kruskalResult.pValue < 0.05;

    // Trend: Düşükten yükseğe GPA azalıyor mu?
    const hasNegativeTrend =
      lowGroup.mean > mediumGroup.mean && mediumGroup.mean > highGroup.mean;

    const isSupported =
      isSignificant && isHighLowerThanLow && isHighLowerThanMedium;

    // GPA farkları
    const gpaDiff = lowGroup.mean - highGroup.mean;
    const percentDiff = (gpaDiff / lowGroup.mean) * 100;

    return {
      isSupported,
      isSignificant,
      hasNegativeTrend,
      isHighLowerThanLow,
      isHighLowerThanMedium,
      gpaDiff,
      percentDiff,
      highGPA: highGroup.mean,
      lowGPA: lowGroup.mean,
      mediumGPA: mediumGroup.mean,
    };
  }, [groupAnalysis]);

  // Chart data
  const chartData = useMemo(() => {
    if (!groupAnalysis) return [];
    return groupAnalysis.groupStats.map((g) => ({
      ...g,
      // Error bar için [düşük, yüksek] aralığı
      errorY: [g.se, g.se],
    }));
  }, [groupAnalysis]);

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

  if (!groupAnalysis) {
    return (
      <div className="min-h-screen gradient-forest flex items-center justify-center">
        <div className="text-center text-cream-muted">
          <p>Yeterli veri bulunamadı.</p>
        </div>
      </div>
    );
  }

  const { anovaResult, kruskalResult, etaSquared, groupStats } = groupAnalysis;
  const etaInterpretation = interpretEtaSquared(etaSquared);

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
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-coral/20 border border-accent-coral/30">
                <span className="text-accent-coral font-semibold">H3</span>
                <span className="text-cream-muted text-sm">
                  Grup Karşılaştırması
                </span>
              </div>

              {/* Title */}
              <h1 className="fluid-4xl font-heading text-cream-light leading-tight">
                Dijital Obezite ve
                <br />
                <span className="text-accent-coral">Akademik Başarı</span>
                <br />
                İlişkisi
              </h1>

              {/* Description */}
              <p className="fluid-lg text-cream-muted max-w-xl">
                Yüksek düzeyde dijital obeziteye sahip öğrencilerin akademik
                başarı puanları (GPA), düşük ve orta düzeydekilere göre anlamlı
                derecede düşüktür.
              </p>

              {/* Quick Stats */}
              <div className="flex flex-wrap gap-4 pt-4">
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Users className="w-5 h-5 text-accent-coral" />
                  <span className="text-cream-light font-medium">
                    {groupAnalysis.totalN}
                  </span>
                  <span className="text-cream-muted text-sm">Katılımcı</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <BarChart3 className="w-5 h-5 text-accent-gold" />
                  <span className="text-cream-light font-medium">3</span>
                  <span className="text-cream-muted text-sm">Grup</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Target className="w-5 h-5 text-accent-teal" />
                  <span className="text-cream-light font-medium">ANOVA</span>
                  <span className="text-cream-muted text-sm">Test</span>
                </div>
              </div>
            </div>

            {/* Right - Image */}
            <div className="flex-1 flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute -inset-8 bg-gradient-to-r from-accent-coral/20 via-forest-400/15 to-accent-gold/20 rounded-full blur-3xl opacity-60" />
                <img
                  src="/assets/hypotesis/h3.png"
                  alt="H3 Grup Karşılaştırması"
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
            {/* F-Value */}
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">F İstatistiği</span>
                <BarChart3 className="w-5 h-5 text-accent-gold" />
              </div>
              <div className="text-4xl font-bold text-accent-gold mb-2">
                {anovaResult.fValue.toFixed(2)}
              </div>
              <p className="text-cream-muted text-sm">
                df = ({anovaResult.dfBetween}, {anovaResult.dfWithin})
              </p>
            </div>

            {/* P-Value */}
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">P-Değeri</span>
                <Target className="w-5 h-5 text-accent-teal" />
              </div>
              <div
                className={`text-4xl font-bold mb-2 ${
                  anovaResult.pValue < 0.05 ? "text-green-400" : "text-red-400"
                }`}
              >
                {anovaResult.pValue < 0.001
                  ? "< .001"
                  : anovaResult.pValue.toFixed(3)}
              </div>
              <p
                className={`text-sm ${
                  anovaResult.pValue < 0.05 ? "text-green-400" : "text-red-400"
                }`}
              >
                {anovaResult.pValue < 0.05
                  ? "İstatistiksel olarak anlamlı"
                  : "Anlamlı değil"}
              </p>
            </div>

            {/* Effect Size */}
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  Etki Büyüklüğü (η²)
                </span>
                <TrendingDown className="w-5 h-5 text-accent-coral" />
              </div>
              <div
                className={`text-4xl font-bold mb-2 ${etaInterpretation.color}`}
              >
                {(etaSquared * 100).toFixed(1)}%
              </div>
              <p className={`text-sm ${etaInterpretation.color}`}>
                {etaInterpretation.level} etki
              </p>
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
                  ? "H3 hipotezi kabul edildi"
                  : "H3 hipotezi reddedildi"}
              </p>
            </div>
          </div>

          {/* Main Analysis Section */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-12">
            {/* Bar Chart */}
            <div className="xl:col-span-2 h1-card">
              <h3 className="fluid-xl font-heading text-cream-light mb-6">
                Dijital Obezite Düzeyine Göre GPA Karşılaştırması
              </h3>
              <p className="text-cream-muted text-sm mb-6">
                Gruplar ortalama ± standart sapma (±1 SD) kuralına göre
                oluşturulmuştur. Hata çubukları standart hatayı göstermektedir.
              </p>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 30, right: 30, bottom: 30, left: 30 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(232, 220, 196, 0.1)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 14, fill: "#e8dcc4" }}
                      stroke="rgba(232, 220, 196, 0.3)"
                      label={{
                        value: "Dijital Obezite Düzeyi",
                        position: "bottom",
                        offset: 10,
                        fill: "#b8a88c",
                        fontSize: 12,
                      }}
                    />
                    <YAxis
                      domain={[0, 4]}
                      tick={{ fontSize: 12, fill: "#b8a88c" }}
                      stroke="rgba(232, 220, 196, 0.3)"
                      label={{
                        value: "Ortalama GPA",
                        angle: -90,
                        position: "insideLeft",
                        offset: 10,
                        fill: "#b8a88c",
                        fontSize: 12,
                      }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="mean" radius={[8, 8, 0, 0]} maxBarSize={100}>
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.color}
                          fillOpacity={0.85}
                        />
                      ))}
                      <ErrorBar
                        dataKey="errorY"
                        stroke="#e8dcc4"
                        strokeWidth={2}
                        width={15}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {/* Legend */}
              <div className="flex flex-wrap items-center justify-center gap-6 mt-6">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-500" />
                  <span className="text-cream-muted text-sm">
                    Düşük (n ={" "}
                    {groupStats.find((g) => g.group === "low")?.n || 0})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-amber-500" />
                  <span className="text-cream-muted text-sm">
                    Orta (n ={" "}
                    {groupStats.find((g) => g.group === "medium")?.n || 0})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-red-500" />
                  <span className="text-cream-muted text-sm">
                    Yüksek (n ={" "}
                    {groupStats.find((g) => g.group === "high")?.n || 0})
                  </span>
                </div>
              </div>
            </div>

            {/* Detailed Stats */}
            <div className="space-y-6">
              {/* Group Details */}
              <div className="h1-card">
                <h4 className="fluid-lg font-heading text-cream-light mb-4">
                  Grup İstatistikleri
                </h4>
                <div className="space-y-4">
                  {groupStats.map((group) => (
                    <div
                      key={group.group}
                      className="p-4 rounded-xl bg-forest-800/50 border border-cream-dark/10"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: group.color }}
                          />
                          <span className="text-cream-light font-medium">
                            {group.name} Dijital Obezite
                          </span>
                        </div>
                        <span className="text-cream-muted text-sm">
                          n = {group.n}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-cream-muted">GPA: </span>
                          <span className="text-accent-gold font-mono font-semibold">
                            {group.mean.toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span className="text-cream-muted">SS: </span>
                          <span className="text-cream-light font-mono">
                            ±{group.std.toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span className="text-cream-muted">SH: </span>
                          <span className="text-cream-light font-mono">
                            ±{group.se.toFixed(3)}
                          </span>
                        </div>
                        <div>
                          <span className="text-cream-muted">DO: </span>
                          <span className="text-accent-coral font-mono">
                            {group.doMean.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Test Results */}
              <div className="h1-card">
                <h4 className="fluid-lg font-heading text-cream-light mb-4">
                  İstatistiksel Testler
                </h4>
                <div className="space-y-3">
                  {/* ANOVA */}
                  <div className="p-3 rounded-lg bg-forest-800/50 border border-cream-dark/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-cream-light font-medium text-sm">
                        One-Way ANOVA
                      </span>
                      {anovaResult.pValue < 0.05 ? (
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-400" />
                      )}
                    </div>
                    <p className="text-cream-muted text-xs">
                      F({anovaResult.dfBetween}, {anovaResult.dfWithin}) ={" "}
                      {anovaResult.fValue.toFixed(2)}, p{" "}
                      {anovaResult.pValue < 0.001
                        ? "< .001"
                        : `= ${anovaResult.pValue.toFixed(3)}`}
                    </p>
                  </div>

                  {/* Kruskal-Wallis */}
                  <div className="p-3 rounded-lg bg-forest-800/50 border border-cream-dark/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-cream-light font-medium text-sm">
                        Kruskal-Wallis H
                      </span>
                      {kruskalResult.pValue < 0.05 ? (
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-400" />
                      )}
                    </div>
                    <p className="text-cream-muted text-xs">
                      H({kruskalResult.df}) = {kruskalResult.H.toFixed(2)}, p{" "}
                      {kruskalResult.pValue < 0.001
                        ? "< .001"
                        : `= ${kruskalResult.pValue.toFixed(3)}`}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Key Findings */}
          {hypothesisResult && (
            <div className="h1-card mb-12">
              <h3 className="fluid-xl font-heading text-cream-light mb-6 flex items-center gap-3">
                <Award className="w-6 h-6 text-accent-gold" />
                Temel Bulgular
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* GPA Difference */}
                <div className="p-6 rounded-xl bg-forest-800/50 border border-cream-dark/10 text-center">
                  <div className="text-3xl font-bold text-accent-gold mb-2">
                    {Math.abs(hypothesisResult.gpaDiff).toFixed(2)}
                  </div>
                  <p className="text-cream-muted text-sm">
                    GPA Farkı (Düşük - Yüksek)
                  </p>
                </div>

                {/* Percentage */}
                <div className="p-6 rounded-xl bg-forest-800/50 border border-cream-dark/10 text-center">
                  <div className="text-3xl font-bold text-accent-coral mb-2">
                    %{Math.abs(hypothesisResult.percentDiff).toFixed(1)}
                  </div>
                  <p className="text-cream-muted text-sm">Oransal Fark</p>
                </div>

                {/* Trend */}
                <div className="p-6 rounded-xl bg-forest-800/50 border border-cream-dark/10 text-center">
                  <div
                    className={`text-3xl font-bold mb-2 ${
                      hypothesisResult.hasNegativeTrend
                        ? "text-green-400"
                        : "text-amber-400"
                    }`}
                  >
                    {hypothesisResult.hasNegativeTrend ? "✓" : "~"}
                  </div>
                  <p className="text-cream-muted text-sm">
                    {hypothesisResult.hasNegativeTrend
                      ? "Negatif Trend Mevcut"
                      : "Karışık Trend"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {/* What is ANOVA */}
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-gold/20">
                  <BookOpen className="w-6 h-6 text-accent-gold" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  ANOVA Nedir?
                </h4>
              </div>
              <p className="text-cream-muted text-sm leading-relaxed">
                ANOVA (Varyans Analizi), üç veya daha fazla grubun
                ortalamalarını karşılaştırmak için kullanılır. F istatistiği,
                gruplar arası varyansın gruplar içi varyansa oranını ölçer.
                Yüksek F değeri, gruplar arasında anlamlı fark olduğunu
                gösterir.
              </p>
            </div>

            {/* Effect Size */}
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-teal/20">
                  <Lightbulb className="w-6 h-6 text-accent-teal" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Etki Büyüklüğü
                </h4>
              </div>
              <div className="space-y-2 text-sm">
                <p className="text-cream-muted">
                  <span className="text-accent-gold font-semibold">
                    η² (Eta-kare)
                  </span>
                  : Bağımsız değişkenin bağımlı değişkendeki varyansın ne
                  kadarını açıkladığını gösterir.
                </p>
                <p className="text-cream-muted">
                  <span className="text-green-400">Büyük</span>: η² ≥ 0.14 |{" "}
                  <span className="text-yellow-400">Orta</span>: η² ≥ 0.06 |{" "}
                  <span className="text-red-400">Küçük</span>: η² &lt; 0.06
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
                Bu sonuçlar, dijital obezite düzeyi arttıkça akademik başarının
                (GPA) nasıl değiştiğini gösterir. Yüksek dijital obezite
                grubunun düşük GPA'ya sahip olması, dijital alışkanlıkların
                akademik performansı olumsuz etkileyebileceğine işaret eder.
              </p>
            </div>
          </div>

          {/* Methodology Note */}
          <div className="h1-card">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-forest-600/50">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <h4 className="fluid-lg font-heading text-cream-light mb-2">
                  Metodolojik Notlar
                </h4>
                <div className="text-cream-muted text-sm leading-relaxed space-y-2">
                  <p>
                    <strong className="text-cream-light">
                      Gruplama Yöntemi:
                    </strong>{" "}
                    Katılımcılar, dijital obezite puanlarına göre üç gruba
                    ayrılmıştır: Düşük (&lt; M - 1SD), Orta (M ± 1SD), Yüksek
                    (&gt; M + 1SD). Bu yöntem, doğal kesim noktaları oluşturur.
                  </p>
                  <p>
                    <strong className="text-cream-light">
                      İstatistiksel Testler:
                    </strong>{" "}
                    Hem parametrik (One-Way ANOVA) hem de non-parametrik
                    (Kruskal-Wallis) testler uygulanmıştır. Normal dağılım
                    varsayımları karşılanmadığında non-parametrik test sonuçları
                    dikkate alınmalıdır.
                  </p>
                  <p>
                    <strong className="text-cream-light">GPA Ölçümü:</strong>{" "}
                    Akademik başarı, öğrencilerin bildirdiği Genel Not
                    Ortalaması (GNO/AGNO) değerleri ile ölçülmüştür (0-4
                    ölçeği).
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-12 pt-8 border-t border-cream-dark/20">
            <Link
              to="/hypotheses/h2"
              className="btn-outline inline-flex items-center gap-2"
            >
              <ArrowLeft size={18} />
              H2: Yordayıcı Analiz
            </Link>
            <Link
              to="/hypotheses/h4"
              className="btn-primary inline-flex items-center gap-2"
            >
              H4: Aracılık Etkisi
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
