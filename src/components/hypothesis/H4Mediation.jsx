import React, { useMemo } from "react";
import {
  CheckCircle2,
  XCircle,
  Moon,
  Smartphone,
  BookOpen,
  Info,
} from "lucide-react";

/**
 * H4: Aracılık Etkisi Görünümü (Mediation Analysis)
 *
 * Hipotez: "Uyku Kalitesi (M), Dijital Obezite (X) ile Akademik Erteleme (Y)
 * arasındaki ilişkide aracı (mediator) rol oynamaktadır."
 *
 * Tüm istatistiksel hesaplamalar gerçek zamanlı olarak veri dizisinden yapılır.
 */

// ============================================================================
// MATH ENGINE - İstatistiksel Hesaplama Fonksiyonları
// ============================================================================

/**
 * Ortalama hesaplama
 * @param {number[]} values
 * @returns {number}
 */
function calculateMean(values) {
  if (!values || values.length === 0) return 0;
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

/**
 * Pearson Korelasyon Katsayısı Hesaplama
 *
 * Formül: r = Σ[(xi - x̄)(yi - ȳ)] / √[Σ(xi - x̄)² × Σ(yi - ȳ)²]
 *
 * @param {Object[]} array - Veri dizisi
 * @param {string} keyX - X değişkeni için anahtar
 * @param {string} keyY - Y değişkeni için anahtar
 * @returns {{ r: number, n: number, isSignificant: boolean }}
 */
function calculateCorrelation(array, keyX, keyY) {
  // Geçerli veri çiftlerini filtrele
  const validPairs = array.filter(
    (item) =>
      item[keyX] != null &&
      item[keyY] != null &&
      !isNaN(Number(item[keyX])) &&
      !isNaN(Number(item[keyY]))
  );

  const n = validPairs.length;
  if (n < 3) return { r: 0, n, isSignificant: false };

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

  // İstatistiksel anlamlılık için |r| > 0.25 ve n >= 30 kriteri
  const isSignificant = Math.abs(r) > 0.25 && n >= 30;

  return { r, n, isSignificant };
}

// ============================================================================
// H4Mediation Component
// ============================================================================

export default function H4Mediation({ data }) {
  // Aracılık analizi hesaplamaları
  const mediationResults = useMemo(() => {
    if (!data || data.length === 0) return null;

    // Path A: Dijital Obezite (X) → Uyku Kalitesi (M)
    // total_dijital_obezite → sleep_score
    const pathA = calculateCorrelation(
      data,
      "total_dijital_obezite",
      "sleep_score"
    );

    // Path B: Uyku Kalitesi (M) → Akademik Erteleme (Y)
    // sleep_score → total_akademik_erteleme
    const pathB = calculateCorrelation(
      data,
      "sleep_score",
      "total_akademik_erteleme"
    );

    // Path C: Dijital Obezite (X) → Akademik Erteleme (Y)
    // total_dijital_obezite → total_akademik_erteleme (Direkt Etki)
    const pathC = calculateCorrelation(
      data,
      "total_dijital_obezite",
      "total_akademik_erteleme"
    );

    return { pathA, pathB, pathC };
  }, [data]);

  // Aracılık koşulu kontrolü ve AI Insight mesajı
  const insight = useMemo(() => {
    if (!mediationResults) return null;

    const { pathA, pathB, pathC } = mediationResults;

    // Aracılık koşulu: Path A > 0.25 VE Path B > 0.25
    const isMediationSupported = pathA.r > 0.25 && pathB.r > 0.25;

    if (isMediationSupported) {
      return {
        isSupported: true,
        message: `✅ Hipotez Destekleniyor: Veriler, dijital obezitenin uyku kalitesini bozduğunu (r=${pathA.r.toFixed(
          2
        )}), bozulan uykunun da ertelemeyi artırdığını (r=${pathB.r.toFixed(
          2
        )}) göstermektedir. Uyku, bu döngüde önemli bir köprüdür.`,
      };
    } else {
      return {
        isSupported: false,
        message: `❌ Aracılık Etkisi Zayıf: Dijital obezite ile uyku (r=${pathA.r.toFixed(
          2
        )}) veya uyku ile erteleme (r=${pathB.r.toFixed(
          2
        )}) arasındaki ilişki, zinciri tamamlayacak kadar güçlü bulunamadı (eşik: r > 0.25).`,
      };
    }
  }, [mediationResults]);

  // Yükleniyor veya veri yok durumu
  if (!data || data.length === 0) {
    return (
      <div className="h1-card text-center py-12">
        <p className="text-cream-muted">Veri yükleniyor...</p>
      </div>
    );
  }

  if (!mediationResults || !insight) {
    return (
      <div className="h1-card text-center py-12">
        <p className="text-cream-muted">Yeterli veri bulunamadı.</p>
      </div>
    );
  }

  const { pathA, pathB, pathC } = mediationResults;

  return (
    <div className="space-y-8">
      {/* AI Insight Card */}
      <div
        className={`h1-card ${
          insight.isSupported
            ? "ring-2 ring-green-500/50"
            : "ring-2 ring-red-500/50"
        }`}
      >
        <div className="flex items-start gap-4">
          <div
            className={`p-3 rounded-xl ${
              insight.isSupported ? "bg-green-500/20" : "bg-red-500/20"
            }`}
          >
            {insight.isSupported ? (
              <CheckCircle2 className="w-6 h-6 text-green-400" />
            ) : (
              <XCircle className="w-6 h-6 text-red-400" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-heading text-cream-light mb-2">
              AI Analiz Sonucu
            </h3>
            <p className="text-cream-muted leading-relaxed">
              {insight.message}
            </p>
          </div>
        </div>
      </div>

      {/* Mediation Triangle Diagram */}
      <div className="h1-card">
        <h3 className="text-xl font-heading text-cream-light mb-8 text-center">
          Aracılık Modeli (Mediation Model)
        </h3>

        {/* Triangle Diagram Container */}
        <div
          className="relative mx-auto"
          style={{ maxWidth: "600px", height: "320px" }}
        >
          {/* SVG Arrows */}
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 600 320"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Arrow: X → M (Bottom Left to Top) */}
            <defs>
              <marker
                id="arrowhead-a"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 10 3.5, 0 7" fill="#c9a227" />
              </marker>
              <marker
                id="arrowhead-b"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 10 3.5, 0 7" fill="#a855f7" />
              </marker>
              <marker
                id="arrowhead-c"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 10 3.5, 0 7" fill="#2dd4bf" />
              </marker>
            </defs>

            {/* Path A: X → M */}
            <line
              x1="130"
              y1="240"
              x2="270"
              y2="80"
              stroke="#c9a227"
              strokeWidth="3"
              markerEnd="url(#arrowhead-a)"
            />

            {/* Path B: M → Y */}
            <line
              x1="330"
              y1="80"
              x2="470"
              y2="240"
              stroke="#a855f7"
              strokeWidth="3"
              markerEnd="url(#arrowhead-b)"
            />

            {/* Path C: X → Y (Direct) */}
            <line
              x1="150"
              y1="270"
              x2="450"
              y2="270"
              stroke="#2dd4bf"
              strokeWidth="3"
              strokeDasharray="8,4"
              markerEnd="url(#arrowhead-c)"
            />
          </svg>

          {/* Mediator Node (Top Center) - Uyku Kalitesi */}
          <div
            className="absolute flex flex-col items-center"
            style={{ top: "10px", left: "50%", transform: "translateX(-50%)" }}
          >
            <div className="w-20 h-20 rounded-full bg-purple-500/20 border-2 border-purple-500 flex items-center justify-center mb-2">
              <Moon className="w-10 h-10 text-purple-400" />
            </div>
            <span className="text-purple-400 font-semibold text-sm">
              Uyku Kalitesi
            </span>
            <span className="text-cream-muted text-xs">(Mediator - M)</span>
          </div>

          {/* X Node (Bottom Left) - Dijital Obezite */}
          <div
            className="absolute flex flex-col items-center"
            style={{ bottom: "20px", left: "30px" }}
          >
            <div className="w-20 h-20 rounded-full bg-accent-gold/20 border-2 border-accent-gold flex items-center justify-center mb-2">
              <Smartphone className="w-10 h-10 text-accent-gold" />
            </div>
            <span className="text-accent-gold font-semibold text-sm">
              Dijital Obezite
            </span>
            <span className="text-cream-muted text-xs">(Bağımsız - X)</span>
          </div>

          {/* Y Node (Bottom Right) - Akademik Erteleme */}
          <div
            className="absolute flex flex-col items-center"
            style={{ bottom: "20px", right: "30px" }}
          >
            <div className="w-20 h-20 rounded-full bg-accent-teal/20 border-2 border-accent-teal flex items-center justify-center mb-2">
              <BookOpen className="w-10 h-10 text-accent-teal" />
            </div>
            <span className="text-accent-teal font-semibold text-sm">
              Akademik Erteleme
            </span>
            <span className="text-cream-muted text-xs">(Bağımlı - Y)</span>
          </div>

          {/* Path A Label */}
          <div
            className="absolute bg-forest-700/90 px-3 py-1 rounded-lg border border-accent-gold/30"
            style={{ top: "130px", left: "130px" }}
          >
            <span className="text-accent-gold font-mono text-sm font-bold">
              Path A: r = {pathA.r.toFixed(2)}
            </span>
          </div>

          {/* Path B Label */}
          <div
            className="absolute bg-forest-700/90 px-3 py-1 rounded-lg border border-purple-500/30"
            style={{ top: "130px", right: "130px" }}
          >
            <span className="text-purple-400 font-mono text-sm font-bold">
              Path B: r = {pathB.r.toFixed(2)}
            </span>
          </div>

          {/* Path C Label (Direct Effect) */}
          <div
            className="absolute bg-forest-700/90 px-3 py-1 rounded-lg border border-accent-teal/30"
            style={{
              bottom: "70px",
              left: "50%",
              transform: "translateX(-50%)",
            }}
          >
            <span className="text-accent-teal font-mono text-sm font-bold">
              Direkt Etki (c): r = {pathC.r.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Correlation Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Path A Card */}
        <div className="h1-stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-cream-muted text-sm">Path A (X → M)</span>
            <Smartphone className="w-5 h-5 text-accent-gold" />
          </div>
          <div className="text-2xl font-bold text-accent-gold mb-1">
            r = {pathA.r.toFixed(3)}
          </div>
          <p className="text-cream-muted text-xs">
            Dijital Obezite → Uyku Kalitesi
          </p>
          <div className="mt-2">
            {pathA.r > 0.25 ? (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs">
                <CheckCircle2 size={12} />
                Güçlü
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs">
                <XCircle size={12} />
                Zayıf
              </span>
            )}
          </div>
        </div>

        {/* Path B Card */}
        <div className="h1-stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-cream-muted text-sm">Path B (M → Y)</span>
            <Moon className="w-5 h-5 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-purple-400 mb-1">
            r = {pathB.r.toFixed(3)}
          </div>
          <p className="text-cream-muted text-xs">
            Uyku Kalitesi → Akademik Erteleme
          </p>
          <div className="mt-2">
            {pathB.r > 0.25 ? (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs">
                <CheckCircle2 size={12} />
                Güçlü
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs">
                <XCircle size={12} />
                Zayıf
              </span>
            )}
          </div>
        </div>

        {/* Path C Card */}
        <div className="h1-stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-cream-muted text-sm">Path C (X → Y)</span>
            <BookOpen className="w-5 h-5 text-accent-teal" />
          </div>
          <div className="text-2xl font-bold text-accent-teal mb-1">
            r = {pathC.r.toFixed(3)}
          </div>
          <p className="text-cream-muted text-xs">
            Dijital Obezite → Akademik Erteleme
          </p>
          <p className="text-cream-muted text-xs mt-1">(Direkt Etki)</p>
        </div>
      </div>

      {/* Info Card */}
      <div className="h1-info-card">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-accent-teal mt-0.5" />
          <div>
            <h4 className="font-semibold text-cream-light mb-2">
              Aracılık Analizi Hakkında
            </h4>
            <p className="text-cream-muted text-sm leading-relaxed">
              Bu analiz, uyku kalitesinin (M) dijital obezite (X) ve akademik
              erteleme (Y) arasındaki ilişkide köprü rolü oynayıp oynamadığını
              test eder. Aracılık etkisi için hem Path A (X→M) hem de Path B
              (M→Y) korelasyonlarının güçlü olması (r {">"} 0.25) gerekmektedir.
              Yüksek uyku skoru = kötü uyku kalitesi anlamına gelir.
            </p>
            <p className="text-cream-muted text-xs mt-2">
              n = {pathA.n} katılımcı
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
