import React from "react";
import {
  HypothesisLayout,
  HypothesisSection,
  HypothesisCard,
  HypothesisStatCard,
  StatsGrid,
  ResultCard,
  DataSection,
} from "../components";
import { LoadingSpinner } from "../../../components";
import { useH4Data } from "../hooks/useHypothesisData";
import {
  Users,
  ArrowRightCircle,
  Percent,
  Info,
  Lightbulb,
  AlertCircle,
} from "lucide-react";

/**
 * H4 Mediation Analysis Page - COMPLETE & CLEAN
 * Sleep quality as mediator between digital obesity and procrastination
 * Based on JASP SEM Analysis (N=242)
 */

export function H4MediationPage() {
  const { data, loading, error } = useH4Data();

  const { paths, effects, significance, modelFit, interpretation, n } =
    data || {};
  const { a, b, c, cPrime } = paths || {};
  const { indirect, direct, total, percentMediated } = effects || {};
  const { rSquared } = modelFit || {};

  // p-değerleri
  const pValues = {
    pathA: significance?.pathA?.pValue || 0.018,
    pathB: significance?.pathB?.pValue || 0.006,
    pathCPrime: significance?.pathCPrime?.pValue || 0.0,
    indirect: significance?.indirectEffect?.pValue || 0.072,
  };

  return (
    <HypothesisLayout
      hypothesisId="H4"
      title="Aracılık Analizi"
      subtitle="Uyku Kalitesinin Araç Değişken Rolü"
      breadcrumbs={[
        { label: "Ana Sayfa", to: "/" },
        { label: "Hipotezler", to: "/hipotezler" },
        { label: "H4", to: null },
      ]}
      isLoading={loading}
      error={error}
    >
      {/* Hero Section */}
      <div className="relative rounded-xl md:rounded-2xl overflow-hidden mb-8 md:mb-12 bg-gradient-to-br from-forest-900 via-forest-800 to-forest-900 border border-forest-600/30 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center p-8 md:p-12 lg:p-16">
          <div className="space-y-6 md:space-y-8 order-2 md:order-1 animate-fade-up">
            <p className="hero-subtitle text-xs sm:text-sm uppercase tracking-wider">
              Aracılık Analizi (SEM)
            </p>
            <h1 className="hero-title text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-cream-light leading-[1.1]">
              Uyku Kalitesinin <br className="hidden sm:block" />
              <span className="text-purple-400">Aracı Rolü</span>
            </h1>
            <p className="hero-description text-sm sm:text-base md:text-lg text-cream-muted leading-relaxed max-w-2xl">
              Uyku kalitesi, dijital obezite ile akademik erteleme arasındaki
              ilişkide potansiyel aracı değişken olarak incelenmiştir. JASP
              Yapısal Eşitlik Modellemesi (SEM) ile analiz edilmiştir.
            </p>
          </div>
          <div className="order-1 md:order-2">
            <div className="relative">
              <div className="absolute inset-0 bg-purple-500/10 rounded-lg blur-3xl"></div>
              <img
                src="/assets/hypotesis/h4.png"
                alt="H4 Mediasyon"
                className="relative w-full h-auto rounded-lg shadow-2xl transform hover:scale-105 transition-transform duration-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6 mb-8 md:mb-12">
        <div className="hypothesis-detail-card border-l-4 border-purple-500">
          <div className="flex items-start gap-3 mb-2">
            <ArrowRightCircle className="w-5 h-5 text-purple-400 flex-shrink-0" />
            <div className="flex-1">
              <p className="stat-label mb-2">Dolaylı Etki (a×b)</p>
              <p className="stat-number text-purple-400">
                {indirect?.toFixed(3) || "0.023"}
              </p>
              <p className="fluid-sm text-cream-muted mt-1">
                p = {pValues.indirect?.toFixed(3)}{" "}
                {pValues.indirect > 0.05 ? "(trend)" : ""}
              </p>
            </div>
          </div>
        </div>
        <div className="hypothesis-detail-card border-l-4 border-accent-gold">
          <div className="flex items-start gap-3 mb-2">
            <Percent className="w-5 h-5 text-accent-gold flex-shrink-0" />
            <div className="flex-1">
              <p className="stat-label mb-2">Aracılık Oranı</p>
              <p className="stat-number text-accent-gold">
                {percentMediated?.toFixed(1) || "4.7"}%
              </p>
              <p className="fluid-sm text-cream-muted mt-1">Toplam etkiden</p>
            </div>
          </div>
        </div>
        <div className="hypothesis-detail-card border-l-4 border-accent-teal">
          <div className="flex items-start gap-3 mb-2">
            <Info className="w-5 h-5 text-accent-teal flex-shrink-0" />
            <div className="flex-1">
              <p className="stat-label mb-2">Model R²</p>
              <p className="stat-number text-accent-teal">
                {((rSquared || 0.261) * 100).toFixed(1)}%
              </p>
              <p className="fluid-sm text-cream-muted mt-1">
                Açıklanan varyans
              </p>
            </div>
          </div>
        </div>
        <div className="hypothesis-detail-card border-l-4 border-forest-400">
          <div className="flex items-start gap-3 mb-2">
            <Users className="w-5 h-5 text-forest-300 flex-shrink-0" />
            <div className="flex-1">
              <p className="stat-label mb-2">Katılımcı</p>
              <p className="stat-number text-forest-300">{n || 242}</p>
              <p className="fluid-sm text-cream-muted mt-1">JASP SEM</p>
            </div>
          </div>
        </div>
      </div>

      {/* Path Diagram */}
      <div className="hypothesis-detail-card mb-8 md:mb-12">
        <h3 className="fluid-2xl font-bold text-cream-light mb-2">
          Aracılık Modeli
        </h3>
        <p className="fluid-base text-cream-muted mb-6">
          Dijital Obezite → Uyku Kalitesi → Akademik Erteleme
        </p>

        <div className="flex flex-col items-center space-y-6 md:space-y-8">
          {/* Path a: X -> M */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 w-full max-w-3xl">
            <div className="bg-accent-gold/20 rounded-lg p-4 sm:p-5 text-center">
              <p className="fluid-sm text-cream-dark">Dijital Obezite</p>
              <p className="fluid-3xl font-bold text-accent-gold mt-2">X</p>
            </div>

            <div className="flex items-center justify-center">
              <div className="text-center">
                <p className="fluid-xs text-cream-dark mb-1">Yol a (β)</p>
                <ArrowRightCircle className="text-purple-400 w-6 h-6 sm:w-8 sm:h-8 mx-auto" />
                <p className="fluid-base font-bold text-purple-400 mt-1">
                  {a?.toFixed(3) || "0.149"}
                </p>
                <p className="fluid-xs text-green-400 mt-1">p = .018 ✓</p>
              </div>
            </div>

            <div className="bg-purple-500/20 rounded-lg p-4 sm:p-5 text-center">
              <p className="fluid-sm text-cream-dark">Uyku Kalitesi</p>
              <p className="fluid-3xl font-bold text-purple-400 mt-2">M</p>
            </div>
          </div>

          {/* Path b: M -> Y */}
          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
            <div className="bg-purple-500/20 rounded-lg p-4 sm:p-5 text-center min-w-[140px]">
              <p className="fluid-sm text-cream-dark">Uyku Kalitesi</p>
              <p className="fluid-3xl font-bold text-purple-400 mt-2">M</p>
            </div>

            <div className="text-center">
              <p className="fluid-xs text-cream-dark mb-1">Yol b (β)</p>
              <ArrowRightCircle className="text-accent-teal w-6 h-6 sm:w-8 sm:h-8 mx-auto" />
              <p className="fluid-base font-bold text-accent-teal mt-1">
                {b?.toFixed(3) || "0.153"}
              </p>
              <p className="fluid-xs text-green-400 mt-1">p = .006 ✓</p>
            </div>

            <div className="bg-accent-teal/20 rounded-lg p-4 sm:p-5 text-center min-w-[140px]">
              <p className="fluid-sm text-cream-dark">Akademik Erteleme</p>
              <p className="fluid-3xl font-bold text-accent-teal mt-2">Y</p>
            </div>
          </div>

          {/* Direct & Total Effects */}
          <div className="border-t border-cream-dark/20 pt-4 md:pt-6 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
              <div>
                <p className="fluid-base text-cream-dark mb-2">
                  Doğrudan Etki (c'):{" "}
                  <span className="font-bold text-accent-gold">
                    {cPrime?.toFixed(3) || "0.465"}
                  </span>
                </p>
                <p className="fluid-xs text-green-400">
                  p &lt; .001 (güçlü etki)
                </p>
              </div>
              <div>
                <p className="fluid-base text-cream-dark mb-2">
                  Toplam Etki (c):{" "}
                  <span className="font-bold text-cream-light">
                    {c?.toFixed(3) || "0.488"}
                  </span>
                </p>
                <p className="fluid-xs text-green-400">
                  p &lt; .001 (güçlü etki)
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interpretation Summary */}
      {interpretation && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 md:gap-6 mb-8 md:mb-12">
          <div className="findings-card p-5 sm:p-6">
            <div className="flex items-start gap-3 mb-4">
              <Info className="w-6 h-6 text-accent-teal flex-shrink-0" />
              <h4 className="fluid-lg font-semibold text-cream-light">
                Yol Analizi Sonuçları
              </h4>
            </div>
            <p className="fluid-base text-cream-dark leading-relaxed mb-3">
              {interpretation.pathResults ||
                "Dijital obezite arttıkça uyku kalitesi düşmekte (β=0.149, p=.018) ve uyku kalitesi düştükçe erteleme artmaktadır (β=0.153, p=.006)."}
            </p>
            <div className="space-y-2 mt-4">
              <div className="flex justify-between items-center p-2 bg-forest-800/30 rounded">
                <span className="fluid-sm text-cream-muted">DO → Uyku</span>
                <span className="fluid-sm font-bold text-purple-400">
                  β = {a?.toFixed(3) || "0.149"}, p = .018
                </span>
              </div>
              <div className="flex justify-between items-center p-2 bg-forest-800/30 rounded">
                <span className="fluid-sm text-cream-muted">
                  Uyku → Erteleme
                </span>
                <span className="fluid-sm font-bold text-accent-teal">
                  β = {b?.toFixed(3) || "0.153"}, p = .006
                </span>
              </div>
            </div>
          </div>

          <div className="findings-card p-5 sm:p-6">
            <div className="flex items-start gap-3 mb-4">
              <Lightbulb className="w-6 h-6 text-accent-gold flex-shrink-0" />
              <h4 className="fluid-lg font-semibold text-cream-light">
                Aracılık Bulgusu
              </h4>
            </div>
            <p className="fluid-base text-cream-dark leading-relaxed">
              {interpretation.mediationResult ||
                "Dolaylı etki (a × b = 0.023) istatistiksel olarak anlamlılık sınırına ulaşamamıştır (p=.072 > .05)."}
            </p>
            <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <p className="fluid-sm text-yellow-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {interpretation.warning ||
                  "Dolaylı etki anlamlılık sınırına çok yakındır (p=.072). Bu bir başarısızlık değil, ilginç bir 'sınırda kalma' durumudur."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Discussion */}
      {interpretation?.discussion && (
        <div className="findings-card p-5 sm:p-6 mb-8 md:mb-12 bg-forest-800/30 border border-forest-600/30">
          <h4 className="fluid-lg font-semibold text-cream-light mb-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-purple-400" />
            Danışman Yorumu ve Tartışma Önerisi
          </h4>
          <p className="fluid-base text-cream-dark leading-relaxed">
            {interpretation.discussion}
          </p>
        </div>
      )}

      {/* Result Card */}
      <ResultCard
        isSignificant={pValues.indirect < 0.05}
        title="H4 Hipotezi: İstatistiksel Sonuç"
      >
        <div className="space-y-4">
          {interpretation?.summary && (
            <p className="fluid-base text-cream-dark leading-relaxed">
              {interpretation.summary}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-forest-800/30 rounded-lg">
            <div>
              <p className="fluid-sm text-cream-muted mb-1">
                Dolaylı Etki (a × b)
              </p>
              <p className="fluid-lg font-bold text-purple-400">
                {indirect?.toFixed(3) || "0.023"}
              </p>
            </div>
            <div>
              <p className="fluid-sm text-cream-muted mb-1">p-değeri</p>
              <p
                className={`fluid-lg font-bold ${
                  pValues.indirect < 0.05 ? "text-green-400" : "text-yellow-400"
                }`}
              >
                p = {pValues.indirect?.toFixed(3) || ".072"}
              </p>
            </div>
          </div>

          <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg">
            <p className="fluid-base text-cream-light font-semibold mb-2">
              {interpretation?.conclusion ||
                "H4 Hipotezi istatistiksel olarak desteklenmemiştir, ancak güçlü bir eğilim gözlenmiştir."}
            </p>
            <p className="fluid-sm text-cream-muted">
              Aracılık oranı:{" "}
              <strong className="text-accent-gold">
                {percentMediated?.toFixed(1) || "4.7"}%
              </strong>{" "}
              | Model R²:{" "}
              <strong className="text-accent-teal">
                {((rSquared || 0.261) * 100).toFixed(1)}%
              </strong>
            </p>
          </div>
        </div>
      </ResultCard>
    </HypothesisLayout>
  );
}

export default H4MediationPage;
