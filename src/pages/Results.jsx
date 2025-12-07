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
  Sparkles,
  Trophy,
  FileText,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import { useDataFetch } from "../hooks";

/**
 * Results Page - Executive Summary
 * Tüm hipotez bulgularını özetleyen, modern tasarımlı rapor sayfası.
 */

// Visual assets
const RESULTS_IMAGE = "/assets/result/result.png";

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
// HYPOTHESIS DATA
// ============================================================================

const hypothesesInfo = [
  {
    id: "H1",
    title: "Korelasyon Analizi",
    subtitle: "Dijital Obezite ↔ Akademik Erteleme",
    icon: Link2,
    gradient: "from-emerald-500/20 to-teal-500/20",
    borderColor: "border-emerald-400/30",
    iconBg: "bg-emerald-500/20",
    iconColor: "text-emerald-400",
    isSupported: true,
    finding:
      "Dijital obezite ile akademik erteleme arasında pozitif ve orta düzeyde bir ilişki bulundu (öz-düzenleme başarısızlığı çerçevesiyle tutarlı).",
    metric: "r ≈ 0.52 (orta)",
    link: "/hypotheses/h1",
  },
  {
    id: "H2",
    title: "Regresyon Analizi",
    subtitle: "Bağımlılık Alt Boyutu → Erteleme",
    icon: TrendingUp,
    gradient: "from-blue-500/20 to-indigo-500/20",
    borderColor: "border-blue-400/30",
    iconBg: "bg-blue-500/20",
    iconColor: "text-blue-400",
    isSupported: true,
    finding:
      "Bağımlılık/Yoksunluk alt boyutu ertelemenin en güçlü yordayıcısı; erişim kısıtlandığında huzursuzluk ve zihinsel meşguliyet ertelemeyi tetikliyor.",
    metric: "β ≈ 0.45",
    link: "/hypotheses/h2",
  },
  {
    id: "H3",
    title: "Grup Karşılaştırması",
    subtitle: "GPA Grupları Arası ANOVA",
    icon: BarChart3,
    gradient: "from-violet-500/20 to-purple-500/20",
    borderColor: "border-violet-400/30",
    iconBg: "bg-violet-500/20",
    iconColor: "text-violet-400",
    isSupported: false,
    finding:
      "GPA açısından anlamlı fark bulunmadı; örneklemin çoğunun yüksek riskte olması ve son dakika telafi stratejileri farkı gölgeleyebilir.",
    metric: "ΔGPA: anlamsız",
    link: "/hypotheses/h3",
  },
  {
    id: "H4",
    title: "Aracılık Etkisi",
    subtitle: "Uyku Kalitesi Mediator Rolü",
    icon: Moon,
    gradient: "from-amber-500/20 to-orange-500/20",
    borderColor: "border-amber-400/30",
    iconBg: "bg-amber-500/20",
    iconColor: "text-amber-400",
    isSupported: false,
    finding:
      "Uyku aracılığı p = .072 ile anlamlılık eşiğini aşmadı; dijital obezitenin doğrudan etkisi uyku üzerinden gelen dolaylı etkiden daha güçlü kaldı.",
    metric: "p = .072 (n.s.)",
    link: "/hypotheses/h4",
  },
  {
    id: "H5",
    title: "Eşik Etkisi",
    subtitle: "Ekran Süresi Kırılma Noktası",
    icon: Clock,
    gradient: "from-rose-500/20 to-pink-500/20",
    borderColor: "border-rose-400/30",
    iconBg: "bg-rose-500/20",
    iconColor: "text-rose-400",
    isSupported: true,
    finding:
      "LOESS modeli, günlük ekran süresi 4 saati geçince ertelemenin keskin biçimde yükseldiğini gösteriyor (kritik eşik doğrulandı).",
    metric: "Eşik: 4+ saat (LOESS)",
    link: "/hypotheses/h5",
  },
  {
    id: "H6",
    title: "Moderasyon Analizi",
    subtitle: "FoMO'nun Düzenleyici Etkisi",
    icon: Zap,
    gradient: "from-cyan-500/20 to-sky-500/20",
    borderColor: "border-cyan-400/30",
    iconBg: "bg-cyan-500/20",
    iconColor: "text-cyan-400",
    isSupported: true,
    finding:
      "FoMO düzeyi yükseldikçe dijital obezite→erteleme etkisi belirgin biçimde şiddetleniyor; sosyal kaygı, çevrimiçi kalma tercihine yol açıyor.",
    metric: "Δetki: +↑ (FoMO)",
    link: "/hypotheses/h6",
  },
];

// Öneriler
const recommendations = [
  {
    icon: Timer,
    iconColor: "text-amber-400",
    iconBg: "bg-amber-500/20",
    title: "4 Saatlik Dijital Diyet",
    description:
      "Danışmanlık programlarında tamamen yasak yerine günlük 4 saatlik güvenli kullanım sınırı önerin.",
    source: "Eşik analizi (H5)",
    priority: "critical",
  },
  {
    icon: Shield,
    iconColor: "text-teal-400",
    iconBg: "bg-teal-500/20",
    title: "FoMO Odaklı Psikoeğitim",
    description:
      "BDT temelli grup çalışmalarıyla sosyal dışlanma kaygısını hedefleyin; tetikleyici uygulamaları haritalayın.",
    source: "Moderasyon (H6)",
    priority: "high",
  },
  {
    icon: Brain,
    iconColor: "text-blue-400",
    iconBg: "bg-blue-500/20",
    title: "Öğrenme Kalitesi Ölçümü",
    description:
      "GPA yanında odak süresi, bilişsel yük ve öğrenme kalitesini içeren boylamsal izleme tasarlayın.",
    source: "Gelecek araştırma (4.3)",
    priority: "medium",
  },
  {
    icon: Target,
    iconColor: "text-purple-400",
    iconBg: "bg-purple-500/20",
    title: "Dengeli Örneklem",
    description:
      "Dijital obezite risk dağılımını daha homojen toplamak için yeni örneklemlerle tekrarlayın; gruplar arası kıyas gücünü artırın.",
    source: "Sınırlılık (4.4)",
    priority: "medium",
  },
];

const insightCards = [
  {
    icon: Link2,
    iconColor: "text-emerald-400",
    iconBg: "bg-emerald-500/20",
    title: "Dijital Obezite → Erteleme",
    detail:
      "Pozitif ve orta düzey ilişki: anlık ödül döngüsü ve öz-düzenleme güçlüğü akademik görevlerden kaçınmayı besliyor.",
  },
  {
    icon: Moon,
    iconColor: "text-amber-400",
    iconBg: "bg-amber-500/20",
    title: "Uyku Aracılığı (p = .072)",
    detail:
      "Uyku kalitesi düşüyor ancak aracılık anlamlı değil; dijital obezitenin doğrudan etkisi uyku üzerinden gelen dolaylı etkiden daha baskın.",
  },
  {
    icon: Clock,
    iconColor: "text-rose-400",
    iconBg: "bg-rose-500/20",
    title: "Ekran Süresi Eşiği",
    detail:
      "LOESS modeli 4 saatin üzerinde ertelemenin keskin artışını doğruluyor; altındaki kullanım daha dengeli kalıyor.",
  },
  {
    icon: Zap,
    iconColor: "text-cyan-400",
    iconBg: "bg-cyan-500/20",
    title: "FoMO Moderasyonu",
    detail:
      "Yüksek FoMO’da dijital obezite → erteleme etkisi belirgin şekilde güçleniyor; sosyal kaygı çevrimiçi kalma tercihine yol açıyor.",
  },
];

// ============================================================================
// COMPONENTS
// ============================================================================

/**
 * Hero Stat Card - Ana istatistik kartları
 */
function HeroStatCard({ icon: Icon, label, value, subvalue, color, warning }) {
  const colorClasses = {
    emerald: {
      bg: "bg-emerald-500/20",
      text: "text-emerald-400",
      glow: "bg-emerald-500",
    },
    gold: {
      bg: "bg-amber-500/20",
      text: "text-amber-400",
      glow: "bg-amber-500",
    },
    purple: {
      bg: "bg-violet-500/20",
      text: "text-violet-400",
      glow: "bg-violet-500",
    },
    teal: { bg: "bg-teal-500/20", text: "text-teal-400", glow: "bg-teal-500" },
    red: { bg: "bg-red-500/20", text: "text-red-400", glow: "bg-red-500" },
  };

  const currentColor = warning
    ? colorClasses.red
    : colorClasses[color] || colorClasses.teal;

  return (
    <div className="results-card group relative overflow-hidden p-4 sm:p-5">
      {/* Background Glow */}
      <div
        className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2 ${currentColor.glow}`}
      />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className={`p-2.5 sm:p-3 rounded-xl ${currentColor.bg}`}>
            <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${currentColor.text}`} />
          </div>
          {warning && (
            <span className="px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-medium">
              Yüksek
            </span>
          )}
        </div>

        {/* Label */}
        <p className="text-cream-muted fluid-xs sm:fluid-sm mb-1 line-clamp-1">
          {label}
        </p>

        {/* Value */}
        <p
          className={`fluid-xl sm:fluid-2xl font-bold font-heading ${
            warning ? "text-red-400" : "text-cream-light"
          }`}
        >
          {value}
        </p>

        {/* Subvalue */}
        {subvalue && (
          <p className="text-cream-muted fluid-xs mt-1 line-clamp-1">
            {subvalue}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Hypothesis Result Card
 */
function HypothesisResultCard({ hypothesis, index }) {
  const {
    id,
    title,
    subtitle,
    icon: Icon,
    gradient,
    borderColor,
    iconBg,
    iconColor,
    isSupported,
    finding,
    metric,
    link,
  } = hypothesis;

  return (
    <Link
      to={link}
      className="group block"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <article
        className={`
          results-card relative h-full overflow-hidden
          bg-gradient-to-br ${gradient}
          border-l-4 ${borderColor}
          animate-fade-up
          hover:scale-[1.02]
        `}
      >
        {/* Header */}
        <div className="p-4 sm:p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl ${iconBg}`}>
                <Icon className={`w-5 h-5 ${iconColor}`} />
              </div>
              <div>
                <span
                  className={`${iconColor} font-heading font-bold fluid-base`}
                >
                  {id}
                </span>
                <p className="text-cream-light font-medium fluid-xs sm:fluid-sm">
                  {title}
                </p>
              </div>
            </div>
            {isSupported ? (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium">
                <CheckCircle2 size={12} />
                <span className="hidden sm:inline">Destekleniyor</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-medium">
                <XCircle size={12} />
                <span className="hidden sm:inline">Desteklenmiyor</span>
              </span>
            )}
          </div>

          <p className="text-cream-muted fluid-xs mb-3">{subtitle}</p>

          <p className="text-cream-light fluid-sm leading-relaxed mb-4 line-clamp-2">
            {finding}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between">
            <span className={`font-mono fluid-sm ${iconColor} font-semibold`}>
              {metric}
            </span>
            <ArrowRight className="w-4 h-4 text-cream-muted group-hover:text-cream-light group-hover:translate-x-1 transition-all" />
          </div>
        </div>
      </article>
    </Link>
  );
}

/**
 * Recommendation Card
 */
function RecommendationCard({ recommendation, index }) {
  const {
    icon: Icon,
    iconColor,
    iconBg,
    title,
    description,
    source,
    priority,
  } = recommendation;

  return (
    <div
      className="results-card flex items-start gap-4 p-4 sm:p-5 animate-fade-up"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className={`p-3 rounded-xl ${iconBg} flex-shrink-0`}>
        <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${iconColor}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h4 className="text-cream-light font-semibold fluid-sm sm:fluid-base">
            {title}
          </h4>
          {priority === "critical" && (
            <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs">
              Kritik
            </span>
          )}
        </div>
        <p className="text-cream-muted fluid-xs sm:fluid-sm mb-2">
          {description}
        </p>
        <span className="text-cream-muted/60 fluid-xs">{source}</span>
      </div>
    </div>
  );
}

/**
 * Section Header Component
 */
function SectionHeader({
  icon: Icon,
  badge,
  title,
  subtitle,
  iconColor = "text-accent-gold",
}) {
  return (
    <div className="text-center mb-10 sm:mb-12 animate-fade-up">
      {badge && (
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-forest-700/50 border border-cream-dark/20 mb-4">
          {Icon && <Icon className={`w-4 h-4 ${iconColor}`} />}
          <span className="text-cream-muted fluid-xs sm:fluid-sm">{badge}</span>
        </div>
      )}
      <h2 className="font-heading font-bold text-cream-light fluid-2xl sm:fluid-3xl mb-3">
        {title}
      </h2>
      {subtitle && (
        <p className="text-cream-muted fluid-sm sm:fluid-base max-w-xl mx-auto">
          {subtitle}
        </p>
      )}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function Results() {
  const {
    data: responsesData,
    isLoading: loading,
    error,
  } = useDataFetch("responses");

  // Extract raw data array from responses
  const data = responsesData?.data || [];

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

    const screenTimes = validData.map((d) => Number(d.ekran_suresi_saat));
    const avgScreenTime = calculateMean(screenTimes);

    const obesityScores = validData.map((d) => Number(d.total_dijital_obezite));
    const avgDigitalObesity = calculateMean(obesityScores);
    const normalizedObesity = avgDigitalObesity / 29;

    const xValues = validData.map((d) => Number(d.total_dijital_obezite));
    const yValues = validData.map((d) => Number(d.total_akademik_erteleme));
    const overallCorrelation = calculatePearsonCorrelation(xValues, yValues);

    return {
      totalParticipants,
      avgScreenTime,
      avgDigitalObesity: normalizedObesity * 5,
      overallCorrelation,
      screenTimeWarning: avgScreenTime > 4,
    };
  }, [data]);

  const supportedCount = hypothesesInfo.filter((h) => h.isSupported).length;

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen gradient-forest flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-cream-muted fluid-base">Veriler yükleniyor...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen gradient-forest flex items-center justify-center">
        <div className="text-center text-red-400">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4" />
          <p className="fluid-base">Hata: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-forest relative overflow-hidden">
      <Navbar />

      {/* ==================== HERO SECTION ==================== */}
      <section className="hero-section pt-20 sm:pt-24 lg:pt-28">
        <div className="hero-spotlight" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center py-12 sm:py-16 lg:py-20">
            {/* Left - Text Content */}
            <div className="text-center lg:text-left animate-fade-up">
              <p className="hero-subtitle mb-4">
                <span className="inline-flex items-center gap-2">
                  <Trophy className="w-4 h-4" />
                  ARAŞTIRMA SONUÇLARI
                </span>
              </p>

              <h1 className="hero-title mb-6">
                BULGULAR
                <br />
                <span className="text-cream-400">& SONUÇLAR</span>
              </h1>

              <p className="hero-description mb-8 mx-auto lg:mx-0">
                Dijital obezite–erteleme ilişkisinin öz-düzenleme, yoksunluk,
                FoMO ve uyku kalitesiyle kesişen çok boyutlu yapısını özetleyen
                analiz. 4 saatlik kritik ekran süresi eşiği, FoMO etkisi ve
                anlamlılık sınırında kalan uyku aracılığına dair kanıtlarla
                desteklenmiş öneriler.
              </p>

              {/* Summary Stats */}
              <div className="flex flex-wrap justify-center lg:justify-start gap-6 sm:gap-8">
                <div className="text-center lg:text-left">
                  <p className="stat-number">{supportedCount}/6</p>
                  <p className="stat-label">Desteklenen Hipotez</p>
                </div>
                <div className="text-center lg:text-left">
                  <p className="stat-number">{metrics.totalParticipants}</p>
                  <p className="stat-label">Katılımcı</p>
                </div>
                <div className="text-center lg:text-left">
                  <p className="stat-number">
                    r={metrics.overallCorrelation.toFixed(2)}
                  </p>
                  <p className="stat-label">Korelasyon</p>
                </div>
              </div>
            </div>

            {/* Right - Image */}
            <div
              className="flex justify-center lg:justify-end animate-fade-up"
              style={{ animationDelay: "200ms" }}
            >
              <div className="relative">
                <div className="image-backlight" />
                <img
                  src="/assets/result/result.png"
                  alt="Araştırma Sonuçları"
                  className="relative z-10 w-[350px] sm:w-[430px] lg:w-[540px] xl:w-[610px] h-auto drop-shadow-2xl animate-float"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== KEY METRICS SECTION ==================== */}
      <section className="py-12 sm:py-16 px-4 sm:px-6">
        <div className="container mx-auto">
          <SectionHeader
            icon={BarChart3}
            badge="Temel Metrikler"
            title="Önemli İstatistikler"
            subtitle="Araştırmadan elde edilen anahtar göstergeler"
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-5xl mx-auto">
            <HeroStatCard
              icon={Users}
              label="Katılımcı"
              value={metrics.totalParticipants}
              subvalue="Üniversite öğrencisi"
              color="teal"
            />
            <HeroStatCard
              icon={Smartphone}
              label="Ekran Süresi"
              value={`${metrics.avgScreenTime.toFixed(1)}h`}
              subvalue="Günlük ortalama"
              color="gold"
              warning={metrics.screenTimeWarning}
            />
            <HeroStatCard
              icon={Activity}
              label="Dijital Obezite"
              value={metrics.avgDigitalObesity.toFixed(2)}
              subvalue="5 üzerinden"
              color="purple"
            />
            <HeroStatCard
              icon={Link2}
              label="Korelasyon"
              value={`r=${metrics.overallCorrelation.toFixed(2)}`}
              subvalue="Obezite ↔ Erteleme"
              color="emerald"
            />
          </div>
        </div>
      </section>

      {/* ==================== INSIGHTS SECTION ==================== */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-forest-800/20">
        <div className="container mx-auto">
          <SectionHeader
            icon={BookOpen}
            badge="Kavramsal Çerçeve"
            title="Araştırma Özeti"
            subtitle="Çok boyutlu bulguların kısa özeti"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-w-5xl mx-auto">
            {insightCards.map((item, index) => (
              <div
                key={item.title}
                className="results-card p-4 sm:p-5 flex gap-4 animate-fade-up"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className={`p-3 rounded-xl ${item.iconBg} flex-shrink-0`}>
                  <item.icon
                    className={`w-5 h-5 sm:w-6 sm:h-6 ${item.iconColor}`}
                  />
                </div>
                <div className="space-y-2">
                  <h4 className="text-cream-light font-semibold fluid-base">
                    {item.title}
                  </h4>
                  <p className="text-cream-muted fluid-sm leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== HYPOTHESIS RESULTS ==================== */}
      <section className="py-12 sm:py-20 px-4 sm:px-6">
        <div className="container mx-auto">
          <SectionHeader
            icon={Target}
            badge="Hipotez Sonuçları"
            title="Hipotez Kartları"
            subtitle="Her bir hipotezin test sonucu ve ana bulgusu"
          />

          {/* Support Badge */}
          <div className="text-center mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/30">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <span className="text-green-400 font-medium fluid-sm">
                {supportedCount}/6 Hipotez Destekleniyor
              </span>
            </div>
          </div>

          {/* Hypothesis Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {hypothesesInfo.map((hypothesis, index) => (
              <HypothesisResultCard
                key={hypothesis.id}
                hypothesis={hypothesis}
                index={index}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ==================== RECOMMENDATIONS ==================== */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 bg-forest-800/30">
        <div className="container mx-auto">
          <SectionHeader
            icon={Lightbulb}
            badge="Dijital Diyet"
            title="Veriye Dayalı Öneriler"
            subtitle="Araştırma bulgularına göre uygulanabilir aksiyon planı"
            iconColor="text-accent-teal"
          />

          {/* Recommendations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto">
            {recommendations.map((rec, index) => (
              <RecommendationCard
                key={rec.title}
                recommendation={rec}
                index={index}
              />
            ))}
          </div>

          {/* Critical Finding Banner */}
          <div
            className="mt-10 sm:mt-12 max-w-3xl mx-auto animate-fade-up"
            style={{ animationDelay: "400ms" }}
          >
            <div className="results-card bg-gradient-to-r from-amber-500/10 to-red-500/10 border border-amber-500/30 p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <div className="p-3 rounded-xl bg-amber-500/20 flex-shrink-0">
                  <AlertTriangle className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-cream-light font-semibold fluid-base sm:fluid-lg mb-2">
                    Kritik Bulgu
                  </h4>
                  <p className="text-cream-muted fluid-sm leading-relaxed">
                    Günlük ekran süresi{" "}
                    <strong className="text-amber-400">4 saati</strong>{" "}
                    aştığında erteleme keskin biçimde yükseliyor; yüksek FoMO
                    düzeyinde etki daha da güçleniyor. Uyku kalitesinin
                    aracılığı p = .072 ile anlamlı değil, dolaylı etki zayıf
                    kalırken doğrudan dijital obezite etkisi baskın.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== DOWNLOAD SECTION ==================== */}
      <section className="py-12 sm:py-20 px-4 sm:px-6">
        <div className="container mx-auto">
          <div className="max-w-2xl mx-auto">
            <div className="hypothesis-cta animate-fade-up">
              <div className="p-4 rounded-2xl bg-accent-gold/20 w-fit mx-auto mb-6">
                <FileText className="w-10 h-10 text-accent-gold" />
              </div>

              <h2 className="font-heading font-bold text-cream-light fluid-xl sm:fluid-2xl mb-4">
                Raporu İndir
              </h2>

              <p className="text-cream-muted fluid-sm sm:fluid-base mb-8 max-w-lg mx-auto">
                Tüm bulguları içeren detaylı raporu PDF formatında indirin.
                Akademik çalışmalarınızda kaynak olarak kullanabilirsiniz.
              </p>

              <button
                onClick={() => alert("PDF indirme özelliği yakında eklenecek!")}
                className="btn-primary inline-flex items-center gap-2"
              >
                <Download size={18} />
                Raporu İndir (PDF)
              </button>

              <p className="text-cream-muted/60 fluid-xs mt-6">
                Son güncelleme: Aralık 2025
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CTA SECTION ==================== */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 border-t border-cream-dark/20">
        <div className="container mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/hypotheses"
              className="btn-outline inline-flex items-center gap-2"
            >
              <Brain size={18} />
              Hipotezleri İncele
            </Link>
            <Link
              to="/findings"
              className="btn-outline inline-flex items-center gap-2"
            >
              <BarChart3 size={18} />
              Bulgular
            </Link>
            <Link to="/" className="btn-primary inline-flex items-center gap-2">
              Ana Sayfa
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Ellipse Shadow */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <div className="ellipse-shadow" />
      </div>
    </div>
  );
}
