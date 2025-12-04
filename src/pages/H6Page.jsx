import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  CheckCircle2,
  XCircle,
  Info,
  BookOpen,
  Lightbulb,
  AlertTriangle,
  TrendingUp,
  Zap,
  Shield,
  Heart,
  Brain,
  Smartphone,
  Bell,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import { useData } from "../hooks/useData";

/**
 * H6 Hipotez Sayfası - Moderasyon Analizi (FoMO Effect)
 *
 * Hipotez: "FoMO (Gelişmeleri Kaçırma Korkusu), dijital obezite ile akademik
 * erteleme arasındaki ilişkiyi düzenleyici (moderatör) etki göstermektedir.
 * Yüksek FoMO'lu bireylerde bu ilişki daha güçlüdür."
 *
 * Split View: Düşük FoMO vs Yüksek FoMO karşılaştırması
 */

// ============================================================================
// MATH ENGINE
// ============================================================================

function calculateMean(values) {
  if (!values || values.length === 0) return 0;
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

function calculatePearsonCorrelation(xValues, yValues) {
  const n = xValues.length;
  if (n < 3) return { r: 0, n, isSignificant: false };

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

  const tValue = (r * Math.sqrt(n - 2)) / Math.sqrt(1 - r * r);
  const isSignificant = Math.abs(tValue) > 1.96;

  return { r, n, isSignificant, tValue };
}

function correlationToPercent(r) {
  return Math.abs(r) * 100;
}

// ============================================================================
// Strength Gauge Component
// ============================================================================

function StrengthGauge({ value, color, label, sublabel }) {
  const percentage = Math.min(value, 100);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <div>
          <span className="text-cream-light font-medium">{label}</span>
          {sublabel && (
            <span className="text-cream-muted text-sm ml-2">({sublabel})</span>
          )}
        </div>
        <span className={`font-mono text-xl font-bold ${color}`}>
          %{value.toFixed(0)}
        </span>
      </div>
      <div className="h-6 bg-forest-700/50 rounded-full overflow-hidden shadow-inner">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out relative ${
            color.includes("teal")
              ? "bg-gradient-to-r from-teal-600 to-teal-400"
              : "bg-gradient-to-r from-red-600 via-orange-500 to-amber-400"
          }`}
          style={{ width: `${percentage}%` }}
        >
          <div className="absolute inset-0 bg-white/20 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function H6Page() {
  const { data, loading, error } = useData();

  // Moderation analizi
  const moderationAnalysis = useMemo(() => {
    if (!data || data.length === 0) return null;

    const validData = data.filter(
      (d) =>
        d.fomo_group != null &&
        d.total_dijital_obezite != null &&
        d.total_akademik_erteleme != null &&
        !isNaN(d.total_dijital_obezite) &&
        !isNaN(d.total_akademik_erteleme)
    );

    if (validData.length < 20) return null;

    const lowFomoData = validData.filter(
      (d) => d.fomo_group === "Düşük FoMO (Rahat)"
    );
    const highFomoData = validData.filter(
      (d) => d.fomo_group === "Yüksek FoMO (Kaygılı)"
    );

    if (lowFomoData.length < 5 || highFomoData.length < 5) return null;

    // Düşük FoMO grubu
    const lowFomoX = lowFomoData.map((d) => Number(d.total_dijital_obezite));
    const lowFomoY = lowFomoData.map((d) => Number(d.total_akademik_erteleme));
    const lowFomoCorr = calculatePearsonCorrelation(lowFomoX, lowFomoY);
    const lowFomoAvg = calculateMean(
      lowFomoData.map((d) => Number(d.fomo_score || 0))
    );

    // Yüksek FoMO grubu
    const highFomoX = highFomoData.map((d) => Number(d.total_dijital_obezite));
    const highFomoY = highFomoData.map((d) =>
      Number(d.total_akademik_erteleme)
    );
    const highFomoCorr = calculatePearsonCorrelation(highFomoX, highFomoY);
    const highFomoAvg = calculateMean(
      highFomoData.map((d) => Number(d.fomo_score || 0))
    );

    return {
      lowFomo: {
        n: lowFomoData.length,
        r: lowFomoCorr.r,
        isSignificant: lowFomoCorr.isSignificant,
        avgFomo: lowFomoAvg,
        percent: correlationToPercent(lowFomoCorr.r),
      },
      highFomo: {
        n: highFomoData.length,
        r: highFomoCorr.r,
        isSignificant: highFomoCorr.isSignificant,
        avgFomo: highFomoAvg,
        percent: correlationToPercent(highFomoCorr.r),
      },
      totalN: validData.length,
    };
  }, [data]);

  // Hipotez sonucu
  const hypothesisResult = useMemo(() => {
    if (!moderationAnalysis) return null;

    const { lowFomo, highFomo } = moderationAnalysis;
    const diff = highFomo.r - lowFomo.r;

    const isSupported = highFomo.r > lowFomo.r && diff > 0.1;

    return {
      isSupported,
      diff,
      message: isSupported
        ? `⚠️ Hipotez Destekleniyor: FoMO, dijital alışkanlıkların zararlarını artırıyor. Kaygılı bireylerde (r=${highFomo.r.toFixed(
            2
          )}) telefon kullanımı ertelemeyi, rahat kullanıcılara (r=${lowFomo.r.toFixed(
            2
          )}) göre çok daha sert tetikliyor.`
        : `İki grup arasında belirgin bir moderasyon etkisi gözlenmedi. Düşük FoMO (r=${lowFomo.r.toFixed(
            2
          )}) ve Yüksek FoMO (r=${highFomo.r.toFixed(
            2
          )}) gruplarındaki ilişki benzer düzeydedir.`,
    };
  }, [moderationAnalysis]);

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

  if (!moderationAnalysis) {
    return (
      <div className="min-h-screen gradient-forest flex items-center justify-center">
        <div className="text-center text-cream-muted">
          <p>Yeterli veri bulunamadı.</p>
        </div>
      </div>
    );
  }

  const { lowFomo, highFomo, totalN } = moderationAnalysis;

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
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/20 border border-orange-500/30">
                <span className="text-orange-400 font-semibold">H6</span>
                <span className="text-cream-muted text-sm">
                  Moderasyon Analizi
                </span>
              </div>

              {/* Title */}
              <h1 className="fluid-4xl font-heading text-cream-light leading-tight">
                FoMO'nun
                <br />
                <span className="text-orange-400">Düzenleyici Etkisi</span>
              </h1>

              {/* Description */}
              <p className="fluid-lg text-cream-muted max-w-xl">
                Gelişmeleri Kaçırma Korkusu (FoMO), dijital obezite ile akademik
                erteleme arasındaki ilişkiyi düzenleyici etki göstermektedir.
                Yüksek FoMO'lu bireylerde bu ilişki daha güçlüdür.
              </p>

              {/* Quick Stats */}
              <div className="flex flex-wrap gap-4 pt-4">
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Users className="w-5 h-5 text-orange-400" />
                  <span className="text-cream-light font-medium">{totalN}</span>
                  <span className="text-cream-muted text-sm">Katılımcı</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Shield className="w-5 h-5 text-teal-400" />
                  <span className="text-cream-light font-medium">
                    {lowFomo.n}
                  </span>
                  <span className="text-cream-muted text-sm">Düşük FoMO</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Zap className="w-5 h-5 text-orange-400" />
                  <span className="text-cream-light font-medium">
                    {highFomo.n}
                  </span>
                  <span className="text-cream-muted text-sm">Yüksek FoMO</span>
                </div>
              </div>
            </div>

            {/* Right - Image */}
            <div className="flex-1 flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute -inset-8 bg-gradient-to-r from-orange-500/20 via-red-500/15 to-amber-500/20 rounded-full blur-3xl opacity-60" />
                <img
                  src="/assets/hypotesis/h6.png"
                  alt="H6 FoMO Moderasyon"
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
          {/* AI Insight Card */}
          <div
            className={`h1-card mb-12 ${
              hypothesisResult?.isSupported
                ? "ring-2 ring-orange-500/50"
                : "ring-2 ring-blue-500/50"
            }`}
          >
            <div className="flex items-start gap-4">
              <div
                className={`p-4 rounded-xl ${
                  hypothesisResult?.isSupported
                    ? "bg-orange-500/20"
                    : "bg-blue-500/20"
                }`}
              >
                <Brain
                  className={`w-8 h-8 ${
                    hypothesisResult?.isSupported
                      ? "text-orange-400"
                      : "text-blue-400"
                  }`}
                />
              </div>
              <div className="flex-1">
                <h3 className="fluid-xl font-heading text-cream-light mb-3">
                  AI Analiz Sonucu
                </h3>
                <p className="text-cream-muted leading-relaxed">
                  {hypothesisResult?.message}
                </p>
                {hypothesisResult?.isSupported && (
                  <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/20 border border-orange-500/30">
                    <TrendingUp className="w-4 h-4 text-orange-400" />
                    <span className="text-orange-400 font-semibold">
                      Korelasyon farkı: +
                      {((hypothesisResult.diff || 0) * 100).toFixed(0)}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Results Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {/* Low FoMO r */}
            <div className="h1-stat-card border-l-4 border-teal-500">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  Düşük FoMO Korelasyonu
                </span>
                <Shield className="w-5 h-5 text-teal-400" />
              </div>
              <div className="text-2xl font-bold text-teal-400 mb-2 font-mono">
                r = {lowFomo.r.toFixed(3)}
              </div>
              <p className="text-cream-muted text-sm">n = {lowFomo.n}</p>
            </div>

            {/* High FoMO r */}
            <div className="h1-stat-card border-l-4 border-orange-500">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  Yüksek FoMO Korelasyonu
                </span>
                <Zap className="w-5 h-5 text-orange-400" />
              </div>
              <div className="text-2xl font-bold text-orange-400 mb-2 font-mono">
                r = {highFomo.r.toFixed(3)}
              </div>
              <p className="text-cream-muted text-sm">n = {highFomo.n}</p>
            </div>

            {/* Difference */}
            <div className="h1-stat-card border-l-4 border-accent-gold">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  Korelasyon Farkı
                </span>
                <TrendingUp className="w-5 h-5 text-accent-gold" />
              </div>
              <div className="text-2xl font-bold text-accent-gold mb-2">
                {highFomo.r > lowFomo.r ? "+" : ""}
                {((highFomo.r - lowFomo.r) * 100).toFixed(0)}%
              </div>
              <p className="text-cream-muted text-sm">Moderasyon etkisi</p>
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
              <p className="text-cream-muted text-sm">FoMO moderasyon testi</p>
            </div>
          </div>

          {/* Split View - Two Groups Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Left Side - Low FoMO */}
            <div className="h1-card border-2 border-teal-500/30 bg-gradient-to-br from-forest-800 to-teal-900/20">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-4 rounded-2xl bg-teal-500/20">
                  <Shield className="w-12 h-12 text-teal-400" />
                </div>
                <div>
                  <h3 className="fluid-xl font-heading text-teal-400">
                    Düşük Kaygı
                  </h3>
                  <p className="text-cream-muted">Rahat Kullanıcılar</p>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-forest-700/30 text-center">
                  <p className="text-cream-muted text-sm mb-1">Katılımcı</p>
                  <p className="text-2xl font-bold text-teal-400">
                    {lowFomo.n}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-forest-700/30 text-center">
                  <p className="text-cream-muted text-sm mb-1">Ort. FoMO</p>
                  <p className="text-2xl font-bold text-teal-400 font-mono">
                    {lowFomo.avgFomo.toFixed(1)}
                  </p>
                </div>
              </div>

              {/* Gauge */}
              <div className="mb-6">
                <StrengthGauge
                  value={lowFomo.percent}
                  color="text-teal-400"
                  label="Etki Gücü"
                  sublabel={`r = ${lowFomo.r.toFixed(2)}`}
                />
              </div>

              {/* Description */}
              <div className="p-4 rounded-xl bg-teal-500/10 border border-teal-500/30">
                <p className="text-cream-muted text-sm leading-relaxed">
                  <span className="text-teal-400 font-semibold">✓ </span>
                  Bu gruptaki bireyler dijital cihazlardan uzak kaldıklarında
                  kaygı yaşamıyor. Telefon kullanımı ile erteleme arasındaki bağ
                  nispeten <span className="text-teal-400">zayıf</span>.
                </p>
              </div>
            </div>

            {/* Right Side - High FoMO */}
            <div className="h1-card border-2 border-orange-500/30 bg-gradient-to-br from-forest-800 to-red-900/20">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-4 rounded-2xl bg-orange-500/20">
                  <Zap className="w-12 h-12 text-orange-400" />
                </div>
                <div>
                  <h3 className="fluid-xl font-heading text-orange-400">
                    Yüksek Kaygı
                  </h3>
                  <p className="text-cream-muted">FoMO Etkisi Altında</p>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-forest-700/30 text-center">
                  <p className="text-cream-muted text-sm mb-1">Katılımcı</p>
                  <p className="text-2xl font-bold text-orange-400">
                    {highFomo.n}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-forest-700/30 text-center">
                  <p className="text-cream-muted text-sm mb-1">Ort. FoMO</p>
                  <p className="text-2xl font-bold text-orange-400 font-mono">
                    {highFomo.avgFomo.toFixed(1)}
                  </p>
                </div>
              </div>

              {/* Gauge */}
              <div className="mb-6">
                <StrengthGauge
                  value={highFomo.percent}
                  color="text-orange-400"
                  label="Etki Gücü"
                  sublabel={`r = ${highFomo.r.toFixed(2)}`}
                />
              </div>

              {/* Description */}
              <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/30">
                <p className="text-cream-muted text-sm leading-relaxed">
                  <span className="text-orange-400 font-semibold">⚠ </span>
                  Bu gruptaki bireyler sürekli "bir şeyleri kaçırma" korkusu
                  yaşıyor. Telefon kullanımı ile erteleme arasındaki bağ{" "}
                  <span className="text-orange-400">çok daha güçlü</span>.
                </p>
              </div>
            </div>
          </div>

          {/* FoMO Items Info */}
          <div className="h1-card mb-12">
            <h3 className="fluid-xl font-heading text-cream-light mb-6">
              FoMO Proxy Skoru Bileşenleri
            </h3>
            <p className="text-cream-muted mb-6">
              FoMO skoru, aşağıdaki dijital obezite ölçeği maddelerinin
              ortalamasından hesaplanmıştır:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-forest-700/30 border border-cream-dark/10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-orange-500/20">
                    <Users className="w-5 h-5 text-orange-400" />
                  </div>
                  <span className="text-cream-light font-semibold">do_11</span>
                </div>
                <p className="text-cream-muted text-sm">
                  "Başka insanların sosyal medyada neler yaptığını merak
                  ederim."
                </p>
              </div>
              <div className="p-4 rounded-xl bg-forest-700/30 border border-cream-dark/10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-orange-500/20">
                    <Smartphone className="w-5 h-5 text-orange-400" />
                  </div>
                  <span className="text-cream-light font-semibold">do_15</span>
                </div>
                <p className="text-cream-muted text-sm">
                  "Günlük aktiviteleri yerine getirmek için dijital medya
                  kullanımını ertelerim."
                </p>
              </div>
              <div className="p-4 rounded-xl bg-forest-700/30 border border-cream-dark/10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-orange-500/20">
                    <Bell className="w-5 h-5 text-orange-400" />
                  </div>
                  <span className="text-cream-light font-semibold">do_17</span>
                </div>
                <p className="text-cream-muted text-sm">
                  "Dijital medyada vakit geçirmek için daha az uyuyabilirim."
                </p>
              </div>
            </div>
            <div className="mt-4 p-3 rounded-lg bg-forest-600/30 text-center">
              <span className="text-cream-muted">Gruplama Kriteri: </span>
              <span className="text-orange-400 font-semibold">
                Skor {">"} 3.5 = Yüksek FoMO
              </span>
              <span className="text-cream-muted"> | </span>
              <span className="text-teal-400 font-semibold">
                Skor ≤ 3.5 = Düşük FoMO
              </span>
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {/* What is FoMO */}
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-orange-500/20">
                  <Heart className="w-6 h-6 text-orange-400" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  FoMO Nedir?
                </h4>
              </div>
              <p className="text-cream-muted text-sm leading-relaxed">
                FoMO (Fear of Missing Out), başkalarının kendisinden daha tatmin
                edici deneyimler yaşadığına dair yaygın bir korku ve endişe
                duygusudur. Dijital çağda sosyal medya bu kaygıyı besler.
              </p>
            </div>

            {/* Moderation Effect */}
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-gold/20">
                  <Lightbulb className="w-6 h-6 text-accent-gold" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Moderasyon Etkisi
                </h4>
              </div>
              <p className="text-cream-muted text-sm leading-relaxed">
                Moderatör değişken, iki değişken arasındaki ilişkinin gücünü
                veya yönünü değiştirir. FoMO yüksek olduğunda, dijital
                obezite-erteleme ilişkisi güçleniyor.
              </p>
            </div>

            {/* Practical Meaning */}
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-teal/20">
                  <Info className="w-6 h-6 text-accent-teal" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Pratik Anlam
                </h4>
              </div>
              <p className="text-cream-muted text-sm leading-relaxed">
                FoMO kaygısı yaşayan öğrencilere yönelik müdahale programları
                geliştirilmeli. Dijital detoks uygulamalarında bu risk grubuna
                özel destek sağlanmalıdır.
              </p>
            </div>
          </div>

          {/* Methodology Note */}
          <div className="h1-card">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-forest-600/50">
                <BookOpen className="w-6 h-6 text-accent-gold" />
              </div>
              <div>
                <h4 className="fluid-lg font-heading text-cream-light mb-2">
                  Metodolojik Notlar
                </h4>
                <div className="text-cream-muted text-sm leading-relaxed space-y-2">
                  <p>
                    <strong className="text-cream-light">
                      FoMO Proxy Skoru:
                    </strong>{" "}
                    Ayrı bir FoMO ölçeği kullanılmadığı için, dijital obezite
                    ölçeğinden kaygı ve sürekli kontrol davranışını ölçen 3
                    madde seçilmiştir.
                  </p>
                  <p>
                    <strong className="text-cream-light">
                      Moderasyon Testi:
                    </strong>{" "}
                    Her iki grup için ayrı ayrı Pearson korelasyonu hesaplanmış
                    ve karşılaştırılmıştır. Fark {">"} 0.10 anlamlı kabul
                    edilmiştir.
                  </p>
                  <p>
                    <strong className="text-cream-light">Yorum:</strong> Yüksek
                    FoMO grubunda korelasyon daha güçlüyse, FoMO dijital
                    obezite-erteleme ilişkisini şiddetlendirmektedir.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-12 pt-8 border-t border-cream-dark/20">
            <Link
              to="/hypotheses/h5"
              className="btn-outline inline-flex items-center gap-2"
            >
              <ArrowLeft size={18} />
              H5: Eşik Etkisi
            </Link>
            <Link
              to="/hypotheses"
              className="btn-primary inline-flex items-center gap-2"
            >
              Tüm Hipotezler
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
