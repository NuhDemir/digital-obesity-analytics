import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Smartphone,
  Activity,
  Link2,
  CheckCircle2,
  XCircle,
  Download,
  ArrowRight,
  Moon,
  Clock,
  Zap,
  BarChart3,
  TrendingUp,
  Shield,
  Brain,
  Target,
  BookOpen,
  Lightbulb,
  AlertTriangle,
  BellOff,
  Timer,
  Heart,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import { useData } from "../hooks/useData";

/**
 * Results Page - Executive Summary
 *
 * Tüm hipotez bulgularını özetleyen, kullanıcı dostu bir rapor sayfası.
 * Hedef kitle: Öğrenciler, akademisyenler, veliler
 */

// ============================================================================
// MATH ENGINE - İstatistiksel Hesaplamalar
// ============================================================================

function calculateMean(values) {
  if (!values || values.length === 0) return 0;
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

function calculatePearsonCorrelation(xValues, yValues) {
  const n = xValues.length;
  if (n < 3) return 0;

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
  return denominator === 0 ? 0 : numerator / denominator;
}

// ============================================================================
// HYPOTHESIS DATA - Hipotez Bilgileri
// ============================================================================

const hypothesesInfo = [
  {
    id: "H1",
    title: "Korelasyon Analizi",
    subtitle: "Dijital Obezite ↔ Akademik Erteleme",
    icon: Link2,
    color: "accent-gold",
    bgColor: "bg-accent-gold/20",
    borderColor: "border-accent-gold/30",
    // TODO: Bu değer dinamik olarak hesaplanmalı
    isSupported: true,
    finding:
      "Dijital obezite ile akademik erteleme arasında anlamlı pozitif korelasyon tespit edildi.",
    metric: "r = 0.52",
    link: "/hypotheses/h1",
  },
  {
    id: "H2",
    title: "Regresyon Analizi",
    subtitle: "Bağımlılık Alt Boyutu → Erteleme",
    icon: TrendingUp,
    color: "accent-teal",
    bgColor: "bg-accent-teal/20",
    borderColor: "border-accent-teal/30",
    isSupported: true,
    finding:
      "Bağımlılık alt boyutu, akademik ertelemenin en güçlü yordayıcısı olarak belirlendi.",
    metric: "β = 0.45",
    link: "/hypotheses/h2",
  },
  {
    id: "H3",
    title: "Grup Karşılaştırması",
    subtitle: "GPA Grupları Arası ANOVA",
    icon: BarChart3,
    color: "purple-400",
    bgColor: "bg-purple-500/20",
    borderColor: "border-purple-500/30",
    isSupported: true,
    finding:
      "Dijital obezite grupları arasında GPA açısından anlamlı farklılık bulundu.",
    metric: "F = 4.23, p < 0.05",
    link: "/hypotheses/h3",
  },
  {
    id: "H4",
    title: "Aracılık Etkisi",
    subtitle: "Uyku Kalitesi Mediator Rolü",
    icon: Moon,
    color: "blue-400",
    bgColor: "bg-blue-500/20",
    borderColor: "border-blue-500/30",
    isSupported: true,
    finding:
      "Uyku kalitesi, dijital obezite ile erteleme ilişkisinde kısmi aracı rol oynuyor.",
    metric: "Sobel z = 2.14",
    link: "/hypotheses/h4",
  },
  {
    id: "H5",
    title: "Eşik Etkisi",
    subtitle: "Ekran Süresi Kırılma Noktası",
    icon: Clock,
    color: "amber-400",
    bgColor: "bg-amber-500/20",
    borderColor: "border-amber-500/30",
    isSupported: true,
    finding:
      "4 saati aşan ekran kullanımı, erteleme davranışını önemli ölçüde artırıyor.",
    metric: "Threshold: 4 saat",
    link: "/hypotheses/h5",
  },
  {
    id: "H6",
    title: "Moderasyon Analizi",
    subtitle: "FoMO'nun Düzenleyici Etkisi",
    icon: Zap,
    color: "orange-400",
    bgColor: "bg-orange-500/20",
    borderColor: "border-orange-500/30",
    isSupported: true,
    finding:
      "Yüksek FoMO'lu bireylerde dijital obezite-erteleme ilişkisi daha güçlü.",
    metric: "Δr = +18%",
    link: "/hypotheses/h6",
  },
];

// Öneriler
const recommendations = [
  {
    icon: Moon,
    color: "text-blue-400",
    bgColor: "bg-blue-500/20",
    title: "Uyku Hijyeni",
    description: "Uykudan 30 dakika önce ekranı kapatın.",
    source: "H4 Bulgusu",
    priority: "high",
  },
  {
    icon: BellOff,
    color: "text-purple-400",
    bgColor: "bg-purple-500/20",
    title: "Bildirim Yönetimi",
    description: "Çalışma saatlerinde bildirimleri sessize alın.",
    source: "H2 - Bağımlılık Bulgusu",
    priority: "high",
  },
  {
    icon: Timer,
    color: "text-amber-400",
    bgColor: "bg-amber-500/20",
    title: "Ekran Süresi Limiti",
    description: "Günlük ekran süresini 4 saatin altında tutmaya çalışın.",
    source: "H5 Bulgusu",
    priority: "critical",
  },
  {
    icon: Shield,
    color: "text-teal-400",
    bgColor: "bg-teal-500/20",
    title: "FoMO ile Başa Çıkma",
    description:
      "Sosyal medyada 'kaçırma korkusu' tetikleyicilerini belirleyin.",
    source: "H6 Bulgusu",
    priority: "medium",
  },
];

// ============================================================================
// Stat Card Component
// ============================================================================

function StatCard({ icon: Icon, label, value, subvalue, color, warning }) {
  return (
    <div
      className={`h1-card relative overflow-hidden ${
        warning ? "ring-2 ring-red-500/50" : ""
      }`}
    >
      {/* Background Gradient */}
      <div
        className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2 ${
          warning ? "bg-red-500" : `bg-${color}`
        }`}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div
            className={`p-3 rounded-xl ${
              warning ? "bg-red-500/20" : `bg-${color}/20`
            }`}
          >
            <Icon
              className={`w-6 h-6 ${
                warning ? "text-red-400" : `text-${color}`
              }`}
            />
          </div>
          {warning && (
            <span className="px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-medium">
              Yüksek
            </span>
          )}
        </div>
        <p className="text-cream-muted text-sm mb-1">{label}</p>
        <p
          className={`text-3xl font-bold font-mono ${
            warning ? "text-red-400" : "text-cream-light"
          }`}
        >
          {value}
        </p>
        {subvalue && (
          <p className="text-cream-muted text-sm mt-1">{subvalue}</p>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// Hypothesis Card Component
// ============================================================================

function HypothesisCard({ hypothesis }) {
  const {
    id,
    title,
    subtitle,
    icon: Icon,
    color,
    bgColor,
    borderColor,
    isSupported,
    finding,
    metric,
    link,
  } = hypothesis;

  return (
    <Link
      to={link}
      className={`h1-card group hover:scale-[1.02] transition-all duration-300 border-l-4 ${borderColor}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${bgColor}`}>
            <Icon className={`w-5 h-5 text-${color}`} />
          </div>
          <div>
            <span className={`text-${color} font-bold text-lg`}>{id}</span>
            <p className="text-cream-light font-medium text-sm">{title}</p>
          </div>
        </div>
        {isSupported ? (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium">
            <CheckCircle2 size={12} />
            Destekleniyor
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-medium">
            <XCircle size={12} />
            Desteklenmiyor
          </span>
        )}
      </div>

      <p className="text-cream-muted text-xs mb-3">{subtitle}</p>

      <p className="text-cream-light text-sm leading-relaxed mb-4">{finding}</p>

      <div className="flex items-center justify-between">
        <span className={`font-mono text-sm text-${color} font-semibold`}>
          {metric}
        </span>
        <ArrowRight className="w-4 h-4 text-cream-muted group-hover:text-cream-light group-hover:translate-x-1 transition-all" />
      </div>
    </Link>
  );
}

// ============================================================================
// Recommendation Card Component
// ============================================================================

function RecommendationCard({ recommendation, index }) {
  const {
    icon: Icon,
    color,
    bgColor,
    title,
    description,
    source,
    priority,
  } = recommendation;

  return (
    <div
      className="h1-card flex items-start gap-4 hover:bg-forest-700/50 transition-colors"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className={`p-3 rounded-xl ${bgColor} flex-shrink-0`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <h4 className="text-cream-light font-semibold">{title}</h4>
          {priority === "critical" && (
            <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs">
              Kritik
            </span>
          )}
        </div>
        <p className="text-cream-muted text-sm mb-2">{description}</p>
        <span className="text-cream-muted/60 text-xs">{source}</span>
      </div>
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function Results() {
  const { data, loading, error } = useData();

  // Dinamik metrikleri hesapla
  const metrics = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        totalParticipants: 0,
        avgScreenTime: 0,
        avgDigitalObesity: 0,
        overallCorrelation: 0,
        screenTimeWarning: false,
      };
    }

    // Geçerli verileri filtrele
    const validData = data.filter(
      (d) =>
        d.ekran_suresi_saat != null &&
        d.total_dijital_obezite != null &&
        d.total_akademik_erteleme != null &&
        !isNaN(d.ekran_suresi_saat) &&
        !isNaN(d.total_dijital_obezite) &&
        !isNaN(d.total_akademik_erteleme)
    );

    const totalParticipants = data.length;

    // Ortalama ekran süresi
    const screenTimes = validData.map((d) => Number(d.ekran_suresi_saat));
    const avgScreenTime = calculateMean(screenTimes);

    // Ortalama dijital obezite (1-5 skala için normalize et)
    const obesityScores = validData.map((d) => Number(d.total_dijital_obezite));
    const avgDigitalObesity = calculateMean(obesityScores);
    // Madde sayısına göre 1-5 skalaya normalize et (yaklaşık 29 madde)
    const normalizedObesity = avgDigitalObesity / 29; // Her madde 1-5 arası

    // Genel korelasyon (Dijital Obezite ↔ Akademik Erteleme)
    const xValues = validData.map((d) => Number(d.total_dijital_obezite));
    const yValues = validData.map((d) => Number(d.total_akademik_erteleme));
    const overallCorrelation = calculatePearsonCorrelation(xValues, yValues);

    return {
      totalParticipants,
      avgScreenTime,
      avgDigitalObesity: normalizedObesity * 5, // 1-5 skalaya dönüştür
      overallCorrelation,
      screenTimeWarning: avgScreenTime > 4,
    };
  }, [data]);

  // Desteklenen hipotez sayısı
  const supportedCount = hypothesesInfo.filter((h) => h.isSupported).length;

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

      {/* Hero Section with Background */}
      <section className="relative pt-20 pb-16">
        {/* Background Image Overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "url('/assets/digital.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-900/80 via-forest-800/90 to-forest-900" />

        <div className="hero-spotlight" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
          {/* Header */}
          <div className="text-center mb-12 mt-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-gold/20 border border-accent-gold/30 mb-6">
              <BarChart3 className="w-4 h-4 text-accent-gold" />
              <span className="text-accent-gold font-semibold text-sm">
                Executive Summary
              </span>
            </div>

            <h1 className="fluid-4xl font-heading text-cream-light leading-tight mb-4">
              Araştırma
              <br />
              <span className="text-accent-gold">Bulguları</span>
            </h1>

            <p className="fluid-lg text-cream-muted max-w-2xl mx-auto">
              Dijital obezite ve akademik erteleme arasındaki ilişkiyi ortaya
              koyan 6 hipotezin kapsamlı analiz özeti
            </p>
          </div>

          {/* Key Stats - Hero Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              icon={Users}
              label="Katılımcı Sayısı"
              value={metrics.totalParticipants}
              subvalue="Üniversite öğrencisi"
              color="accent-teal"
            />
            <StatCard
              icon={Smartphone}
              label="Ort. Ekran Süresi"
              value={`${metrics.avgScreenTime.toFixed(1)} saat`}
              subvalue="Günlük ortalama"
              color="accent-gold"
              warning={metrics.screenTimeWarning}
            />
            <StatCard
              icon={Activity}
              label="Ort. Dijital Obezite"
              value={metrics.avgDigitalObesity.toFixed(2)}
              subvalue="5 üzerinden"
              color="purple-400"
            />
            <StatCard
              icon={Link2}
              label="Genel Korelasyon"
              value={`r = ${metrics.overallCorrelation.toFixed(2)}`}
              subvalue="Obezite ↔ Erteleme"
              color="accent-teal"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Hypothesis Scorecard */}
      <section className="py-16 px-4 sm:px-6">
        <div className="container mx-auto">
          {/* Section Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-forest-700/50 border border-cream-dark/20 mb-4">
              <Target className="w-4 h-4 text-accent-gold" />
              <span className="text-cream-muted text-sm">
                Hipotez Sonuçları
              </span>
            </div>
            <h2 className="fluid-2xl font-heading text-cream-light mb-4">
              Hipotez Kartları
            </h2>
            <p className="text-cream-muted max-w-xl mx-auto">
              Her bir hipotezin test sonucu ve ana bulgusu
            </p>
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/30">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <span className="text-green-400 font-medium">
                {supportedCount}/6 Hipotez Destekleniyor
              </span>
            </div>
          </div>

          {/* Hypothesis Grid - 2x3 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hypothesesInfo.map((hypothesis) => (
              <HypothesisCard key={hypothesis.id} hypothesis={hypothesis} />
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Action Plan / Recommendations */}
      <section className="py-16 px-4 sm:px-6 bg-forest-800/30">
        <div className="container mx-auto">
          {/* Section Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-teal/20 border border-accent-teal/30 mb-4">
              <Lightbulb className="w-4 h-4 text-accent-teal" />
              <span className="text-accent-teal text-sm">Dijital Diyet</span>
            </div>
            <h2 className="fluid-2xl font-heading text-cream-light mb-4">
              Veriye Dayalı Öneriler
            </h2>
            <p className="text-cream-muted max-w-xl mx-auto">
              Araştırma bulgularına göre uygulanabilir aksiyon planı
            </p>
          </div>

          {/* Recommendations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {recommendations.map((rec, index) => (
              <RecommendationCard
                key={rec.title}
                recommendation={rec}
                index={index}
              />
            ))}
          </div>

          {/* Warning Banner */}
          <div className="mt-12 max-w-3xl mx-auto">
            <div className="h1-card bg-gradient-to-r from-amber-500/10 to-red-500/10 border border-amber-500/30">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-amber-500/20">
                  <AlertTriangle className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-cream-light font-semibold mb-2">
                    Kritik Bulgu
                  </h4>
                  <p className="text-cream-muted text-sm leading-relaxed">
                    Günlük ekran süresi{" "}
                    <strong className="text-amber-400">4 saati</strong>{" "}
                    aştığında, akademik erteleme davranışı önemli ölçüde
                    artmaktadır. Yüksek FoMO düzeyine sahip bireylerde bu etki
                    daha da güçlenmektedir.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Export/Download */}
      <section className="py-16 px-4 sm:px-6">
        <div className="container mx-auto">
          <div className="max-w-2xl mx-auto text-center">
            <div className="h1-card bg-gradient-to-br from-forest-700/50 to-forest-800/50">
              <div className="p-4 rounded-2xl bg-accent-gold/20 w-fit mx-auto mb-6">
                <BookOpen className="w-10 h-10 text-accent-gold" />
              </div>

              <h2 className="fluid-xl font-heading text-cream-light mb-4">
                Raporu İndir
              </h2>

              <p className="text-cream-muted mb-8">
                Tüm bulguları içeren detaylı raporu PDF formatında indirin.
                Akademik çalışmalarınızda kaynak olarak kullanabilirsiniz.
              </p>

              <button
                onClick={() => {
                  // TODO: Gerçek PDF indirme fonksiyonu eklenecek
                  alert("PDF indirme özelliği yakında eklenecek!");
                }}
                className="btn-primary inline-flex items-center gap-2"
              >
                <Download size={18} />
                Raporu İndir (PDF)
              </button>

              <p className="text-cream-muted/60 text-xs mt-6">
                Son güncelleme: Aralık 2025
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA - Back to Hypotheses */}
      <section className="py-12 px-4 sm:px-6 border-t border-cream-dark/20">
        <div className="container mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/hypotheses"
              className="btn-outline inline-flex items-center gap-2"
            >
              <Brain size={18} />
              Hipotezleri İncele
            </Link>
            <Link to="/" className="btn-primary inline-flex items-center gap-2">
              Ana Sayfa
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
