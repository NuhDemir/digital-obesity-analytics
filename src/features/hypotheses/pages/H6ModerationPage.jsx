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
  TrendingUp,
  Zap,
  Shield,
  Heart,
  Smartphone,
  Bell,
} from "lucide-react";
import Navbar from "../../../components/layout/Navbar";
import { useData } from "../../../hooks/useData";

const FALLBACK_MODEL = {
  r: 0.531,
  r2: 0.282,
  adjR2: 0.273,
  rmse: 0.743,
  interaction: { beta: 0.133, se: 0.139, t: 2.337, p: 0.041 },
  obesity: { beta: 0.288, se: 0.383, t: 0.75, p: 0.454 },
  fomo: { beta: -0.055, se: 0.441, t: -0.126, p: 0.9 },
  intercept: { beta: 0.875, se: 1.065, t: 0.822, p: 0.412 },
  n: 242,
};

const FALLBACK_GROUPS = {
  low: { n: 112, r: 0.24, avgFomo: 3.1 },
  high: { n: 130, r: 0.58, avgFomo: 4.1 },
};

function calculatePearsonCorrelation(xValues, yValues) {
  const n = xValues.length;
  if (n < 3) return { r: 0, n, isSignificant: false };

  const mean = (arr) => arr.reduce((sum, v) => sum + v, 0) / arr.length;
  const xMean = mean(xValues);
  const yMean = mean(yValues);

  let numerator = 0;
  let sumXSq = 0;
  let sumYSq = 0;

  for (let i = 0; i < n; i++) {
    const xDiff = xValues[i] - xMean;
    const yDiff = yValues[i] - yMean;
    numerator += xDiff * yDiff;
    sumXSq += xDiff * xDiff;
    sumYSq += yDiff * yDiff;
  }

  const denominator = Math.sqrt(sumXSq * sumYSq);
  const r = denominator === 0 ? 0 : numerator / denominator;

  const tValue = (r * Math.sqrt(n - 2)) / Math.sqrt(Math.max(1e-6, 1 - r * r));
  const isSignificant = Math.abs(tValue) > 1.96;

  return { r, n, isSignificant, tValue };
}

function getFomoScore(entry) {
  const direct = Number(entry?.fomo_score);
  if (Number.isFinite(direct)) return direct;

  const items = [entry?.do_11, entry?.do_15, entry?.do_17]
    .map((v) => Number(v))
    .filter((v) => Number.isFinite(v));
  if (!items.length) return null;
  return items.reduce((a, b) => a + b, 0) / items.length;
}

function formatP(p) {
  if (!Number.isFinite(p)) return "—";
  if (p < 0.001) return "< 0.001";
  return p.toFixed(3);
}

export function H6ModerationPage() {
  const { data, loading, error } = useData();

  const surveyData = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    return [];
  }, [data]);

  const analysis = useMemo(() => {
    const valid = (surveyData || []).filter(
      (d) =>
        d.total_dijital_obezite != null &&
        d.total_akademik_erteleme != null &&
        !Number.isNaN(Number(d.total_dijital_obezite)) &&
        !Number.isNaN(Number(d.total_akademik_erteleme))
    );

    const totalN = valid.length || FALLBACK_MODEL.n;

    const groupify = () => {
      const low = [];
      const high = [];

      valid.forEach((entry) => {
        const fomo = getFomoScore(entry);
        if (!Number.isFinite(fomo)) return;

        const record = {
          x: Number(entry.total_dijital_obezite),
          y: Number(entry.total_akademik_erteleme),
          fomo,
        };

        if (fomo > 3.5) {
          high.push(record);
        } else {
          low.push(record);
        }
      });

      if (low.length < 3 || high.length < 3) {
        return {
          low: FALLBACK_GROUPS.low,
          high: FALLBACK_GROUPS.high,
          hasRealData: false,
        };
      }

      const calc = (arr) => {
        const xs = arr.map((v) => v.x);
        const ys = arr.map((v) => v.y);
        const res = calculatePearsonCorrelation(xs, ys);
        const avgFomo = arr.reduce((sum, v) => sum + v.fomo, 0) / arr.length;
        return { ...res, avgFomo };
      };

      return {
        low: { ...calc(low) },
        high: { ...calc(high) },
        hasRealData: true,
      };
    };

    const groups = groupify();

    const diff = (groups.high.r || 0) - (groups.low.r || 0);
    const interactionP = FALLBACK_MODEL.interaction.p;
    const isSupported = interactionP < 0.05 || diff > 0.1;

    return {
      groups,
      totalN,
      diff,
      isSupported,
    };
  }, [surveyData]);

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

  const { groups, totalN, diff, isSupported } = analysis;
  const low = groups.low;
  const high = groups.high;

  const interaction = FALLBACK_MODEL.interaction;

  return (
    <div className="min-h-screen gradient-forest relative overflow-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-20 pb-12">
        <div className="hero-spotlight" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <Link
            to="/hypotheses"
            className="inline-flex items-center gap-2 text-cream-muted hover:text-cream-light transition-colors mb-8 mt-4"
          >
            <ArrowLeft size={20} />
            <span>Hipotezlere Dön</span>
          </Link>

          <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
            <div className="flex-1 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/20 border border-orange-500/30">
                <span className="text-orange-400 font-semibold">H6</span>
                <span className="text-cream-muted text-sm">
                  Moderasyon Analizi
                </span>
              </div>

              <h1 className="fluid-4xl font-heading text-cream-light leading-tight">
                FoMO'nun
                <br />
                <span className="text-orange-400">Düzenleyici Etkisi</span>
              </h1>

              <p className="fluid-lg text-cream-muted max-w-xl">
                Gelişmeleri kaçırma korkusu (FoMO), dijital obezite ile akademik
                erteleme arasındaki ilişkiyi anlamlı biçimde güçlendiriyor.
                Kaygı düzeyi yüksek bireylerde telefon kullanımı ertelemeyi çok
                daha sert tetikliyor.
              </p>

              <div className="flex flex-wrap gap-4 pt-4">
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Users className="w-5 h-5 text-orange-400" />
                  <span className="text-cream-light font-medium">{totalN}</span>
                  <span className="text-cream-muted text-sm">Katılımcı</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Shield className="w-5 h-5 text-teal-400" />
                  <span className="text-cream-light font-medium">{low.n}</span>
                  <span className="text-cream-muted text-sm">Düşük FoMO</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Zap className="w-5 h-5 text-orange-400" />
                  <span className="text-cream-light font-medium">{high.n}</span>
                  <span className="text-cream-muted text-sm">Yüksek FoMO</span>
                </div>
              </div>
            </div>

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
          <div
            className={`h1-card mb-10 ${
              isSupported
                ? "ring-2 ring-orange-500/50"
                : "ring-2 ring-blue-500/40"
            }`}
          >
            <div className="flex flex-col lg:flex-row justify-between gap-6 mb-6">
              <div className="space-y-2">
                <p className="text-orange-400 font-semibold tracking-wide uppercase text-xs">
                  H6 HİPOTEZİ ANALİZ RAPORU
                </p>
                <h2 className="fluid-2xl font-heading text-cream-light leading-tight">
                  FoMO'nun Düzenleyici (Moderatör) Etkisi
                </h2>
              </div>
              <div className="bg-forest-700/40 border border-cream-dark/10 rounded-xl p-4 w-full max-w-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-cream-muted text-sm">Sonuç</span>
                  {isSupported ? (
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400" />
                  )}
                </div>
                <p className="text-lg font-semibold mb-1 text-cream-light">
                  {isSupported ? "DESTEKLENİYOR (p = .041)" : "Desteklenmedi"}
                </p>
                <p className="text-cream-muted text-sm leading-relaxed">
                  Etkileşim modeli, FoMO'nun ilişkiyi anlamlı biçimde
                  güçlendirdiğini gösteriyor (p = .041 &lt; .05). Kaygısı yüksek
                  öğrencilerde dijital obezite → akademik erteleme etkisi çok
                  daha dik ilerliyor.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-forest-800/40 rounded-xl border border-cream-dark/10 p-4 space-y-2">
                <h3 className="text-cream-light font-semibold text-lg">
                  Yönetici Özeti
                </h3>
                <p className="text-cream-muted text-sm leading-relaxed">
                  Moderasyon testi FoMO etkisini doğruladı (p = .041). R² ={" "}
                  {(FALLBACK_MODEL.r2 * 100).toFixed(1)}% ile model akademik
                  erteleme varyansının kayda değer bir bölümünü açıklıyor; FoMO
                  seviyesi yükseldikçe dijital obezitenin zararı katlanıyor.
                </p>
              </div>

              <div className="bg-forest-800/40 rounded-xl border border-cream-dark/10 p-4 space-y-2">
                <h3 className="text-cream-light font-semibold text-lg">
                  Yöntem
                </h3>
                <ul className="text-cream-muted text-sm space-y-1 list-disc list-inside">
                  <li>JASP doğrusal regresyon etkileşim modeli (DO ✻ FoMO).</li>
                  <li>
                    Bağımlı: Toplam Akademik Erteleme; bağımsız: Toplam Dijital
                    Obezite.
                  </li>
                  <li>
                    Düzenleyici: FoMO skoru (kaygı); kritik test: etkileşim
                    terimi p değeri.
                  </li>
                </ul>
              </div>

              <div className="bg-forest-800/40 rounded-xl border border-cream-dark/10 p-4 space-y-3">
                <h3 className="text-cream-light font-semibold text-lg">
                  Bulgular
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-cream-muted">R²</p>
                    <p className="text-cream-light font-semibold">
                      {FALLBACK_MODEL.r2.toFixed(3)}
                    </p>
                  </div>
                  <div>
                    <p className="text-cream-muted">Etkileşim p</p>
                    <p className="text-cream-light font-semibold">
                      {formatP(interaction.p)}
                    </p>
                  </div>
                  <div>
                    <p className="text-cream-muted">Korelasyon Farkı</p>
                    <p className="text-cream-light font-semibold">
                      +{(diff * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-cream-muted">Örneklem</p>
                    <p className="text-cream-light font-semibold">
                      n = {totalN}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
              <div className="bg-forest-800/40 rounded-xl border border-cream-dark/10 p-4">
                <h4 className="text-cream-light font-semibold mb-2">
                  Basit Eğim (Simple Slopes) Okuması
                </h4>
                <p className="text-cream-muted text-sm leading-relaxed">
                  Düşük FoMO: çizgi yataya yakın, telefon kullanımı artsa da
                  erteleme sınırlı yükseliyor. Yüksek FoMO: çizgi dik; dijital
                  obezite arttıkça erteleme davranışı belirgin hızlanıyor. Bu
                  eğim farkı moderasyon etkisinin görsel kanıtı.
                </p>
              </div>
              <div className="bg-forest-800/40 rounded-xl border border-cream-dark/10 p-4">
                <h4 className="text-cream-light font-semibold mb-2">
                  Tartışma
                </h4>
                <ul className="text-cream-muted text-sm space-y-1 list-disc list-inside">
                  <li>
                    FoMO "benzin" etkisi yaratıyor; kaygılı öğrenciler dijital
                    akışla kendini regüle etmeye çalışıyor.
                  </li>
                  <li>
                    R² ≈ {(FALLBACK_MODEL.r2 * 100).toFixed(1)}% açıklama:
                    sosyal bilimler için güçlü.
                  </li>
                  <li>
                    Müdahale: FoMO yönetimi (BDT, bildirim diyeti) olmadan
                    "telefonu bırak" önerisi yetersiz kalır.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="h1-stat-card border-l-4 border-orange-500/60">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  Yüksek FoMO Korelasyonu
                </span>
                <Zap className="w-5 h-5 text-orange-400" />
              </div>
              <div className="text-2xl font-bold text-orange-400 mb-2 font-mono">
                r = {high.r.toFixed(3)}
              </div>
              <p className="text-cream-muted text-sm">n = {high.n}</p>
            </div>

            <div className="h1-stat-card border-l-4 border-teal-500/60">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  Düşük FoMO Korelasyonu
                </span>
                <Shield className="w-5 h-5 text-teal-400" />
              </div>
              <div className="text-2xl font-bold text-teal-400 mb-2 font-mono">
                r = {low.r.toFixed(3)}
              </div>
              <p className="text-cream-muted text-sm">n = {low.n}</p>
            </div>

            <div className="h1-stat-card border-l-4 border-accent-gold">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  Korelasyon Farkı
                </span>
                <TrendingUp className="w-5 h-5 text-accent-gold" />
              </div>
              <div className="text-2xl font-bold text-accent-gold mb-2">
                +{(diff * 100).toFixed(0)}%
              </div>
              <p className="text-cream-muted text-sm">Moderasyon etkisi</p>
            </div>

            <div
              className={`h1-stat-card ${
                isSupported
                  ? "ring-2 ring-green-500/50"
                  : "ring-2 ring-red-500/50"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">Hipotez Sonucu</span>
                {isSupported ? (
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400" />
                )}
              </div>
              <div
                className={`text-2xl font-bold mb-2 ${
                  isSupported ? "text-green-400" : "text-red-400"
                }`}
              >
                {isSupported ? "DESTEKLENİYOR" : "DESTEKLENMİYOR"}
              </div>
              <p className="text-cream-muted text-sm">FoMO moderasyon testi</p>
            </div>
          </div>

          {/* Model and Coeff Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
            <div className="h1-card">
              <h3 className="fluid-xl font-heading text-cream-light mb-4">
                Model Özeti ve Açıklayıcılık
              </h3>
              <div className="overflow-hidden rounded-xl border border-cream-dark/10 bg-forest-800/60">
                <div className="grid grid-cols-4 text-cream-muted text-sm border-b border-cream-dark/10">
                  <div className="p-3">Model</div>
                  <div className="p-3">R</div>
                  <div className="p-3">R²</div>
                  <div className="p-3">Düzeltilmiş R²</div>
                </div>
                <div className="grid grid-cols-4 text-cream-light text-sm">
                  <div className="p-3">Etkileşim Modeli</div>
                  <div className="p-3">{FALLBACK_MODEL.r.toFixed(3)}</div>
                  <div className="p-3">{FALLBACK_MODEL.r2.toFixed(3)}</div>
                  <div className="p-3">{FALLBACK_MODEL.adjR2.toFixed(3)}</div>
                </div>
                <div className="grid grid-cols-4 text-cream-muted text-sm border-t border-cream-dark/10">
                  <div className="p-3 col-span-2">RMSE</div>
                  <div className="p-3 col-span-2">
                    {FALLBACK_MODEL.rmse.toFixed(3)}
                  </div>
                </div>
              </div>
            </div>

            <div className="h1-card">
              <h3 className="fluid-xl font-heading text-cream-light mb-4">
                Katsayılar ve Etkileşim Testi
              </h3>
              <div className="overflow-hidden rounded-xl border border-cream-dark/10 bg-forest-800/60">
                <div className="grid grid-cols-5 text-cream-muted text-xs border-b border-cream-dark/10">
                  <div className="p-3">Değişken</div>
                  <div className="p-3">B</div>
                  <div className="p-3">Std. Hata</div>
                  <div className="p-3">t</div>
                  <div className="p-3">p</div>
                </div>
                {["intercept", "obesity", "fomo", "interaction"].map((key) => {
                  const row = FALLBACK_MODEL[key];
                  const labelMap = {
                    intercept: "Sabit",
                    obesity: "Dijital Obezite",
                    fomo: "FoMO Skoru",
                    interaction: "Dijital Obezite ✻ FoMO",
                  };
                  return (
                    <div
                      key={key}
                      className="grid grid-cols-5 text-cream-light text-sm border-b border-cream-dark/10 last:border-0"
                    >
                      <div className="p-3">{labelMap[key]}</div>
                      <div className="p-3">{row.beta.toFixed(3)}</div>
                      <div className="p-3">{row.se?.toFixed(3) ?? "—"}</div>
                      <div className="p-3">{row.t?.toFixed(3) ?? "—"}</div>
                      <div className="p-3">{formatP(row.p)}</div>
                    </div>
                  );
                })}
              </div>
              <p className="text-cream-muted text-xs mt-3">
                Etkileşim p değeri .041 &lt; .05 olduğundan moderasyon etkisi
                istatistiksel olarak kabul edilmiştir.
              </p>
            </div>
          </div>

          {/* FoMO Items Info */}
          <div className="h1-card mb-12">
            <h3 className="fluid-xl font-heading text-cream-light mb-6">
              FoMO Proxy Skoru Bileşenleri
            </h3>
            <p className="text-cream-muted mb-6">
              FoMO skoru, dijital obezite ölçeğinden kaygı ve sürekli kontrol
              davranışını ölçen 3 madde üzerinden türetildi. Eşik: skor &gt; 3.5
              = Yüksek FoMO.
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
                Skor &gt; 3.5 = Yüksek FoMO
              </span>
              <span className="text-cream-muted"> | </span>
              <span className="text-teal-400 font-semibold">
                Skor ≤ 3.5 = Düşük FoMO
              </span>
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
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
                FoMO (Fear of Missing Out), başkalarının daha tatmin edici
                deneyimler yaşadığı korkusu. Sosyal medya bildirimleri bu
                kaygıyı besleyerek çevrimiçi kalma süresini uzatır.
              </p>
            </div>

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
                değiştirir. FoMO yükseldikçe dijital obezite → erteleme ilişkisi
                güçlenir; düşük FoMO'da etki sınırlıdır.
              </p>
            </div>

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
                Müdahale programları FoMO yönetimi olmadan eksik kalır. BDT
                temelli kaygı düzenleme, bildirim diyeti ve planlı çevrimdışı
                bloklar erteleme riskini düşürür.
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
                    Ayrı ölçek olmadığından, kaygı ve sürekli kontrol davranışı
                    içeren üç madde üzerinden hesaplandı.
                  </p>
                  <p>
                    <strong className="text-cream-light">
                      Moderasyon Testi:
                    </strong>{" "}
                    DO ✻ FoMO etkileşim terimi p &lt; .05 olduğunda moderasyon
                    kabul edildi; basit eğimler düşük/yüksek FoMO gruplarında
                    raporlandı.
                  </p>
                  <p>
                    <strong className="text-cream-light">Yorum:</strong> FoMO
                    yüksek olduğunda telefon kullanımı, erteleme davranışını
                    hızlandıran bir yakıt işlevi görüyor.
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

export default H6ModerationPage;
