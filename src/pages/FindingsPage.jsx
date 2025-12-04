import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  Clock,
  Brain,
  Smartphone,
  TrendingUp,
  Award,
  BarChart3,
  PieChart as PieChartIcon,
  Info,
  ChevronRight,
  Zap,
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
  Legend,
} from "recharts";
import Navbar from "../components/layout/Navbar";
import { useData } from "../hooks/useData";

/**
 * FindingsPage - Betimsel İstatistikler (Descriptive Statistics)
 *
 * Bu sayfa hipotez testlerinden önce "Kim katıldı?" ve
 * "Genel eğilimler neler?" sorularını yanıtlar.
 *
 * Bölümler:
 * 1. Katılımcı Profili (Demographics)
 * 2. Betimsel İstatistikler (Gauge Cards)
 * 3. En Yaygın 5 Dijital Alışkanlık (Top 5 Items)
 */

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

// Renk paleti
const COLORS = {
  primary: "#3a7a62",
  secondary: "#2dd4bf",
  accent: "#c9a227",
  slate: {
    50: "#f8fafc",
    100: "#f1f5f9",
    200: "#e2e8f0",
    300: "#cbd5e1",
    400: "#94a3b8",
    500: "#64748b",
    600: "#475569",
    700: "#334155",
    800: "#1e293b",
    900: "#0f172a",
  },
  indigo: {
    400: "#818cf8",
    500: "#6366f1",
    600: "#4f46e5",
  },
  teal: {
    400: "#2dd4bf",
    500: "#14b8a6",
    600: "#0d9488",
  },
  amber: {
    400: "#fbbf24",
    500: "#f59e0b",
  },
  rose: {
    400: "#fb7185",
    500: "#f43f5e",
  },
};

// Pie chart için renkler
const PIE_COLORS = ["#6366f1", "#f43f5e"]; // Indigo & Rose
const BAR_COLORS = ["#14b8a6", "#2dd4bf", "#5eead4", "#99f6e4"]; // Teal shades

// Türkiye ortalama ekran süresi (saat)
const TR_AVERAGE_SCREEN_TIME = 4.5;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Ortalama hesaplar
 */
function calculateMean(values) {
  const valid = values.filter((v) => v != null && !isNaN(v));
  if (valid.length === 0) return 0;
  return valid.reduce((sum, val) => sum + val, 0) / valid.length;
}

/**
 * Gauge/Progress için yüzde hesaplar (0-100)
 */
function calculatePercentage(value, max) {
  return Math.min(100, Math.max(0, (value / max) * 100));
}

/**
 * Renk skalası - değere göre yeşilden kırmızıya
 */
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
 * Radial Progress / Gauge Card Component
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
  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="h1-card flex flex-col items-center p-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className={`p-2 rounded-lg ${colors.bg}`}>
          <Icon className={`w-5 h-5 ${colors.text}`} />
        </div>
        <h3 className="text-cream-light font-semibold text-sm">{title}</h3>
      </div>

      {/* Gauge */}
      <div className="relative w-32 h-32 mb-4">
        <svg
          className="w-full h-full transform -rotate-90"
          viewBox="0 0 100 100"
        >
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-forest-700/50"
          />
          {/* Progress circle */}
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
        {/* Center value */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-2xl font-bold font-mono ${colors.text}`}>
            {typeof value === "number" ? value.toFixed(1) : value}
          </span>
          <span className="text-cream-muted text-xs">{unit}</span>
        </div>
      </div>

      {/* Insight text */}
      {insight && (
        <p className="text-cream-muted text-xs text-center leading-relaxed">
          {insight}
        </p>
      )}
    </div>
  );
}

/**
 * Top 5 Item Card
 */
function TopItemCard({ rank, itemCode, itemText, avgScore, maxScore = 5 }) {
  const percentage = (avgScore / maxScore) * 100;
  const colors = getColorByValue(avgScore, maxScore);

  // Rank badge renkleri
  const rankColors = {
    1: "bg-amber-500 text-amber-950",
    2: "bg-slate-300 text-slate-800",
    3: "bg-amber-700 text-amber-100",
    4: "bg-slate-500 text-white",
    5: "bg-slate-600 text-white",
  };

  return (
    <div className="h1-card p-4 hover:bg-forest-700/50 transition-colors">
      <div className="flex items-start gap-4">
        {/* Rank Badge */}
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
            rankColors[rank] || "bg-slate-600 text-white"
          }`}
        >
          #{rank}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Item code */}
          <span className="text-cream-muted text-xs font-mono">{itemCode}</span>

          {/* Item text */}
          <p className="text-cream-light text-sm font-medium mt-1 line-clamp-2">
            {itemText}
          </p>

          {/* Progress bar */}
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-cream-muted text-xs">Ortalama Puan</span>
              <span className={`font-mono font-bold text-sm ${colors.text}`}>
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
 * Section Header Component
 */
function SectionHeader({ icon: Icon, title, subtitle, color = "accent-gold" }) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-2">
        <div className={`p-2 rounded-xl bg-${color}/20`}>
          <Icon className={`w-5 h-5 text-${color}`} />
        </div>
        <h2 className="text-xl md:text-2xl font-heading text-cream-light">
          {title}
        </h2>
      </div>
      {subtitle && <p className="text-cream-muted text-sm ml-12">{subtitle}</p>}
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
      <p className="text-cream-light font-semibold text-sm mb-1">{label}</p>
      {payload.map((entry, index) => (
        <p key={index} className="text-cream-muted text-xs">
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
  const { data, loading, error, stats } = useData();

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

    // ----- 1. Demographics: Gender Distribution -----
    const genderCounts = {};
    data.forEach((d) => {
      const gender = d.cinsiyet || "Bilinmiyor";
      genderCounts[gender] = (genderCounts[gender] || 0) + 1;
    });

    const genderData = Object.entries(genderCounts)
      .filter(([key]) => key !== "Bilinmiyor")
      .map(([name, value]) => ({ name, value }));

    // ----- 2. Demographics: Class Distribution -----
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
      .sort((a, b) => {
        // Sınıf numarasına göre sırala
        const numA = parseInt(a.name);
        const numB = parseInt(b.name);
        return numA - numB;
      });

    // ----- 3. Variable Averages -----
    // Dijital Obezite (normalize edilmiş 1-5 skala)
    const obesityScores = data
      .map((d) => d.total_dijital_obezite)
      .filter((v) => v != null && !isNaN(v));
    const totalObesityMean = calculateMean(obesityScores);
    // 33 madde * 5 = 165 max, normalize et 1-5 skalaya
    const avgDigitalObesity = (totalObesityMean / 33) * 1; // Her madde 1-5, ortalama

    // Akademik Erteleme (normalize edilmiş 1-5 skala)
    const procrastinationScores = data
      .map((d) => d.total_akademik_erteleme)
      .filter((v) => v != null && !isNaN(v));
    const totalProcrastinationMean = calculateMean(procrastinationScores);
    // 19 madde, normalize et
    const avgProcrastination = totalProcrastinationMean / 19;

    // Ekran Süresi (saat)
    const screenTimes = data
      .map((d) => d.ekran_suresi_saat)
      .filter((v) => v != null && !isNaN(v));
    const avgScreenTime = calculateMean(screenTimes);

    // ----- 4. Item Analysis: Top 5 Digital Obesity Items -----
    // Her madde için ortalama hesapla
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

    // Azalan sırada sırala ve ilk 5'i al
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
          <p className="text-cream-muted">Veriler yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen gradient-forest flex items-center justify-center">
        <div className="text-center text-red-400">
          <AlertCircle className="w-12 h-12 mx-auto mb-4" />
          <p>Hata: {error}</p>
        </div>
      </div>
    );
  }

  // Screen time insight
  const screenTimeInsight =
    calculations.avgScreenTime > TR_AVERAGE_SCREEN_TIME
      ? `Türkiye ortalamasının (${TR_AVERAGE_SCREEN_TIME} saat) üzerinde`
      : `Türkiye ortalamasının (${TR_AVERAGE_SCREEN_TIME} saat) altında`;

  // =========================================================================
  // RENDER
  // =========================================================================

  return (
    <div className="min-h-screen gradient-forest">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-24 pb-12 px-4 sm:px-6">
        <div className="container mx-auto">
          {/* Back Button */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-cream-muted hover:text-cream-light transition-colors mb-6"
          >
            <ArrowLeft size={18} />
            <span className="text-sm">Ana Sayfa</span>
          </Link>

          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/20 border border-indigo-500/30 mb-6">
              <BarChart3 className="w-4 h-4 text-indigo-400" />
              <span className="text-indigo-400 font-semibold text-sm">
                Betimsel İstatistikler
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-heading text-cream-light leading-tight mb-4">
              Dijital
              <span className="text-indigo-400"> Demografi</span>
            </h1>

            <p className="text-lg text-cream-muted max-w-2xl mx-auto">
              Araştırmaya katılan üniversite öğrencilerinin profili ve dijital
              alışkanlıklarına genel bakış
            </p>
          </div>
        </div>
      </section>

      {/* Section 1: Katılımcı Profili (Demographics) */}
      <section className="py-12 px-4 sm:px-6">
        <div className="container mx-auto">
          <SectionHeader
            icon={Users}
            title="Katılımcı Profili"
            subtitle="Demografik dağılım ve katılımcı özellikleri"
            color="indigo-400"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gender Pie Chart */}
            <div className="h1-card p-6">
              <div className="flex items-center gap-2 mb-6">
                <PieChartIcon className="w-5 h-5 text-indigo-400" />
                <h3 className="text-cream-light font-semibold">
                  Cinsiyet Dağılımı
                </h3>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={calculations.genderData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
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
                    <span className="text-cream-muted text-sm">
                      {entry.name}:{" "}
                      <span className="font-mono font-bold text-cream-light">
                        {entry.value}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Class Bar Chart */}
            <div className="h1-card p-6">
              <div className="flex items-center gap-2 mb-6">
                <BarChart3 className="w-5 h-5 text-teal-400" />
                <h3 className="text-cream-light font-semibold">Sınıf Düzeyi</h3>
              </div>

              <div className="h-64">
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
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Betimsel İstatistikler (Gauge Cards) */}
      <section className="py-12 px-4 sm:px-6 bg-forest-800/30">
        <div className="container mx-auto">
          <SectionHeader
            icon={TrendingUp}
            title="Betimsel İstatistikler"
            subtitle="Temel değişkenlerin ortalama değerleri"
            color="teal-400"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Dijital Obezite Gauge */}
            <GaugeCard
              title="Ortalama Dijital Obezite"
              value={calculations.avgDigitalObesity}
              maxValue={5}
              unit="/ 5.0"
              icon={Smartphone}
              insight="Yüksek değerler daha fazla dijital bağımlılık gösterir"
            />

            {/* Akademik Erteleme Gauge */}
            <GaugeCard
              title="Ortalama Erteleme"
              value={calculations.avgProcrastination}
              maxValue={5}
              unit="/ 5.0"
              icon={Brain}
              insight="Yüksek değerler daha fazla erteleme davranışı gösterir"
            />

            {/* Ekran Süresi Gauge */}
            <GaugeCard
              title="Ortalama Ekran Süresi"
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
      <section className="py-12 px-4 sm:px-6">
        <div className="container mx-auto">
          <SectionHeader
            icon={Award}
            title="En Yaygın 5 Dijital Alışkanlık"
            subtitle="Öğrencilerin en çok katıldığı dijital obezite maddeleri"
            color="amber-400"
          />

          {/* Info Banner */}
          <div className="h1-card bg-amber-500/10 border border-amber-500/30 p-4 mb-6">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-cream-light text-sm font-medium mb-1">
                  Nasıl Yorumlanır?
                </p>
                <p className="text-cream-muted text-xs leading-relaxed">
                  Bu liste, 1-5 Likert ölçeğinde katılımcıların en yüksek
                  ortalama puan verdiği maddeleri gösterir. Yüksek puan, o
                  davranışın daha yaygın olduğu anlamına gelir.
                </p>
              </div>
            </div>
          </div>

          {/* Top 5 List */}
          <div className="space-y-4">
            {calculations.topItems.map((item, index) => (
              <TopItemCard
                key={item.code}
                rank={index + 1}
                itemCode={item.code.toUpperCase()}
                itemText={item.text}
                avgScore={item.average}
              />
            ))}
          </div>

          {/* No data message */}
          {calculations.topItems.length === 0 && (
            <div className="h1-card p-8 text-center">
              <AlertCircle className="w-12 h-12 text-cream-muted mx-auto mb-4" />
              <p className="text-cream-muted">Henüz yeterli veri bulunmuyor.</p>
            </div>
          )}
        </div>
      </section>

      {/* Data Quality Footer */}
      <section className="py-8 px-4 sm:px-6 border-t border-cream-dark/20">
        <div className="container mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Data Quality Note */}
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-teal-400" />
              <p className="text-cream-muted text-sm">
                Veriler{" "}
                <span className="font-mono font-bold text-cream-light">
                  {calculations.validCount}
                </span>{" "}
                katılımcı üzerinden hesaplanmıştır.
                {stats?.filtered > 0 && (
                  <span className="text-amber-400 ml-1">
                    ({stats.filtered} yanıt dikkat kontrolünde elendi)
                  </span>
                )}
              </p>
            </div>

            {/* Navigation */}
            <Link
              to="/hypotheses"
              className="btn-primary inline-flex items-center gap-2"
            >
              Hipotez Testlerine Git
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
