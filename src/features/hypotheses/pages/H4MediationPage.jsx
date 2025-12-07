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
  Moon,
  ArrowRightCircle,
  AlertTriangle,
  Percent,
  TrendingUp,
} from "lucide-react";
import Navbar from "../../../components/layout/Navbar";
import { useData } from "../../../hooks/useData";

const FALLBACK = {
  n: 242,
  a: 0.149,
  aSe: 0.063,
  aP: 0.018,
  b: 0.153,
  bSe: 0.055,
  bP: 0.006,
  cPrime: 0.465,
  cPrimeP: 0.001,
  cTotal: 0.488,
  cTotalP: 0.001,
  indirect: 0.023,
  indirectSe: 0.013,
  indirectZ: 1.8,
  indirectP: 0.072,
  ciLow: -0.002,
  ciHigh: 0.048,
  percentMediated: 4.7,
  rSquared: 0.261,
};

// Quick safe mean helper
const safeMean = (arr) =>
  Array.isArray(arr) && arr.length
    ? arr.reduce((a, b) => a + b, 0) / arr.length
    : null;

function H4MediationPage() {
  const { data, loading, error } = useData();

  // Clean incoming data if available; otherwise stay with report values
  const prepared = useMemo(() => {
    const survey = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
      ? data.data
      : [];

    const rows = survey.filter(
      (d) =>
        d?.total_dijital_obezite != null &&
        d?.psqi_genel_kalite != null &&
        d?.total_akademik_erteleme != null &&
        !Number.isNaN(Number(d.total_dijital_obezite)) &&
        !Number.isNaN(Number(d.psqi_genel_kalite)) &&
        !Number.isNaN(Number(d.total_akademik_erteleme))
    );

    if (rows.length < 20) {
      return {
        n: FALLBACK.n,
        ...FALLBACK,
        scatterData: [],
      };
    }

    // Only use means for a tiny descriptive glimpse; analytical stats stay on report values
    const xVals = rows.map((d) => Number(d.total_dijital_obezite));
    const mVals = rows.map((d) => Number(d.psqi_genel_kalite));
    const yVals = rows.map((d) => Number(d.total_akademik_erteleme));

    return {
      n: rows.length,
      ...FALLBACK,
      xMean: safeMean(xVals),
      mMean: safeMean(mVals),
      yMean: safeMean(yVals),
      scatterData: rows.map((d) => ({
        x: Number(d.total_dijital_obezite),
        m: Number(d.psqi_genel_kalite),
        y: Number(d.total_akademik_erteleme),
      })),
    };
  }, [data]);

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

  const {
    n,
    a,
    aP,
    b,
    bP,
    cPrime,
    cPrimeP,
    cTotal,
    cTotalP,
    indirect,
    indirectSe,
    indirectZ,
    indirectP,
    ciLow,
    ciHigh,
    percentMediated,
    rSquared,
  } = prepared;

  const hypothesisSupported = false; // Report says not supported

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
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/20 border border-purple-500/30">
                <span className="text-purple-400 font-semibold">H4</span>
                <span className="text-cream-muted text-sm">
                  Aracılık Etkisi
                </span>
              </div>

              <h1 className="fluid-4xl font-heading text-cream-light leading-tight">
                Uyku Kalitesinin
                <br />
                <span className="text-purple-400">Aracı Rolü</span>
              </h1>

              <p className="fluid-lg text-cream-muted max-w-xl">
                Uyku kalitesi, dijital obezite ile akademik erteleme arasındaki
                ilişkide kısmi aracı rolünü test etmek için SEM (ML) ile
                incelendi.
              </p>

              <div className="flex flex-wrap gap-4 pt-4">
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Users className="w-5 h-5 text-purple-400" />
                  <span className="text-cream-light font-medium">{n}</span>
                  <span className="text-cream-muted text-sm">Katılımcı</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Moon className="w-5 h-5 text-accent-gold" />
                  <span className="text-cream-light font-medium">PSQI</span>
                  <span className="text-cream-muted text-sm">Uyku Ölçeği</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <ArrowRightCircle className="w-5 h-5 text-accent-teal" />
                  <span className="text-cream-light font-medium">
                    Mediation
                  </span>
                  <span className="text-cream-muted text-sm">SEM (ML)</span>
                </div>
              </div>
            </div>

            <div className="flex-1 flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute -inset-8 bg-gradient-to-r from-purple-500/20 via-forest-400/15 to-accent-gold/20 rounded-full blur-3xl opacity-60" />
                <img
                  src="/assets/hypotesis/h4.png"
                  alt="H4 Aracılık Etkisi"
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
          {/* Mediation Model Snapshot */}
          <div className="h1-card mb-12">
            <h3 className="fluid-xl font-heading text-cream-light mb-6 text-center">
              Aracılık Modeli
            </h3>
            <p className="text-cream-muted text-sm mb-8 text-center">
              Dijital Obezite (X) → Uyku Kalitesi (M) → Akademik Erteleme (Y)
            </p>

            <div className="relative max-w-4xl mx-auto py-8">
              <div className="flex justify-center mb-10">
                <div className="p-6 rounded-2xl bg-purple-500/20 border-2 border-purple-500/50 text-center min-w-[180px]">
                  <Moon className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                  <h4 className="text-cream-light font-semibold">
                    Uyku Kalitesi
                  </h4>
                  <p className="text-purple-400 text-sm">(M) Aracı Değişken</p>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="p-6 rounded-2xl bg-accent-gold/20 border-2 border-accent-gold/50 text-center min-w-[180px]">
                  <BarChart3 className="w-8 h-8 text-accent-gold mx-auto mb-2" />
                  <h4 className="text-cream-light font-semibold">
                    Dijital Obezite
                  </h4>
                  <p className="text-accent-gold text-sm">(X) Bağımsız</p>
                </div>

                <div className="p-6 rounded-2xl bg-accent-teal/20 border-2 border-accent-teal/50 text-center min-w-[180px]">
                  <Target className="w-8 h-8 text-accent-teal mx-auto mb-2" />
                  <h4 className="text-cream-light font-semibold">
                    Akademik Erteleme
                  </h4>
                  <p className="text-accent-teal text-sm">(Y) Bağımlı</p>
                </div>
              </div>

              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[35%] left-[18%] -translate-y-1/2">
                  <div
                    className={`px-3 py-1 rounded-full text-sm font-mono bg-green-500/30 text-green-400`}
                  >
                    a = {a.toFixed(3)} (p = {aP.toFixed(3)})
                  </div>
                </div>
                <div className="absolute top-[35%] right-[18%] -translate-y-1/2">
                  <div
                    className={`px-3 py-1 rounded-full text-sm font-mono bg-green-500/30 text-green-400`}
                  >
                    b = {b.toFixed(3)} (p = {bP.toFixed(3)})
                  </div>
                </div>
                <div className="absolute bottom-[15%] left-1/2 -translate-x-1/2">
                  <div
                    className={`px-3 py-1 rounded-full text-sm font-mono bg-green-500/30 text-green-400`}
                  >
                    c = {cTotal.toFixed(3)} (p &lt; .001)
                  </div>
                </div>
                <div className="absolute bottom-[2%] left-1/2 -translate-x-1/2">
                  <div
                    className={`px-3 py-1 rounded-full text-sm font-mono bg-amber-500/30 text-amber-300`}
                  >
                    c' = {cPrime.toFixed(3)} (p &lt; .001)
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              <div className="p-4 rounded-xl bg-forest-800/50 border border-cream-dark/10 text-center">
                <p className="text-cream-muted text-sm mb-1">Toplam Etki (c)</p>
                <p className="text-2xl font-bold text-accent-gold">
                  {cTotal.toFixed(3)}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-forest-800/50 border border-cream-dark/10 text-center">
                <p className="text-cream-muted text-sm mb-1">
                  Dolaylı Etki (a×b)
                </p>
                <p className="text-2xl font-bold text-purple-400">
                  {indirect.toFixed(3)}
                </p>
                <p className="text-xs text-cream-muted mt-1">
                  z = {indirectZ.toFixed(3)}, p = {indirectP.toFixed(3)}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-forest-800/50 border border-cream-dark/10 text-center">
                <p className="text-cream-muted text-sm mb-1">
                  Doğrudan Etki (c')
                </p>
                <p className="text-2xl font-bold text-accent-teal">
                  {cPrime.toFixed(3)}
                </p>
              </div>
            </div>
          </div>

          {/* Results Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">Aracılık Oranı</span>
                <Percent className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-4xl font-bold text-purple-400 mb-2">
                %{percentMediated.toFixed(1)}
              </div>
              <p className="text-cream-muted text-sm">Dolaylı etki oranı</p>
            </div>

            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">Dolaylı Etki</span>
                <TrendingUp className="w-5 h-5 text-accent-gold" />
              </div>
              <div className="text-3xl font-bold text-cream-light mb-1">
                {indirect.toFixed(3)}
              </div>
              <p className="text-sm text-cream-muted">
                SE = {indirectSe.toFixed(3)} | p = {indirectP.toFixed(3)}
              </p>
              <p className="text-xs text-cream-muted">
                95% CI [{ciLow.toFixed(3)}, {ciHigh.toFixed(3)}]
              </p>
            </div>

            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">Model R²</span>
                <Info className="w-5 h-5 text-accent-teal" />
              </div>
              <div className="text-4xl font-bold text-accent-teal mb-2">
                {(rSquared * 100).toFixed(1)}%
              </div>
              <p className="text-cream-muted text-sm">Açıklanan varyans</p>
            </div>

            <div
              className={`h1-stat-card ${
                hypothesisSupported
                  ? "ring-2 ring-green-500/50"
                  : "ring-2 ring-red-500/50"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">Hipotez Sonucu</span>
                {hypothesisSupported ? (
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400" />
                )}
              </div>
              <div
                className={`text-2xl font-bold mb-2 ${
                  hypothesisSupported ? "text-green-400" : "text-red-400"
                }`}
              >
                {hypothesisSupported ? "DESTEKLENİYOR" : "DESTEKLENMİYOR"}
              </div>
              <p className="text-cream-muted text-sm">
                {hypothesisSupported
                  ? "Dolaylı etki anlamlı"
                  : "Dolaylı etki trend düzeyinde (p=.072)"}
              </p>
            </div>
          </div>

          {/* Baron & Kenny Steps */}
          <div className="h1-card mb-12">
            <h3 className="fluid-xl font-heading text-cream-light mb-6">
              Baron & Kenny (1986) Adımları
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div
                className={`p-5 rounded-xl border ${"bg-green-500/10 border-green-500/30"}`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle2 className="w-6 h-6 text-green-400" />
                  <h4 className="text-cream-light font-semibold">
                    Adım 1: c yolu (X → Y)
                  </h4>
                </div>
                <p className="text-cream-muted text-sm mb-2">
                  Dijital obezite akademik ertelemeyi anlamlı şekilde yorduyor.
                </p>
                <div className="text-sm font-mono">
                  <span className="text-cream-muted">β = </span>
                  <span className="text-accent-gold">{cTotal.toFixed(3)}</span>
                  <span className="text-cream-muted ml-2">p &lt; .001</span>
                </div>
              </div>

              <div
                className={`p-5 rounded-xl border ${"bg-green-500/10 border-green-500/30"}`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle2 className="w-6 h-6 text-green-400" />
                  <h4 className="text-cream-light font-semibold">
                    Adım 2: a yolu (X → M)
                  </h4>
                </div>
                <p className="text-cream-muted text-sm mb-2">
                  Dijital obezite uyku kalitesini bozuyor.
                </p>
                <div className="text-sm font-mono">
                  <span className="text-cream-muted">β = </span>
                  <span className="text-purple-400">{a.toFixed(3)}</span>
                  <span className="text-cream-muted ml-2">
                    p = {aP.toFixed(3)}
                  </span>
                </div>
              </div>

              <div
                className={`p-5 rounded-xl border ${"bg-green-500/10 border-green-500/30"}`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle2 className="w-6 h-6 text-green-400" />
                  <h4 className="text-cream-light font-semibold">
                    Adım 3: b yolu (M → Y | X)
                  </h4>
                </div>
                <p className="text-cream-muted text-sm mb-2">
                  Uyku kalitesi düştükçe erteleme artıyor.
                </p>
                <div className="text-sm font-mono">
                  <span className="text-cream-muted">β = </span>
                  <span className="text-accent-teal">{b.toFixed(3)}</span>
                  <span className="text-cream-muted ml-2">
                    p = {bP.toFixed(3)}
                  </span>
                </div>
              </div>

              <div
                className={`p-5 rounded-xl border ${"bg-amber-500/10 border-amber-500/30"}`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <AlertTriangle className="w-6 h-6 text-amber-400" />
                  <h4 className="text-cream-light font-semibold">
                    Adım 4: c' &lt; c (Azalma)
                  </h4>
                </div>
                <p className="text-cream-muted text-sm mb-2">
                  M eklendiğinde X→Y etkisi azalıyor ancak güçlü kalıyor.
                </p>
                <div className="text-sm font-mono">
                  <span className="text-cream-muted">c' = </span>
                  <span className="text-accent-coral">{cPrime.toFixed(3)}</span>
                  <span className="text-cream-muted ml-2">(p &lt; .001)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-purple-500/20">
                  <BookOpen className="w-6 h-6 text-purple-400" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Aracılık Nedir?
                </h4>
              </div>
              <p className="text-cream-muted text-sm leading-relaxed">
                Aracılık, bağımsız değişkenin (X) bağımlı değişkeni (Y) hangi
                mekanizma ile etkilediğini açıklar. Aracı değişken (M) bu etkiyi
                kısmen veya tamamen taşır.
              </p>
            </div>

            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-gold/20">
                  <Lightbulb className="w-6 h-6 text-accent-gold" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Kısmi vs Tam Aracılık
                </h4>
              </div>
              <div className="space-y-2 text-sm">
                <p className="text-cream-muted">
                  <span className="text-green-400 font-semibold">
                    Tam Aracılık:
                  </span>{" "}
                  M eklendiğinde X→Y anlamsız olur.
                </p>
                <p className="text-cream-muted">
                  <span className="text-amber-400 font-semibold">
                    Kısmi Aracılık:
                  </span>{" "}
                  M eklendiğinde X→Y küçülür ama anlamlıdır.
                </p>
              </div>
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
                Dijital obezite ertelemeyi büyük ölçüde doğrudan tetikliyor;
                uyku kalitesi üzerinden dolaylı yol eğilim düzeyinde kalıyor
                (p=.072). Örneklem artsa anlamlı hale gelebilir.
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
                      SEM (JASP 0.16, ML):
                    </strong>{" "}
                    p &lt; .05 eşiği; uyku ölçeği ters puanlı, yüksek puan =
                    kötü uyku.
                  </p>
                  <p>
                    <strong className="text-cream-light">Dolaylı Etki:</strong>{" "}
                    a×b = 0.023, p = .072; trend düzeyi, daha büyük örneklemde
                    anlamlılaşabilir.
                  </p>
                  <p>
                    <strong className="text-cream-light">
                      Model Açıklaması:
                    </strong>{" "}
                    R² = 0.261 — erteleme varyansının %26.1'i modelle
                    açıklanıyor.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-12 pt-8 border-t border-cream-dark/20">
            <Link
              to="/hypotheses/h3"
              className="btn-outline inline-flex items-center gap-2"
            >
              <ArrowLeft size={18} />
              H3: Grup Karşılaştırması
            </Link>
            <Link
              to="/hypotheses/h5"
              className="btn-primary inline-flex items-center gap-2"
            >
              H5: Eşik Değer Analizi
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export { H4MediationPage };
export default H4MediationPage;
