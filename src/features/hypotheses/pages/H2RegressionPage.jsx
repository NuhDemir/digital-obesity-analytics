import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  TrendingUp,
  Users,
  BarChart3,
  CheckCircle2,
  XCircle,
  Info,
  BookOpen,
  Target,
  Lightbulb,
  Layers,
  Zap,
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
  ReferenceLine,
} from "recharts";
import Navbar from "../../../components/layout/Navbar";
import { useData } from "../../../hooks/useData";

// Gerçek rapor değerleri (fallback)
const FALLBACK_MODEL = {
  r: 0.505,
  rSquared: 0.255,
  adjR2: 0.239,
  rmse: 0.76,
  fValue: 16.15,
  pValue: 0.001,
  n: 242,
};

const FALLBACK_COEFFICIENTS = [
  {
    key: "sub_dependency",
    name: "Bağımlılık",
    beta: 0.328,
    tValue: 4.083,
    pValue: 0.001,
    isSignificant: true,
    color: "#c9a227",
  },
  {
    key: "sub_ego",
    name: "Ego Sörfü",
    beta: 0.161,
    tValue: 2.03,
    pValue: 0.044,
    isSignificant: true,
    color: "#2dd4bf",
  },
  {
    key: "sub_accessibility",
    name: "Erişilebilirlik",
    beta: 0.095,
    tValue: 1.648,
    pValue: 0.101,
    isSignificant: false,
    color: "#fb7185",
  },
  {
    key: "sub_reference",
    name: "Referans",
    beta: 0.084,
    tValue: 1.255,
    pValue: 0.211,
    isSignificant: false,
    color: "#60a5fa",
  },
  {
    key: "sub_content",
    name: "İçerik Yüklemesi",
    beta: -0.035,
    tValue: -0.518,
    pValue: 0.605,
    isSignificant: false,
    color: "#a78bfa",
  },
];

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0]?.payload;
  if (!d || typeof d.beta !== "number") return null;

  return (
    <div className="bg-forest-800/95 backdrop-blur-sm p-4 rounded-lg shadow-xl border border-cream-dark/20">
      <p className="font-medium text-cream-light mb-2">{d.name}</p>
      <div className="space-y-1 text-sm">
        <p className="text-cream-muted">
          β ={" "}
          <span className="text-accent-gold font-semibold">
            {d.beta.toFixed(3)}
          </span>
        </p>
        <p className="text-cream-muted">
          t ={" "}
          <span className="text-cream-light font-semibold">
            {d.tValue?.toFixed(3)}
          </span>
        </p>
        <p className="text-cream-muted">
          p ={" "}
          <span className="text-accent-teal font-semibold">
            {d.pValue < 0.001 ? "< 0.001" : d.pValue.toFixed(3)}
          </span>
        </p>
        <p className={d.isSignificant ? "text-green-400" : "text-red-400"}>
          {d.isSignificant ? "✓ Anlamlı" : "✗ Anlamsız"}
        </p>
      </div>
    </div>
  );
}

export function H2RegressionPage() {
  const { data, loading, error } = useData();

  const surveyData = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
    ? data.data
    : [];

  const nValue = surveyData.length > 0 ? surveyData.length : FALLBACK_MODEL.n;

  // Şimdilik gerçek çoklu regresyon katsayılarını rapordan kullanıyoruz; veri gelirse ileride modele entegre edilebilir.
  const chartData = useMemo(() => {
    return FALLBACK_COEFFICIENTS.map((c) => ({
      ...c,
      betaAbs: Math.abs(c.beta),
    })).sort((a, b) => Math.abs(b.beta) - Math.abs(a.beta));
  }, []);

  const topPredictor = chartData[0];
  const model = FALLBACK_MODEL;

  const hypothesisSupported = false; // kısmen kabul → tam destek değil
  const hypothesisLabel = "KISMEN KABUL";

  const pDisplay = model.pValue < 0.001 ? "< 0.001" : model.pValue.toFixed(3);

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
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-teal/20 border border-accent-teal/30">
                <span className="text-accent-teal font-semibold">H2</span>
                <span className="text-cream-muted text-sm">
                  Yordayıcı Analiz
                </span>
              </div>

              <h1 className="fluid-4xl font-heading text-cream-light leading-tight">
                Dijital Obezite Alt Boyutlarının
                <br />
                <span className="text-accent-teal">Akademik Ertelemeyi</span>
                <br />
                Yordama Gücü
              </h1>

              <p className="fluid-lg text-cream-muted max-w-2xl">
                Çoklu doğrusal regresyon, ertelemedeki varyansın %25.5'inin alt
                boyutlarla açıklandığını gösteriyor (R² = .255, p {"<"} .001).
                En güçlü yordayıcı “Bağımlılık”, “Ego Sörfü” ise beklenenden
                zayıf.
              </p>

              <div className="flex flex-wrap gap-3">
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-200 text-xs font-semibold">
                  {hypothesisLabel}
                </span>
                <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs font-semibold">
                  n = {nValue}
                </span>
                <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-100 text-xs font-semibold">
                  R² = {model.rSquared.toFixed(3)}
                </span>
              </div>
            </div>

            <div className="flex-1 flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute -inset-8 bg-gradient-to-r from-accent-teal/20 via-forest-400/15 to-accent-gold/20 rounded-full blur-3xl opacity-60" />
                <img
                  src="/assets/hypotesis/h2.png"
                  alt="H2 Regresyon Analizi"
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
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">Model Özeti</span>
                <BarChart3 className="w-5 h-5 text-accent-gold" />
              </div>
              <div className="text-3xl font-bold text-cream-light mb-1">
                R² = {model.rSquared.toFixed(3)}
              </div>
              <p className="text-cream-muted text-sm">
                F = {model.fValue.toFixed(2)}, p {pDisplay}
              </p>
            </div>

            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  En Güçlü Yordayıcı
                </span>
                <Zap className="w-5 h-5 text-accent-gold" />
              </div>
              <div className="text-2xl font-bold text-accent-gold mb-1">
                {topPredictor?.name}
              </div>
              <p className="text-cream-muted text-sm">
                β = {topPredictor?.beta.toFixed(3)}
              </p>
            </div>

            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  Ego Sörfü Etkisi
                </span>
                <Target className="w-5 h-5 text-accent-teal" />
              </div>
              <div className="text-2xl font-bold text-accent-teal mb-1">
                β = 0.161
              </div>
              <p className="text-cream-muted text-sm">
                p = 0.044 (zayıf ama anlamlı)
              </p>
            </div>

            <div
              className={`h1-stat-card ${
                hypothesisSupported
                  ? "ring-2 ring-green-500/50"
                  : "ring-2 ring-amber-500/50"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">Hipotez Sonucu</span>
                {hypothesisSupported ? (
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-amber-400" />
                )}
              </div>
              <div
                className={`text-2xl font-bold mb-1 ${
                  hypothesisSupported ? "text-green-400" : "text-amber-300"
                }`}
              >
                {hypothesisLabel}
              </div>
              <p className="text-cream-muted text-sm">
                Bağımlılık güçlü, Ego Sörfü beklenenden zayıf
              </p>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-12">
            <div className="xl:col-span-2 h1-card">
              <h3 className="fluid-xl font-heading text-cream-light mb-6">
                Alt Boyutların Yordama Gücü
              </h3>
              <p className="text-cream-muted text-sm mb-6">
                Standartlaştırılmış beta katsayıları (β). Sıfır çizgisi üzerinde
                pozitif, altında negatif etkiyi gösterir.
              </p>
              <div className="h-[420px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 20, right: 20, bottom: 20, left: 140 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(232,220,196,0.1)"
                      horizontal
                      vertical={false}
                    />
                    <XAxis
                      type="number"
                      domain={[-0.4, 0.4]}
                      tick={{ fontSize: 12, fill: "#b8a88c" }}
                      stroke="rgba(232,220,196,0.3)"
                      tickFormatter={(v) => v.toFixed(2)}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tick={{ fontSize: 13, fill: "#e8dcc4" }}
                      stroke="rgba(232,220,196,0.3)"
                      width={130}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine x={0} stroke="rgba(232,220,196,0.4)" />
                    <Bar dataKey="beta" radius={[0, 8, 8, 0]}>
                      {chartData.map((entry, idx) => (
                        <Cell
                          key={entry.key}
                          fill={entry.color}
                          fillOpacity={entry.isSignificant ? 0.95 : 0.45}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-cream-muted mt-4 text-center">
                Altın çizgi: β = 0 referansı; pozitif değerler ertelemeyi
                artırır.
              </p>
            </div>

            <div className="space-y-6">
              <div className="h1-card">
                <h4 className="fluid-lg font-heading text-cream-light mb-3">
                  Model Özeti
                </h4>
                <div className="grid grid-cols-2 gap-3 text-sm text-cream-muted">
                  <div className="p-3 rounded-lg bg-forest-800/50 border border-cream-dark/10">
                    <p className="text-cream-light font-semibold">R = 0.505</p>
                    <p>R² = 0.255</p>
                    <p>Adj. R² = 0.239</p>
                  </div>
                  <div className="p-3 rounded-lg bg-forest-800/50 border border-cream-dark/10">
                    <p className="text-cream-light font-semibold">
                      F(5, {Math.max(nValue - 6, 0)}) = 16.15
                    </p>
                    <p>p {pDisplay}</p>
                    <p>RMSE = 0.760</p>
                  </div>
                </div>
                <p className="text-cream-muted text-sm mt-3">
                  Model erteleme varyansının %25.5'ini açıklıyor; sosyal
                  bilimler için orta düzey bir etki.
                </p>
              </div>

              <div className="h1-card">
                <h4 className="fluid-lg font-heading text-cream-light mb-3">
                  Katsayı Özeti
                </h4>
                <div className="space-y-3 text-sm text-cream-muted">
                  <p>Bağımlılık (β = 0.328, p {"<"} 0.001) en güçlü etki.</p>
                  <p>Ego Sörfü (β = 0.161, p = 0.044) zayıf ama anlamlı.</p>
                  <p>
                    Erişilebilirlik, İçerik, Referans: p {">"} 0.05 →
                    istatistiksel olarak anlamsız.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-gold/20">
                  <BookOpen className="w-6 h-6 text-accent-gold" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Yöntem
                </h4>
              </div>
              <p className="text-cream-muted text-sm leading-relaxed">
                Çoklu doğrusal regresyon, bağımlı değişkendeki (akademik
                erteleme) varyansın ne kadarının beş alt boyutla açıklandığını
                ölçer. Enter yöntemiyle tüm yordayıcılar aynı anda modele
                girilmiştir.
              </p>
            </div>

            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-teal/20">
                  <Lightbulb className="w-6 h-6 text-accent-teal" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Yorum
                </h4>
              </div>
              <p className="text-cream-muted text-sm leading-relaxed">
                Bağımlılık açık ara önde; Ego Sörfü ikinci ama beklenenden
                zayıf. Diğer alt boyutlar ertelemeyi anlamlı düzeyde artırmıyor
                (p {">"} 0.05).
              </p>
            </div>

            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-coral/20">
                  <Info className="w-6 h-6 text-accent-coral" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Pratik Anlam
                </h4>
              </div>
              <p className="text-cream-muted text-sm leading-relaxed">
                Ertelemenin başlıca tetikleyicisi "yoksunluk" (bağımlılık).
                Müdahale önerisi: dijital detoks ve bağımlılık yönetimi; egoya
                odaklanmak ikincil önemde.
              </p>
            </div>
          </div>

          {/* Methodology Note */}
          <div className="h1-card">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-forest-600/50">
                <BookOpen className="w-6 h-6 text-cream-light" />
              </div>
              <div>
                <h4 className="fluid-lg font-heading text-cream-light mb-2">
                  Metodolojik Not
                </h4>
                <p className="text-cream-muted text-sm leading-relaxed">
                  Bağımlı değişken: Toplam Akademik Erteleme. Yordayıcılar: Ego
                  Sörfü, Bağımlılık, Erişilebilirlik, İçerik Yüklemesi,
                  Referans. Analiz aracı: JASP (Regression → Linear Regression),
                  enter metodu; p {"<"} 0.05 anlamlılık eşiği.
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-12 pt-8 border-t border-cream-dark/20">
            <Link
              to="/hypotheses/h1"
              className="btn-outline inline-flex items-center gap-2"
            >
              <ArrowLeft size={18} />
              H1: Temel Korelasyon
            </Link>
            <Link
              to="/hypotheses/h3"
              className="btn-primary inline-flex items-center gap-2"
            >
              H3: Grup Karşılaştırması
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default H2RegressionPage;
