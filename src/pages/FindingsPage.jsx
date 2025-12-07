import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Clock,
  Brain,
  Smartphone,
  TrendingUp,
  Award,
  BarChart3,
  PieChart as PieChartIcon,
  Info,
  ArrowRight,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Navbar from "../components/layout/Navbar";
import { useDataFetch } from "../hooks";

/**
 * FindingsPage - Betimsel İstatistikler (Descriptive Statistics)
 *
 * Bu sayfa hipotez testlerinden önce "Kim katıldı?" ve
 * "Genel eğilimler neler?" sorularını yanıtlar.
 */

// Visual banner image
const FINDINGS_IMAGE = "/assets/findings/finding.png";

// ============================================================================
// CONSTANTS & MAPPINGS
// ============================================================================

// Dijital Obezite Maddelerinin Kısa Açıklamaları
const DIGITAL_OBESITY_ITEMS = {
  do_1: "Beğeni aldığımda kendimi iyi hissederim",
  do_2: "Kendi paylaşımlarımı beğenirim",
  do_3: "Beğeniler öz saygımı artırır",
  do_4: "Beğenileri takip etmekten hoşlanırım",
  do_5: "Kendi adımı arama motorlarında ararım",
  do_6: "İş bıraktığımda dijital medyada vakit geçiririm",
  do_7: "Paylaştığım fotoğraflara bakmaktan kendimi alamam",
  do_8: "Dijital medyada kendimi iyi hissederim",
  do_9: "Günlük hayatıma rağmen sosyal medyada saatler harcarım",
  do_10: "Uyanır uyanmaz sosyal medyayı kontrol ederim",
  do_11: "Başkalarının ne yaptığını merak ederim",
  do_12: "Sıkıldığımda dijital medyayı kontrol ederim",
  do_13: "Günde 2+ saat dijital medyada harcarım",
  do_14: "Hesabımın hacklenmesi beni tedirgin eder",
  do_15: "Günlük aktiviteleri dijital medya için ertelerim",
  do_16: "Dijital medya süresi azalmalı",
  do_17: "Dijital medya için daha az uyuyabilirim",
  do_18: "Dijital medya olmadan yalnız hissederim",
  do_19_R: "Günlük hayattan uzaklaştırmadan kullanılmalı (R)",
  do_20_R: "Dijital medyada değilken mutlu hissederim (R)",
  do_21: "Başkalarının paylaşımlarını okuyarak uzun zaman harcarım",
  do_22: "Dijital medya sayfalarını sürekli yenilerim",
  do_23: "Bırakmak istememe rağmen bırakamıyorum",
  do_24_R: "İnternete erişemezsem huzursuz hissetmem (R)",
  do_25_R: "Şarj bittiğinde endişelenmem (R)",
  do_26: "Telefonumu kaybetmekten korkarım",
  do_27: "Dijital medya bilgiye kolay erişim sağlar",
  do_28_R: "Boş vaktimi dijital medyada geçirmekten hoşlanmam (R)",
  do_29: "Zaman kavramı olmadan içerik indiririm",
  do_30: "Günlük aktivitelerim dijital medyayı içerir",
  do_31_R: "Giderek daha az içerik tüketiyorum (R)",
  do_32: "İnternetteki bilgileri araştırıp doğrularım",
  do_33: "Hastalıkları internette araştırıp uygularım",
};

// Pie chart için renkler
const PIE_COLORS = ["#6366f1", "#f43f5e"]; // Indigo & Rose
const BAR_COLORS = ["#14b8a6", "#2dd4bf", "#5eead4", "#99f6e4"]; // Teal shades

// Türkiye ortalama ekran süresi (saat)
const TR_AVERAGE_SCREEN_TIME = 4.5;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function calculateMean(values) {
  const valid = values.filter((v) => v != null && !isNaN(v));
  if (valid.length === 0) return 0;
  return valid.reduce((sum, val) => sum + val, 0) / valid.length;
}

function calculatePercentage(value, max) {
  return Math.min(100, Math.max(0, (value / max) * 100));
}

function getColorByValue(value, max, reverse = false) {
  const ratio = value / max;
  const adjusted = reverse ? 1 - ratio : ratio;

  if (adjusted < 0.4)
    return { text: "text-teal-400", bg: "bg-teal-500/20", bar: "#14b8a6" };
  if (adjusted < 0.6)
    return { text: "text-amber-400", bg: "bg-amber-500/20", bar: "#f59e0b" };
  if (adjusted < 0.8)
    return { text: "text-orange-400", bg: "bg-orange-500/20", bar: "#f97316" };
  return { text: "text-rose-400", bg: "bg-rose-500/20", bar: "#f43f5e" };
}

// ============================================================================
// COMPONENTS
// ============================================================================

/**
 * StatCard Component - Hero istatistik kartları (Responsive)
 */
function StatCard({ icon: Icon, value, label, color = "indigo" }) {
  const colorClasses = {
    indigo: "from-indigo-500/20 to-violet-500/20 border-indigo-400/30",
    teal: "from-teal-500/20 to-emerald-500/20 border-teal-400/30",
    amber: "from-amber-500/20 to-orange-500/20 border-amber-400/30",
  };

  const iconColors = {
    indigo: "text-indigo-400",
    teal: "text-teal-400",
    amber: "text-amber-400",
  };

  return (
    <div
      className={`
        relative rounded-xl sm:rounded-2xl
        p-3 sm:p-4 md:p-5
        bg-gradient-to-br ${colorClasses[color]}
        border backdrop-blur-sm
        transition-all duration-300
        hover:scale-[1.02] hover:shadow-lg
      `}
    >
      {/* Mobil: Dikey düzen, Tablet+: Yatay düzen */}
      <div className="flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-3">
        <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-cream-300/10">
          <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${iconColors[color]}`} />
        </div>
        <div className="text-center sm:text-left">
          <p className="font-heading font-bold text-cream-light fluid-xl leading-none">
            {value}
          </p>
          <p className="text-cream-muted fluid-xs mt-0.5">{label}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * GaugeCard Component - Radial progress göstergeleri
 */
function GaugeCard({
  title,
  value,
  maxValue,
  unit,
  icon: Icon,
  insight,
  colorReverse = false,
}) {
  const percentage = calculatePercentage(value, maxValue);
  const colors = getColorByValue(value, maxValue, colorReverse);
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="findings-card flex flex-col items-center p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className={`p-2 rounded-lg ${colors.bg}`}>
          <Icon className={`w-5 h-5 ${colors.text}`} />
        </div>
        <h3 className="text-cream-light font-semibold fluid-sm">{title}</h3>
      </div>

      {/* Gauge */}
      <div className="relative w-28 h-28 sm:w-32 sm:h-32 mb-4">
        <svg
          className="w-full h-full transform -rotate-90"
          viewBox="0 0 100 100"
        >
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-forest-700/50"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={colors.bar}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`fluid-xl font-bold font-mono ${colors.text}`}>
            {typeof value === "number" ? value.toFixed(1) : value}
          </span>
          <span className="text-cream-muted fluid-xs">{unit}</span>
        </div>
      </div>

      {insight && (
        <p className="text-cream-muted fluid-xs text-center leading-relaxed">
          {insight}
        </p>
      )}
    </div>
  );
}

/**
 * TopItemCard Component - Top 5 madde kartı
 */
function TopItemCard({ rank, itemCode, itemText, avgScore, maxScore = 5 }) {
  const percentage = (avgScore / maxScore) * 100;
  const colors = getColorByValue(avgScore, maxScore);

  const rankColors = {
    1: "bg-amber-500 text-amber-950",
    2: "bg-slate-300 text-slate-800",
    3: "bg-amber-700 text-amber-100",
    4: "bg-slate-500 text-white",
    5: "bg-slate-600 text-white",
  };

  return (
    <div className="findings-card p-4 hover:border-cream-300/20 transition-all duration-300">
      <div className="flex items-start gap-4">
        {/* Rank Badge */}
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold fluid-sm flex-shrink-0 ${
            rankColors[rank] || "bg-slate-600 text-white"
          }`}
        >
          #{rank}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <span className="text-cream-muted fluid-xs font-mono">
            {itemCode}
          </span>
          <p className="text-cream-light fluid-sm font-medium mt-1 line-clamp-2">
            {itemText}
          </p>

          {/* Progress bar */}
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-cream-muted fluid-xs">Ortalama Puan</span>
              <span className={`font-mono font-bold fluid-sm ${colors.text}`}>
                {avgScore.toFixed(2)} / {maxScore}
              </span>
            </div>
            <div className="h-2 bg-forest-700/50 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${percentage}%`,
                  backgroundColor: colors.bar,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * SectionHeader Component
 */
function SectionHeader({ icon: Icon, title, subtitle }) {
  return (
    <div className="text-center mb-10 sm:mb-12 animate-fade-up">
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cream-300/10 border border-cream-300/20 mb-4">
        <Icon className="w-4 h-4 text-cream-300" />
        <span className="text-cream-300 font-medium fluid-xs uppercase tracking-wider">
          {subtitle}
        </span>
      </div>
      <h2 className="section-title">{title}</h2>
    </div>
  );
}

/**
 * ChartCard Component - Grafik kartı wrapper
 */
function ChartCard({
  icon: Icon,
  title,
  children,
  iconColor = "text-indigo-400",
}) {
  return (
    <div className="findings-card p-5 sm:p-6">
      <div className="flex items-center gap-2 mb-6">
        <Icon className={`w-5 h-5 ${iconColor}`} />
        <h3 className="text-cream-light font-semibold fluid-base">{title}</h3>
      </div>
      {children}
    </div>
  );
}

/**
 * Custom Tooltip for Charts
 */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-forest-800 border border-cream-dark/20 rounded-lg px-4 py-3 shadow-xl">
      <p className="text-cream-light font-semibold fluid-sm mb-1">{label}</p>
      {payload.map((entry, index) => (
        <p key={index} className="text-cream-muted fluid-xs">
          {entry.name}:{" "}
          <span className="font-mono font-bold text-cream-light">
            {entry.value}
          </span>
        </p>
      ))}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function FindingsPage() {
  const {
    data: responsesData,
    isLoading: loading,
    error,
  } = useDataFetch("responses");

  // Extract raw data array from responses
  const data = responsesData?.data || [];
  const stats = { total: data.length, valid: data.length, filtered: 0 };

  // =========================================================================
  // DATA CALCULATIONS
  // =========================================================================

  const calculations = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        genderData: [],
        classData: [],
        avgDigitalObesity: 0,
        avgProcrastination: 0,
        avgScreenTime: 0,
        topItems: [],
        validCount: 0,
      };
    }

    // Gender Distribution
    const genderCounts = {};
    data.forEach((d) => {
      const gender = d.cinsiyet || "Bilinmiyor";
      genderCounts[gender] = (genderCounts[gender] || 0) + 1;
    });

    const genderData = Object.entries(genderCounts)
      .filter(([key]) => key !== "Bilinmiyor")
      .map(([name, value]) => ({ name, value }));

    // Class Distribution
    const classCounts = {};
    data.forEach((d) => {
      const sinif = d.sinif;
      if (sinif != null) {
        const label = `${sinif}. Sınıf`;
        classCounts[label] = (classCounts[label] || 0) + 1;
      }
    });

    const classData = Object.entries(classCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => parseInt(a.name) - parseInt(b.name));

    // Variable Averages
    const obesityScores = data
      .map((d) => d.total_dijital_obezite)
      .filter((v) => v != null && !isNaN(v));
    const totalObesityMean = calculateMean(obesityScores);
    const avgDigitalObesity = (totalObesityMean / 33) * 1;

    const procrastinationScores = data
      .map((d) => d.total_akademik_erteleme)
      .filter((v) => v != null && !isNaN(v));
    const totalProcrastinationMean = calculateMean(procrastinationScores);
    const avgProcrastination = totalProcrastinationMean / 19;

    const screenTimes = data
      .map((d) => d.ekran_suresi_saat)
      .filter((v) => v != null && !isNaN(v));
    const avgScreenTime = calculateMean(screenTimes);

    // Top 5 Digital Obesity Items
    const itemAverages = [];
    const itemKeys = Object.keys(DIGITAL_OBESITY_ITEMS);

    itemKeys.forEach((itemCode) => {
      const values = data
        .map((d) => d[itemCode])
        .filter((v) => v != null && !isNaN(v));

      if (values.length > 0) {
        const avg = calculateMean(values);
        itemAverages.push({
          code: itemCode,
          text: DIGITAL_OBESITY_ITEMS[itemCode],
          average: avg,
          count: values.length,
        });
      }
    });

    const topItems = itemAverages
      .sort((a, b) => b.average - a.average)
      .slice(0, 5);

    return {
      genderData,
      classData,
      avgDigitalObesity,
      avgProcrastination,
      avgScreenTime,
      topItems,
      validCount: data.length,
    };
  }, [data]);

  // =========================================================================
  // LOADING & ERROR STATES
  // =========================================================================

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

  if (error) {
    return (
      <div className="min-h-screen gradient-forest flex items-center justify-center">
        <div className="text-center text-red-400">
          <AlertCircle className="w-12 h-12 mx-auto mb-4" />
          <p className="fluid-base">Hata: {error}</p>
        </div>
      </div>
    );
  }

  const screenTimeInsight =
    calculations.avgScreenTime > TR_AVERAGE_SCREEN_TIME
      ? `Türkiye ortalamasının (${TR_AVERAGE_SCREEN_TIME} saat) üzerinde`
      : `Türkiye ortalamasının (${TR_AVERAGE_SCREEN_TIME} saat) altında`;

  // =========================================================================
  // RENDER
  // =========================================================================

  return (
    <div className="min-h-screen gradient-forest relative overflow-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="hero-section pt-20 sm:pt-24 lg:pt-28">
        {/* Spotlight Effect */}
        <div className="hero-spotlight" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          {/* Hero Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center py-12 sm:py-16 lg:py-20">
            {/* Left - Text Content */}
            <div className="text-center lg:text-left animate-fade-up">
              <p className="hero-subtitle mb-4">
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  BETİMSEL İSTATİSTİKLER
                </span>
              </p>

              <h1 className="hero-title mb-6">
                ARAŞTIRMA
                <br />
                <span className="text-cream-400">BULGULARI</span>
              </h1>

              <p className="hero-description mb-8 mx-auto lg:mx-0">
                Araştırmaya katılan üniversite öğrencilerinin profili ve dijital
                alışkanlıklarına dair kapsamlı betimsel analiz sonuçları.
              </p>

              {/* Quick Stats - Responsive Grid */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4 w-full max-w-md lg:max-w-xl mx-auto lg:mx-0">
                <StatCard
                  icon={Users}
                  value={calculations.validCount}
                  label="Katılımcı"
                  color="indigo"
                />
                <StatCard
                  icon={Smartphone}
                  value={calculations.avgDigitalObesity.toFixed(1)}
                  label="DO Ort."
                  color="teal"
                />
                <StatCard
                  icon={Clock}
                  value={
                    <>
                      {calculations.avgScreenTime.toFixed(1)}
                      <span className="text-sm sm:text-base font-normal opacity-70 ml-0.5">
                        h
                      </span>
                    </>
                  }
                  label="Ekran"
                  color="amber"
                />
              </div>
            </div>

            {/* Right - Image */}
            <div
              className="flex justify-center lg:justify-end animate-fade-up"
              style={{ animationDelay: "200ms" }}
            >
              <div className="relative">
                {/* Image Backlight */}
                <div className="image-backlight" />

                {/* Main Image */}
                <img
                  src="/assets/findings/finding.png"
                  alt="Araştırma Bulguları"
                  className="
                    relative z-10
                    w-[350px] sm:w-[430px] lg:w-[540px] xl:w-[610px]
                    h-auto
                    drop-shadow-2xl
                    animate-float
                  "
                  onError={(e) => {
                    // Fallback to shared folder
                    e.target.src = "/assets/shared/research.png";
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Katılımcı Profili */}
      <section className="section pb-16 sm:pb-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <SectionHeader
            icon={Users}
            title="Katılımcı Profili"
            subtitle="Demografik Dağılım"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {/* Gender Pie Chart */}
            <ChartCard
              icon={PieChartIcon}
              title="Cinsiyet Dağılımı"
              iconColor="text-indigo-400"
            >
              <div className="h-56 sm:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={calculations.genderData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name} (${(percent * 100).toFixed(0)}%)`
                      }
                      labelLine={{ stroke: "#94a3b8", strokeWidth: 1 }}
                    >
                      {calculations.genderData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={PIE_COLORS[index % PIE_COLORS.length]}
                          stroke="transparent"
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend */}
              <div className="flex justify-center gap-6 mt-4">
                {calculations.genderData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: PIE_COLORS[index % PIE_COLORS.length],
                      }}
                    />
                    <span className="text-cream-muted fluid-sm">
                      {entry.name}:{" "}
                      <span className="font-mono font-bold text-cream-light">
                        {entry.value}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </ChartCard>

            {/* Class Bar Chart */}
            <ChartCard
              icon={BarChart3}
              title="Sınıf Düzeyi Dağılımı"
              iconColor="text-teal-400"
            >
              <div className="h-56 sm:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={calculations.classData} layout="vertical">
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.1)"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      tick={{ fill: "#94a3b8", fontSize: 12 }}
                      axisLine={{ stroke: "rgba(255,255,255,0.2)" }}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tick={{ fill: "#f5f0e6", fontSize: 12 }}
                      axisLine={{ stroke: "rgba(255,255,255,0.2)" }}
                      width={70}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar
                      dataKey="value"
                      name="Katılımcı"
                      radius={[0, 4, 4, 0]}
                      fill="#14b8a6"
                    >
                      {calculations.classData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={BAR_COLORS[index % BAR_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>
        </div>
      </section>

      {/* Section 2: Betimsel İstatistikler (Gauge Cards) */}
      <section className="py-16 sm:py-20 bg-forest-800/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <SectionHeader
            icon={TrendingUp}
            title="Ortalama Değerler"
            subtitle="Betimsel İstatistikler"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <GaugeCard
              title="Dijital Obezite"
              value={calculations.avgDigitalObesity}
              maxValue={5}
              unit="/ 5.0"
              icon={Smartphone}
              insight="Yüksek değerler daha fazla dijital bağımlılık gösterir"
            />

            <GaugeCard
              title="Akademik Erteleme"
              value={calculations.avgProcrastination}
              maxValue={5}
              unit="/ 5.0"
              icon={Brain}
              insight="Yüksek değerler daha fazla erteleme davranışı gösterir"
            />

            <GaugeCard
              title="Ekran Süresi"
              value={calculations.avgScreenTime}
              maxValue={10}
              unit="saat/gün"
              icon={Clock}
              insight={screenTimeInsight}
            />
          </div>
        </div>
      </section>

      {/* Section 3: En Yaygın 5 Dijital Alışkanlık */}
      <section className="section pb-16 sm:pb-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <SectionHeader
            icon={Award}
            title="En Yaygın 5 Dijital Alışkanlık"
            subtitle="Madde Analizi"
          />

          {/* Info Banner */}
          <div className="findings-card bg-amber-500/10 border-amber-500/30 p-4 sm:p-5 mb-8 animate-fade-up">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-cream-light fluid-sm font-medium mb-1">
                  Nasıl Yorumlanır?
                </p>
                <p className="text-cream-muted fluid-xs leading-relaxed">
                  Bu liste, 1-5 Likert ölçeğinde katılımcıların en yüksek
                  ortalama puan verdiği maddeleri gösterir. Yüksek puan, o
                  davranışın daha yaygın olduğu anlamına gelir.
                </p>
              </div>
            </div>
          </div>

          {/* Top 5 List */}
          <div className="grid gap-4">
            {calculations.topItems.map((item, index) => (
              <div
                key={item.code}
                className="animate-fade-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <TopItemCard
                  rank={index + 1}
                  itemCode={item.code.toUpperCase()}
                  itemText={item.text}
                  avgScore={item.average}
                />
              </div>
            ))}
          </div>

          {calculations.topItems.length === 0 && (
            <div className="findings-card p-8 text-center">
              <AlertCircle className="w-12 h-12 text-cream-muted mx-auto mb-4" />
              <p className="text-cream-muted fluid-base">
                Henüz yeterli veri bulunmuyor.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="pb-20 sm:pb-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <div
            className="
              hypothesis-cta animate-fade-up
              flex flex-col items-center
            "
          >
            <Sparkles className="w-8 h-8 text-cream-dark mb-4" />
            <h3
              className="
                font-heading font-bold text-cream-light mb-4
                fluid-2xl sm:fluid-3xl text-center
              "
            >
              Hipotez Testlerine Hazır mısınız?
            </h3>
            <p
              className="
                text-cream-muted mb-8 max-w-xl text-center
                fluid-base
              "
            >
              Betimsel bulgulardan sonra araştırma hipotezlerimizi test edelim.
            </p>

            {/* Data Quality Note */}
            <div className="flex items-center gap-2 mb-6">
              <CheckCircle2 className="w-5 h-5 text-teal-400" />
              <p className="text-cream-muted fluid-sm">
                <span className="font-mono font-bold text-cream-light">
                  {calculations.validCount}
                </span>{" "}
                katılımcı verisi analiz edildi
                {stats?.filtered > 0 && (
                  <span className="text-amber-400 ml-1">
                    ({stats.filtered} yanıt dikkat kontrolünde elendi)
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/hypotheses"
                className="btn-primary inline-flex items-center gap-2"
              >
                Hipotez Testleri
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/results" className="btn-outline">
                Sonuçlar
              </Link>
            </div>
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
