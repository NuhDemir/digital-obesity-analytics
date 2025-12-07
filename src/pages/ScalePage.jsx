import React, { useState, useMemo } from "react";
import {
  Eye,
  EyeOff,
  BookOpen,
  Brain,
  Moon,
  ChevronDown,
  ChevronUp,
  BarChart3,
  Hash,
  FileText,
  Info,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import Navbar from "../components/layout/Navbar";
import { useDataFetch } from "../hooks";

/**
 * Scale Page - Ölçekler ve Sorular
 *
 * Araştırmada kullanılan tüm ölçek maddelerini listeler ve
 * her madde için yanıt dağılımını görselleştirir.
 *
 * Cache-first: Instant load from localStorage, no network requests
 */

// ============================================================================
// SURVEY SCALES DATA - Tüm ölçek maddeleri
// ============================================================================

const SURVEY_SCALES = [
  {
    id: "digital_obesity",
    title: "Dijital Obezite Ölçeği",
    description:
      "Bireylerin dijital medya kullanım alışkanlıklarını ve bağımlılık düzeylerini ölçen 33 maddelik ölçek.",
    icon: Brain,
    color: "accent-gold",
    bgColor: "bg-accent-gold/20",
    borderColor: "border-accent-gold/30",
    items: [
      {
        code: "do_1",
        text: "Sosyal medyada paylaşımım olumlu bir yorum veya beğeni aldığında kendimi daha iyi hissederim.",
      },
      {
        code: "do_2",
        text: "Sosyal medyadaki kendi paylaşımlarımı beğenirim.",
      },
      {
        code: "do_3",
        text: "Sosyal medyada paylaşımlarım beğenildiğinde bu öz saygımı artırır.",
      },
      {
        code: "do_4",
        text: "Sosyal medyada paylaştığım fotoğrafların aldığı beğenileri takip etmekten hoşlanırım.",
      },
      { code: "do_5", text: "Arama motorlarında kendi adımı aratırım." },
      {
        code: "do_6",
        text: "Bir iş üzerinde çalışmayı bıraktığımda dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmekten hoşlanırım.",
      },
      {
        code: "do_7",
        text: "Sosyal medyada paylaştığım fotoğraflara bakmaktan kendimi alamam.",
      },
      {
        code: "do_8",
        text: "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) bulunduğumda kendimi iyi hissederim.",
      },
      {
        code: "do_9",
        text: "Günlük hayatımı olumsuz etkilemesine rağmen sosyal medyada birkaç saat harcarım.",
      },
      { code: "do_10", text: "Uyanır uyanmaz sosyal medyayı kontrol ederim." },
      {
        code: "do_11",
        text: "Başka insanların sosyal medyada neler yaptığını merak ederim.",
      },
      {
        code: "do_12",
        text: "Ne zaman sıkılsam dijital medyayı (sosyal medya, e-ticaret siteleri, web siteleri vb.) kontrol ederim.",
      },
      {
        code: "do_13",
        text: "Günde 2 saatten fazla vaktimi dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) harcarım.",
      },
      {
        code: "do_14",
        text: "Sosyal medya hesabımın hacklenebileceği fikri beni tedirgin eder.",
      },
      {
        code: "do_15",
        text: "Günlük aktiviteleri yerine getirmek için dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.) kullanımını ertelerim.",
      },
      {
        code: "do_16",
        text: "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) geçirilen süre bir önceki seferden daha az olmalıdır.",
      },
      {
        code: "do_17",
        text: "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmek için daha az uyuyabilirim.",
      },
      {
        code: "do_18",
        text: "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.) olmadan kendimi yalnız hissederim.",
      },
      {
        code: "do_19",
        text: "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.), kişiyi günlük hayattan uzaklaştırmadan kullanılmalıdır.",
      },
      {
        code: "do_20",
        text: "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmediğimde mutlu hissederim.",
      },
      {
        code: "do_21",
        text: "Sosyal medyada başkalarının paylaşımlarını okuyarak uzun zaman harcarım.",
      },
      {
        code: "do_22",
        text: "Dijital medya sayfalarını (sosyal medya, e-ticaret siteleri, web siteleri vb.) sürekli yenilerim.",
      },
      {
        code: "do_23",
        text: "Dijital medyayı (sosyal medya, e-ticaret siteleri, web siteleri vb.) kullanmayı bırakmak istememe rağmen bırakamıyorum.",
      },
      {
        code: "do_24",
        text: "İnternete erişemezsem (yavaş bağlantı, kesinti vb.) huzursuz hissetmem.",
      },
      {
        code: "do_25",
        text: "Dijital cihazların (telefon, bilgisayar, tablet vb.) şarjı bittiğinde endişelenmem.",
      },
      { code: "do_26", text: "Akıllı telefonumu kaybetmekten korkarım." },
      {
        code: "do_27",
        text: "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.) bilgiye daha kolay ve hızlı erişim sağlar.",
      },
      {
        code: "do_28",
        text: "Boş vaktimi dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) geçirmekten hoşlanmam.",
      },
      {
        code: "do_29",
        text: "Zaman kavramını umursamadan dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) çok fazla içerik indiririm.",
      },
      {
        code: "do_30",
        text: "Günlük aktivitelerimin çoğu dijital medyayı (sosyal medya, e-ticaret siteleri, web siteleri vb.) içerir.",
      },
      {
        code: "do_31",
        text: "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) giderek daha az içerik tüketiyorum.",
      },
      {
        code: "do_32",
        text: "İnternette duyduğum bilgileri araştırır ve doğruluğunu teyit ederim.",
      },
      {
        code: "do_33",
        text: "Hasta olduğumu düşündüğümde, hastalığı internette araştırır ve internetten öğrendiğim bilgileri uygularım.",
      },
    ],
  },
  {
    id: "academic_procrastination",
    title: "Akademik Erteleme (Sorumsuzluk) Ölçeği",
    description:
      "Öğrencilerin akademik görevlerini erteleme eğilimlerini ölçen 19 maddelik ölçek.",
    icon: BookOpen,
    color: "accent-teal",
    bgColor: "bg-accent-teal/20",
    borderColor: "border-accent-teal/30",
    items: [
      {
        code: "ae_1",
        text: "Daha önemli bir işim olmamasına rağmen gereksiz yere akademik görevlerimi ertelerim.",
      },
      {
        code: "ae_2",
        text: "Plansız biri olduğum için akademik görevlerimi yapmayı son anlara kadar ertelerim.",
      },
      {
        code: "ae_3",
        text: "Çalışma motivasyonum düşük olduğu için ödev yapma ve sınavlara hazırlanma gibi görevlerimi yapmayı ertelerim.",
      },
      {
        code: "ae_4",
        text: "Gereksiz mazeretlerle sınavlara hazırlanmayı son güne kadar geciktiririm.",
      },
      {
        code: "ae_5",
        text: "Beni harekete geçirecek güç olmadığı için akademik görevlerimi yapmayı, başka güne ertelerim.",
      },
      {
        code: "ae_6",
        text: "İşlerimi öncelik sırasına göre belirlemediğim için akademik görevlerimi yapmayı son güne bırakırım.",
      },
      {
        code: "ae_7",
        text: "Ödev teslim tarihinin yaklaşmasına rağmen ödevlerimi yapma isteğim olmuyor.",
      },
      {
        code: "ae_8",
        text: "Akademik görevlerimi yapma isteğim olmadığı için onları yapmayı son anlara bırakırım.",
      },
      {
        code: "ae_9",
        text: "Vicdan azabı çeksem de zamanımın çoğunu ders çalışmak yerine keyif verici aktivitelerle geçiririm.",
      },
      {
        code: "ae_10",
        text: "Yetersiz güdülenmeden dolayı sınavlara son günlerde çalışırım.",
      },
      {
        code: "ae_11",
        text: "Kendime bu kez ders çalışmaya başlayacağım deyip de yine ders çalışmayan biriyim.",
      },
      { code: "ae_12", text: "Ben bir zaman israfçısıyım." },
      {
        code: "ae_13",
        text: "Çokça çaba harcattıran akademik görevleri yapmayı, son ana bırakırım.",
      },
      {
        code: "ae_14",
        text: "Sosyal aktivitelere (film izlemek, gezmek, oyun oynamak vb.) bolca zaman ayırdığım için akademik görevlerimi yapmayı son ana bırakırım.",
      },
      {
        code: "ae_15",
        text: "Önemli akademik görevlerimi bile son anlarda yaparım.",
      },
      {
        code: "ae_16",
        text: "Akademik görevlerimi yapmaya başladığımda, kendimi motive edemem.",
      },
      {
        code: "ae_17",
        text: "Başarısız olma kaygısından dolayı ders çalışma ya da sınavlara hazırlanma gibi sorumluluklarımı yapmayı geciktiririm.",
      },
      {
        code: "ae_18",
        text: "Sadece ders çalışmaya başlamak bile uzun zamanımı alır.",
      },
      {
        code: "ae_19",
        text: "Akademik görevlere ne kadar zaman ayıracağımı önceden planlarım.",
      },
    ],
  },
  {
    id: "sleep_quality",
    title: "Uyku Kalitesi Ölçeği",
    description:
      "Katılımcıların uyku alışkanlıklarını ve kalitesini değerlendiren 5 maddelik ölçek.",
    icon: Moon,
    color: "purple-400",
    bgColor: "bg-purple-500/20",
    borderColor: "border-purple-500/30",
    items: [
      {
        code: "uyku_yatis",
        text: "Geçen ay geceleri genellikle ne zaman yattınız?",
        type: "time",
      },
      {
        code: "uyku_dalma",
        text: "Geçen ay geceleri uykuya dalmanız genellikle ne kadar zaman aldı?",
        type: "duration",
      },
      {
        code: "uyku_kalkis",
        text: "Geçen ay sabahları genellikle ne zaman kalktınız?",
        type: "time",
      },
      {
        code: "uyku_suresi",
        text: "Geçen ay, geceleri kaç saat gerçekten uyudunuz?",
        type: "hours",
      },
      {
        code: "uyku_kalitesi",
        text: "Geçen ay, uyku kalitenizi tümüyle nasıl değerlendirebilirsiniz?",
        type: "quality",
      },
    ],
  },
];

// Likert yanıt etiketleri
const LIKERT_LABELS = [
  "Kesinlikle Katılmıyorum",
  "Katılmıyorum",
  "Kararsızım",
  "Katılıyorum",
  "Kesinlikle Katılıyorum",
];

const LIKERT_SHORT = ["1", "2", "3", "4", "5"];

// Bar renkleri
const BAR_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#10b981"];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function calculateItemStats(data, itemCode) {
  if (!data || data.length === 0) return null;

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let validCount = 0;
  let sum = 0;

  data.forEach((response) => {
    const value = response[itemCode];
    if (value >= 1 && value <= 5) {
      distribution[value]++;
      validCount++;
      sum += value;
    }
  });

  if (validCount === 0) return null;

  const mean = sum / validCount;
  const chartData = LIKERT_LABELS.map((label, index) => ({
    name: LIKERT_SHORT[index],
    fullName: label,
    count: distribution[index + 1],
    percentage: Math.round((distribution[index + 1] / validCount) * 100),
  }));

  return {
    distribution,
    validCount,
    mean: mean.toFixed(2),
    chartData,
  };
}

// ============================================================================
// COMPONENTS
// ============================================================================

// Item Stats Chart Component
function ItemStatsChart({ stats }) {
  if (!stats) {
    return (
      <div className="text-center py-8 text-cream-muted">
        <Info className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>Bu madde için veri bulunamadı.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats Summary */}
      <div className="flex flex-wrap gap-4 text-sm">
        <div className="px-3 py-1 rounded-lg bg-forest-800/50 border border-cream-dark/10">
          <span className="text-cream-muted">Yanıt Sayısı: </span>
          <span className="text-cream-light font-semibold">
            {stats.validCount}
          </span>
        </div>
        <div className="px-3 py-1 rounded-lg bg-forest-800/50 border border-cream-dark/10">
          <span className="text-cream-muted">Ortalama: </span>
          <span className="text-cream-light font-semibold">{stats.mean}</span>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={stats.chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#374151"
              opacity={0.3}
            />
            <XAxis
              dataKey="fullName"
              tick={{ fill: "#9ca3af", fontSize: 10 }}
              angle={-45}
              textAnchor="end"
              height={80}
              interval={0}
            />
            <YAxis
              tick={{ fill: "#9ca3af", fontSize: 12 }}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1f2937",
                border: "1px solid #374151",
                borderRadius: "8px",
              }}
              labelStyle={{ color: "#f3f4f6" }}
              formatter={(value, name, props) => [
                `${props.payload.count} kişi (${value}%)`,
                "Yanıt",
              ]}
            />
            <Bar dataKey="percentage" radius={[4, 4, 0, 0]}>
              {stats.chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={BAR_COLORS[index]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-3 text-xs">
        {LIKERT_LABELS.map((label, index) => (
          <div key={label} className="flex items-center gap-1">
            <div
              className="w-3 h-3 rounded"
              style={{ backgroundColor: BAR_COLORS[index] }}
            />
            <span className="text-cream-muted">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Scale Item Row Component
function ScaleItemRow({ item, index, data }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const stats = useMemo(() => {
    if (!isExpanded) return null;
    return calculateItemStats(data, item.code);
  }, [data, item.code, isExpanded]);

  const isLikertScale = !item.type; // Uyku soruları farklı tip

  return (
    <div className="border-b border-cream-dark/10 last:border-b-0">
      {/* Item Header */}
      <div
        className={`flex items-start gap-4 p-4 cursor-pointer hover:bg-forest-700/30 transition-colors ${
          isExpanded ? "bg-forest-700/20" : ""
        }`}
        onClick={() => isLikertScale && setIsExpanded(!isExpanded)}
      >
        {/* Index Badge */}
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-forest-800/50 border border-cream-dark/20 flex items-center justify-center">
          <span className="text-cream-muted text-sm font-mono">
            {index + 1}
          </span>
        </div>

        {/* Question Text */}
        <div className="flex-1 min-w-0">
          <p className="text-cream-light text-sm leading-relaxed">
            {item.text}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-forest-800/50 border border-cream-dark/20 text-cream-muted text-xs font-mono">
              {item.code}
            </span>
            {item.type && (
              <span className="px-2 py-0.5 rounded bg-purple-500/20 border border-purple-500/30 text-purple-400 text-xs">
                {item.type === "time" && "Saat"}
                {item.type === "duration" && "Süre"}
                {item.type === "hours" && "Saat"}
                {item.type === "quality" && "Kalite"}
              </span>
            )}
          </div>
        </div>

        {/* Action Button */}
        {isLikertScale && (
          <button
            className={`flex-shrink-0 p-2 rounded-lg transition-all ${
              isExpanded
                ? "bg-accent-gold/20 text-accent-gold"
                : "bg-forest-800/50 text-cream-muted hover:text-cream-light hover:bg-forest-700/50"
            }`}
          >
            {isExpanded ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>

      {/* Expanded Stats */}
      {isExpanded && isLikertScale && (
        <div className="px-4 pb-4 animate-fade-in">
          <div className="ml-12 p-4 rounded-xl bg-forest-800/30 border border-cream-dark/10">
            <h4 className="text-cream-light font-medium mb-4 flex items-center gap-2">
              <BarChart3 size={16} className="text-accent-gold" />
              Yanıt Dağılımı
            </h4>
            <ItemStatsChart stats={stats} />
          </div>
        </div>
      )}
    </div>
  );
}

// Scale Section Component
function ScaleSection({ scale, data, isActive, onToggle }) {
  const Icon = scale.icon;

  return (
    <div className="h1-card overflow-hidden">
      {/* Section Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-6 hover:bg-forest-700/20 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${scale.bgColor}`}>
            <Icon className={`w-6 h-6 text-${scale.color}`} />
          </div>
          <div className="text-left">
            <h3 className="text-cream-light font-heading text-lg">
              {scale.title}
            </h3>
            <p className="text-cream-muted text-sm">
              {scale.items.length} madde
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${scale.bgColor} text-${scale.color} border ${scale.borderColor}`}
          >
            {scale.id === "digital_obesity" && "DO"}
            {scale.id === "academic_procrastination" && "AE"}
            {scale.id === "sleep_quality" && "UK"}
          </span>
          {isActive ? (
            <ChevronUp className="w-5 h-5 text-cream-muted" />
          ) : (
            <ChevronDown className="w-5 h-5 text-cream-muted" />
          )}
        </div>
      </button>

      {/* Section Content */}
      {isActive && (
        <div className="border-t border-cream-dark/10 animate-fade-in">
          {/* Description */}
          <div className="px-6 py-4 bg-forest-800/20">
            <p className="text-cream-muted text-sm">{scale.description}</p>
          </div>

          {/* Items List */}
          <div className="divide-y divide-cream-dark/10">
            {scale.items.map((item, index) => (
              <ScaleItemRow
                key={item.code}
                item={item}
                index={index}
                data={data}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function ScalePage() {
  const {
    data: responsesData,
    isLoading: loading,
    error,
  } = useDataFetch("responses");
  const [activeScales, setActiveScales] = useState(["digital_obesity"]);

  // Extract raw data array from responses
  const data = responsesData?.data || [];

  const toggleScale = (scaleId) => {
    setActiveScales((prev) =>
      prev.includes(scaleId)
        ? prev.filter((id) => id !== scaleId)
        : [...prev, scaleId]
    );
  };

  // Toplam madde sayısı
  const totalItems = SURVEY_SCALES.reduce(
    (sum, scale) => sum + scale.items.length,
    0
  );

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

  return (
    <div className="min-h-screen gradient-forest relative overflow-hidden">
      <Navbar />

      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-96 h-96 bg-accent-gold/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-72 h-72 bg-accent-teal/5 rounded-full blur-3xl" />
      </div>

      {/* Main Content */}
      <section className="relative z-10 pt-28 pb-16 px-4 sm:px-6">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-forest-700/50 border border-cream-dark/20 mb-6 animate-fade-in">
              <FileText className="w-4 h-4 text-accent-gold" />
              <span className="text-cream-muted text-sm">
                Araştırma Araçları
              </span>
            </div>

            <h1 className="fluid-3xl font-heading text-cream-light leading-tight mb-4 animate-fade-in">
              Kullanılan Ölçekler ve
              <br />
              <span className="text-accent-gold">Madde Analizi</span>
            </h1>

            <p className="fluid-base text-cream-muted max-w-2xl mx-auto animate-fade-in">
              Araştırmada kullanılan tüm ölçek maddeleri ve her madde için yanıt
              dağılımları. Maddelere tıklayarak detaylı istatistikleri
              görüntüleyebilirsiniz.
            </p>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="h1-card text-center py-4">
              <div className="text-2xl font-heading text-accent-gold mb-1">
                {SURVEY_SCALES.length}
              </div>
              <p className="text-cream-muted text-xs">Ölçek</p>
            </div>
            <div className="h1-card text-center py-4">
              <div className="text-2xl font-heading text-accent-teal mb-1">
                {totalItems}
              </div>
              <p className="text-cream-muted text-xs">Toplam Madde</p>
            </div>
            <div className="h1-card text-center py-4">
              <div className="text-2xl font-heading text-purple-400 mb-1">
                {data?.length || 0}
              </div>
              <p className="text-cream-muted text-xs">Katılımcı</p>
            </div>
          </div>

          {/* How to Use Info */}
          <div className="h1-card bg-gradient-to-r from-accent-gold/5 to-accent-teal/5 border border-accent-gold/20 mb-8">
            <div className="flex items-start gap-4 p-4">
              <div className="p-2 rounded-lg bg-accent-gold/20">
                <Info className="w-5 h-5 text-accent-gold" />
              </div>
              <div>
                <h4 className="text-cream-light font-medium mb-1">
                  Nasıl Kullanılır?
                </h4>
                <p className="text-cream-muted text-sm">
                  Her ölçek başlığına tıklayarak maddeleri görüntüleyin.
                  Maddelerin yanındaki{" "}
                  <Eye className="inline w-4 h-4 text-cream-muted" /> ikonuna
                  tıklayarak yanıt dağılımını gösteren grafikleri açabilirsiniz.
                </p>
              </div>
            </div>
          </div>

          {/* Scale Sections */}
          <div className="space-y-4">
            {SURVEY_SCALES.map((scale) => (
              <ScaleSection
                key={scale.id}
                scale={scale}
                data={data}
                isActive={activeScales.includes(scale.id)}
                onToggle={() => toggleScale(scale.id)}
              />
            ))}
          </div>

          {/* Data Quality Note */}
          <div className="mt-8 text-center">
            <p className="text-cream-muted/60 text-sm">
              Veriler{" "}
              <span className="text-cream-muted">{data?.length || 0}</span>{" "}
              katılımcı üzerinden hesaplanmıştır. Dikkat kontrolünden geçen
              yanıtlar dahil edilmiştir.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
