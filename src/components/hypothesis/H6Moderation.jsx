import React, { useMemo } from "react";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Users,
  Smartphone,
  BookOpen,
  Heart,
  Shield,
  Info,
  TrendingUp,
  Zap,
} from "lucide-react";

/**
 * H6: Moderasyon Analizi (FoMO)
 *
 * Hipotez: "FoMO (Fear of Missing Out) düzeyi, dijital obezite ile akademik
 * erteleme arasındaki ilişkiyi düzenleyici (moderatör) etki göstermektedir.
 * Yüksek FoMO'lu bireylerde bu ilişki daha güçlüdür."
 *
 * Split View Design: Düşük FoMO vs Yüksek FoMO karşılaştırması
 */

// ============================================================================
// MATH ENGINE - İstatistiksel Hesaplama
// ============================================================================

/**
 * Ortalama hesaplama
 */
function calculateMean(values) {
  if (!values || values.length === 0) return 0;
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

/**
 * Pearson Korelasyon Katsayısı
 */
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

  // t-değeri ile anlamlılık
  const tValue = (r * Math.sqrt(n - 2)) / Math.sqrt(1 - r * r);
  const isSignificant = Math.abs(tValue) > 1.96;

  return { r, n, isSignificant, tValue };
}

/**
 * Korelasyonu yüzde olarak göster
 */
function correlationToPercent(r) {
  return Math.abs(r) * 100;
}

// ============================================================================
// Gauge/Progress Bar Component
// ============================================================================

function StrengthGauge({ value, maxValue = 100, color, label }) {
  const percentage = Math.min((value / maxValue) * 100, 100);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-cream-muted text-sm">{label}</span>
        <span className={`font-mono font-bold ${color}`}>
          %{value.toFixed(0)}
        </span>
      </div>
      <div className="h-4 bg-forest-700/50 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out ${
            color.includes("teal")
              ? "bg-gradient-to-r from-teal-600 to-teal-400"
              : "bg-gradient-to-r from-red-600 to-orange-400"
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

// ============================================================================
// H6Moderation Component
// ============================================================================

export default function H6Moderation({ data }) {
  // Moderation analizi
  const moderationResults = useMemo(() => {
    if (!data || data.length === 0) return null;

    // Geçerli verileri filtrele
    const validData = data.filter(
      (d) =>
        d.fomo_group != null &&
        d.total_dijital_obezite != null &&
        d.total_akademik_erteleme != null &&
        !isNaN(d.total_dijital_obezite) &&
        !isNaN(d.total_akademik_erteleme)
    );

    if (validData.length < 20) return null;

    // Grupları ayır
    const lowFomoData = validData.filter(
      (d) => d.fomo_group === "Düşük FoMO (Rahat)"
    );
    const highFomoData = validData.filter(
      (d) => d.fomo_group === "Yüksek FoMO (Kaygılı)"
    );

    if (lowFomoData.length < 10 || highFomoData.length < 10) return null;

    // Düşük FoMO grubu için korelasyon
    const lowFomoX = lowFomoData.map((d) => Number(d.total_dijital_obezite));
    const lowFomoY = lowFomoData.map((d) => Number(d.total_akademik_erteleme));
    const lowFomoCorr = calculatePearsonCorrelation(lowFomoX, lowFomoY);

    // Yüksek FoMO grubu için korelasyon
    const highFomoX = highFomoData.map((d) => Number(d.total_dijital_obezite));
    const highFomoY = highFomoData.map((d) =>
      Number(d.total_akademik_erteleme)
    );
    const highFomoCorr = calculatePearsonCorrelation(highFomoX, highFomoY);

    // Ortalama FoMO skorları
    const lowFomoAvg = calculateMean(
      lowFomoData.map((d) => Number(d.fomo_score || 0))
    );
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

  // Hipotez sonucu ve AI Insight
  const insight = useMemo(() => {
    if (!moderationResults) return null;

    const { lowFomo, highFomo } = moderationResults;
    const diff = highFomo.r - lowFomo.r;

    // Moderation kontrolü: Yüksek FoMO grubunda korelasyon daha güçlü mü?
    const isModerated = highFomo.r > lowFomo.r && diff > 0.1;

    if (isModerated) {
      return {
        isSupported: true,
        message: `⚠️ Hipotez Destekleniyor: FoMO, dijital alışkanlıkların zararlarını artırıyor. Kaygılı bireylerde (r=${highFomo.r.toFixed(
          2
        )}) telefon kullanımı ertelemeyi, rahat kullanıcılara (r=${lowFomo.r.toFixed(
          2
        )}) göre çok daha sert tetikliyor. Korelasyon farkı: +${(
          diff * 100
        ).toFixed(0)}%`,
        severity: "high",
      };
    } else {
      return {
        isSupported: false,
        message: `İki grup arasında belirgin bir fark gözlenmedi. Düşük FoMO (r=${lowFomo.r.toFixed(
          2
        )}) ve Yüksek FoMO (r=${highFomo.r.toFixed(
          2
        )}) gruplarındaki ilişki benzer düzeydedir.`,
        severity: "low",
      };
    }
  }, [moderationResults]);

  // Yükleniyor durumu
  if (!data || data.length === 0) {
    return (
      <div className="h1-card text-center py-12">
        <p className="text-cream-muted">Veri yükleniyor...</p>
      </div>
    );
  }

  if (!moderationResults || !insight) {
    return (
      <div className="h1-card text-center py-12">
        <p className="text-cream-muted">
          Yeterli veri bulunamadı (her grupta en az 10 katılımcı gerekli).
        </p>
      </div>
    );
  }

  const { lowFomo, highFomo, totalN } = moderationResults;

  return (
    <div className="space-y-8">
      {/* AI Insight Card */}
      <div
        className={`h1-card ${
          insight.isSupported
            ? "ring-2 ring-orange-500/50"
            : "ring-2 ring-blue-500/50"
        }`}
      >
        <div className="flex items-start gap-4">
          <div
            className={`p-3 rounded-xl ${
              insight.isSupported ? "bg-orange-500/20" : "bg-blue-500/20"
            }`}
          >
            {insight.isSupported ? (
              <AlertTriangle className="w-6 h-6 text-orange-400" />
            ) : (
              <CheckCircle2 className="w-6 h-6 text-blue-400" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-heading text-cream-light mb-2">
              Moderasyon Analiz Sonucu
            </h3>
            <p className="text-cream-muted leading-relaxed">
              {insight.message}
            </p>
          </div>
        </div>
      </div>

      {/* Split View - İki Grup Karşılaştırması */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Side - Düşük FoMO (Rahat) */}
        <div className="h1-card border-2 border-teal-500/30 bg-gradient-to-br from-forest-800 to-teal-900/20">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-teal-500/20">
              <Shield className="w-8 h-8 text-teal-400" />
            </div>
            <div>
              <h3 className="text-xl font-heading text-teal-400">
                Düşük Kaygı
              </h3>
              <p className="text-cream-muted text-sm">Rahat Kullanıcılar</p>
            </div>
          </div>

          {/* Stats */}
          <div className="space-y-4 mb-6">
            <div className="flex justify-between items-center p-3 rounded-lg bg-forest-700/30">
              <span className="text-cream-muted">Katılımcı Sayısı</span>
              <span className="text-teal-400 font-semibold">
                n = {lowFomo.n}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-forest-700/30">
              <span className="text-cream-muted">Ort. FoMO Skoru</span>
              <span className="text-teal-400 font-mono">
                {lowFomo.avgFomo.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-forest-700/30">
              <span className="text-cream-muted">Korelasyon (r)</span>
              <span className="text-teal-400 font-mono font-bold">
                {lowFomo.r.toFixed(3)}
              </span>
            </div>
          </div>

          {/* Gauge */}
          <StrengthGauge
            value={lowFomo.percent}
            color="text-teal-400"
            label="Etki Gücü"
          />

          {/* Description */}
          <p className="text-cream-muted text-sm mt-4 leading-relaxed">
            Bu gruptaki bireyler dijital cihazlardan uzak kaldıklarında kaygı
            yaşamıyor. Telefon kullanımı ile erteleme arasındaki bağ{" "}
            <span className="text-teal-400 font-semibold">daha zayıf</span>.
          </p>
        </div>

        {/* Right Side - Yüksek FoMO (Kaygılı) */}
        <div className="h1-card border-2 border-orange-500/30 bg-gradient-to-br from-forest-800 to-red-900/20">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-orange-500/20">
              <Zap className="w-8 h-8 text-orange-400" />
            </div>
            <div>
              <h3 className="text-xl font-heading text-orange-400">
                Yüksek Kaygı
              </h3>
              <p className="text-cream-muted text-sm">FoMO Etkisi Altında</p>
            </div>
          </div>

          {/* Stats */}
          <div className="space-y-4 mb-6">
            <div className="flex justify-between items-center p-3 rounded-lg bg-forest-700/30">
              <span className="text-cream-muted">Katılımcı Sayısı</span>
              <span className="text-orange-400 font-semibold">
                n = {highFomo.n}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-forest-700/30">
              <span className="text-cream-muted">Ort. FoMO Skoru</span>
              <span className="text-orange-400 font-mono">
                {highFomo.avgFomo.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-forest-700/30">
              <span className="text-cream-muted">Korelasyon (r)</span>
              <span className="text-orange-400 font-mono font-bold">
                {highFomo.r.toFixed(3)}
              </span>
            </div>
          </div>

          {/* Gauge */}
          <StrengthGauge
            value={highFomo.percent}
            color="text-orange-400"
            label="Etki Gücü"
          />

          {/* Description */}
          <p className="text-cream-muted text-sm mt-4 leading-relaxed">
            Bu gruptaki bireyler sürekli "bir şeyleri kaçırma" korkusu yaşıyor.
            Telefon kullanımı ile erteleme arasındaki bağ{" "}
            <span className="text-orange-400 font-semibold">
              çok daha güçlü
            </span>
            .
          </p>
        </div>
      </div>

      {/* Karşılaştırma Özeti */}
      <div className="h1-card">
        <h3 className="text-lg font-heading text-cream-light mb-4">
          Korelasyon Karşılaştırması
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 rounded-lg bg-teal-500/10 border border-teal-500/30">
            <p className="text-cream-muted text-sm mb-2">Düşük FoMO</p>
            <p className="text-3xl font-bold text-teal-400 font-mono">
              r = {lowFomo.r.toFixed(2)}
            </p>
          </div>
          <div className="text-center p-4 rounded-lg bg-orange-500/10 border border-orange-500/30">
            <p className="text-cream-muted text-sm mb-2">Yüksek FoMO</p>
            <p className="text-3xl font-bold text-orange-400 font-mono">
              r = {highFomo.r.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Fark göstergesi */}
        {highFomo.r > lowFomo.r && (
          <div className="mt-4 p-3 rounded-lg bg-orange-500/10 border border-orange-500/30 text-center">
            <p className="text-orange-400 font-semibold">
              Yüksek FoMO grubunda korelasyon{" "}
              <span className="text-xl">
                +{((highFomo.r - lowFomo.r) * 100).toFixed(0)}%
              </span>{" "}
              daha güçlü
            </p>
          </div>
        )}
      </div>

      {/* Info Card */}
      <div className="h1-info-card">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-accent-teal mt-0.5" />
          <div>
            <h4 className="font-semibold text-cream-light mb-2">
              Moderasyon Analizi Hakkında
            </h4>
            <p className="text-cream-muted text-sm leading-relaxed">
              Bu analiz, FoMO (Fear of Missing Out - Gelişmeleri Kaçırma
              Korkusu) düzeyinin dijital obezite ve akademik erteleme ilişkisini
              nasıl etkilediğini test eder. FoMO skoru, do_11, do_15 ve do_17
              maddelerinin ortalamasından hesaplanmıştır. Skor {">"} 3.5 =
              Yüksek FoMO.
            </p>
            <p className="text-cream-muted text-xs mt-2">
              Toplam n = {totalN} katılımcı
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
