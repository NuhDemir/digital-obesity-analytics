import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Users,
  BarChart3,
  Target,
  TrendingDown,
  CheckCircle2,
  XCircle,
  Award,
  Info,
  BookOpen,
  Lightbulb,
  AlertTriangle,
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
  ErrorBar,
} from "recharts";
import Navbar from "../../../components/layout/Navbar";
import { useData } from "../../../hooks/useData";

// Raporla birebir eşleşen sabit değerler
const GROUPS = {
  low: {
    key: "low",
    label: "Düşük Risk",
    n: 12,
    mean: 2.834,
    sd: 0.462,
    se: 0.133,
    cv: 0.163,
    color: "#22c55e",
  },
  high: {
    key: "high",
    label: "Yüksek Risk",
    n: 225,
    mean: 2.855,
    sd: 0.564,
    se: 0.038,
    cv: 0.198,
    color: "#ef4444",
  },
};

const ANOVA = {
  ssBetween: 0.005,
  dfBetween: 1,
  msBetween: 0.005,
  ssWithin: 73.589,
  dfWithin: 235,
  msWithin: 0.313,
  fValue: 0.016,
  pValue: 0.899,
};

const POST_HOC = { diff: -0.021, se: 0.166, df: 235, t: -0.127, pValue: 0.899 };

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-forest-800/95 backdrop-blur-sm p-4 rounded-lg shadow-xl border border-cream-dark/20">
      <p className="font-medium text-cream-light mb-2">{d.label}</p>
      <div className="space-y-1 text-sm">
        <p className="text-cream-muted">
          Ortalama GPA:{" "}
          <span className="text-accent-gold font-semibold">
            {d.mean.toFixed(3)}
          </span>
        </p>
        <p className="text-cream-muted">
          Standart Sapma:{" "}
          <span className="text-cream-light font-semibold">
            ±{d.sd.toFixed(3)}
          </span>
        </p>
        <p className="text-cream-muted">
          Standart Hata:{" "}
          <span className="text-accent-teal font-semibold">
            ±{d.se.toFixed(3)}
          </span>
        </p>
        <p className="text-cream-muted">n = {d.n}</p>
      </div>
    </div>
  );
}

export function H3DifferenceTestsPage() {
  const { data } = useData();

  const totalN = useMemo(() => {
    const fallback = GROUPS.low.n + GROUPS.high.n;
    if (!Array.isArray(data) || data.length === 0) return fallback;
    return data.length;
  }, [data]);

  const chartData = useMemo(
    () =>
      [GROUPS.low, GROUPS.high].map((g) => ({
        ...g,
        name: g.label,
        errorY: [g.se, g.se],
      })),
    []
  );

  const etaSquared = useMemo(() => {
    const ssTotal = ANOVA.ssBetween + ANOVA.ssWithin;
    return ssTotal === 0 ? 0 : ANOVA.ssBetween / ssTotal;
  }, []);

  const etaPercent = (etaSquared * 100).toFixed(3);
  const imbalanceRatio = Math.round(GROUPS.high.n / GROUPS.low.n);
  const highRiskShare = (
    (GROUPS.high.n / (GROUPS.low.n + GROUPS.high.n)) *
    100
  ).toFixed(1);
  const pDisplay = ANOVA.pValue < 0.001 ? "< 0.001" : ANOVA.pValue.toFixed(3);
  const hypothesisSupported = false;

  return (
    <div className="min-h-screen gradient-forest relative overflow-hidden">
      <Navbar />

      {/* Hero */}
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
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-coral/20 border border-accent-coral/30">
                <span className="text-accent-coral font-semibold">H3</span>
                <span className="text-cream-muted text-sm">
                  Risk Grubu Karşılaştırması
                </span>
              </div>

              <h1 className="fluid-4xl font-heading text-cream-light leading-tight">
                Dijital Obezite Riski
                <br />
                <span className="text-accent-coral">Akademik Başarıyı</span>
                <br />
                Etkiliyor mu?
              </h1>

              <p className="fluid-lg text-cream-muted max-w-2xl">
                Tek yönlü ANOVA, düşük (ort = 2.834) ve yüksek risk (ort =
                2.855) grupları arasında anlamlı fark bulmadı (F = 0.016, p =
                .899). H3 bu örneklemde desteklenmedi.
              </p>

              <div className="flex flex-wrap gap-3">
                <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs font-semibold">
                  DESTEKLENMİYOR
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-200 text-xs font-semibold">
                  n = {totalN}
                </span>
                <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-100 text-xs font-semibold">
                  F = 0.016
                </span>
              </div>
            </div>

            <div className="flex-1 flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute -inset-8 bg-gradient-to-r from-accent-coral/20 via-forest-400/15 to-accent-gold/20 rounded-full blur-3xl opacity-60" />
                <img
                  src="/assets/hypotesis/h3.png"
                  alt="H3 Grup Karşılaştırması"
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
                <span className="text-cream-muted text-sm">F İstatistiği</span>
                <BarChart3 className="w-5 h-5 text-accent-gold" />
              </div>
              <div className="text-4xl font-bold text-accent-gold mb-2">
                0.016
              </div>
              <p className="text-cream-muted text-sm">df (1, 235)</p>
            </div>

            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">p-Değeri</span>
                <Target className="w-5 h-5 text-accent-teal" />
              </div>
              <div className="text-4xl font-bold text-red-400 mb-2">
                {pDisplay}
              </div>
              <p className="text-cream-muted text-sm">
                Anlamlı değil (p {">"} 0.05)
              </p>
            </div>

            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">
                  Etki Büyüklüğü (η²)
                </span>
                <TrendingDown className="w-5 h-5 text-accent-coral" />
              </div>
              <div className="text-4xl font-bold text-cream-light mb-2">
                {etaPercent}%
              </div>
              <p className="text-cream-muted text-sm">Çok küçük etki</p>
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
                DESTEKLENMİYOR
              </div>
              <p className="text-cream-muted text-sm">
                Düşük ve yüksek risk GPA'ları aynı
              </p>
            </div>
          </div>

          {/* Chart & Side Cards */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-12">
            <div className="xl:col-span-2 h1-card">
              <h3 className="fluid-xl font-heading text-cream-light mb-6">
                Risk Grubuna Göre GPA
              </h3>
              <p className="text-cream-muted text-sm mb-6">
                Barlar grup ortalamasını, hata çubukları standart hatayı (SE)
                gösterir.
              </p>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 30, right: 30, bottom: 30, left: 30 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(232,220,196,0.1)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 14, fill: "#e8dcc4" }}
                      stroke="rgba(232,220,196,0.3)"
                      label={{
                        value: "Dijital Obezite Riski",
                        position: "bottom",
                        offset: 10,
                        fill: "#b8a88c",
                        fontSize: 12,
                      }}
                    />
                    <YAxis
                      domain={[2.4, 3.2]}
                      tick={{ fontSize: 12, fill: "#b8a88c" }}
                      stroke="rgba(232,220,196,0.3)"
                      label={{
                        value: "Ortalama GPA",
                        angle: -90,
                        position: "insideLeft",
                        offset: 10,
                        fill: "#b8a88c",
                        fontSize: 12,
                      }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="mean" radius={[8, 8, 0, 0]} maxBarSize={140}>
                      {chartData.map((entry) => (
                        <Cell
                          key={entry.key}
                          fill={entry.color}
                          fillOpacity={0.85}
                        />
                      ))}
                      <ErrorBar
                        dataKey="errorY"
                        stroke="#e8dcc4"
                        strokeWidth={2}
                        width={15}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-6 mt-6">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-500" />
                  <span className="text-cream-muted text-sm">
                    Düşük (n = 12)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-red-500" />
                  <span className="text-cream-muted text-sm">
                    Yüksek (n = 225)
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="h1-card">
                <h4 className="fluid-lg font-heading text-cream-light mb-4">
                  Grup İstatistikleri
                </h4>
                <div className="space-y-4">
                  {[GROUPS.low, GROUPS.high].map((g) => (
                    <div
                      key={g.key}
                      className="p-4 rounded-xl bg-forest-800/50 border border-cream-dark/10"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: g.color }}
                          />
                          <span className="text-cream-light font-medium">
                            {g.label}
                          </span>
                        </div>
                        <span className="text-cream-muted text-sm">
                          n = {g.n}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-cream-muted">GPA: </span>
                          <span className="text-accent-gold font-mono font-semibold">
                            {g.mean.toFixed(3)}
                          </span>
                        </div>
                        <div>
                          <span className="text-cream-muted">SS: </span>
                          <span className="text-cream-light font-mono">
                            ±{g.sd.toFixed(3)}
                          </span>
                        </div>
                        <div>
                          <span className="text-cream-muted">SH: </span>
                          <span className="text-cream-light font-mono">
                            ±{g.se.toFixed(3)}
                          </span>
                        </div>
                        <div>
                          <span className="text-cream-muted">CV: </span>
                          <span className="text-accent-coral font-mono">
                            {g.cv.toFixed(3)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="h1-card">
                <h4 className="fluid-lg font-heading text-cream-light mb-4">
                  İstatistiksel Testler
                </h4>
                <div className="space-y-3 text-sm text-cream-muted">
                  <div className="p-3 rounded-lg bg-forest-800/50 border border-cream-dark/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-cream-light font-medium text-sm">
                        One-Way ANOVA
                      </span>
                      <XCircle className="w-4 h-4 text-red-400" />
                    </div>
                    <p>F(1, 235) = 0.016, p = {pDisplay}</p>
                    <p>SSb = 0.005, SSw = 73.589, MSb = 0.005, MSw = 0.313</p>
                  </div>
                  <div className="p-3 rounded-lg bg-forest-800/50 border border-cream-dark/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-cream-light font-medium text-sm">
                        Post Hoc (Tukey)
                      </span>
                      <XCircle className="w-4 h-4 text-red-400" />
                    </div>
                    <p>1 - 2 farkı = -0.021, SE = 0.166</p>
                    <p>
                      t({POST_HOC.df}) = {POST_HOC.t.toFixed(3)}, p = {pDisplay}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Key Findings */}
          <div className="h1-card mb-12">
            <h3 className="fluid-xl font-heading text-cream-light mb-6 flex items-center gap-3">
              <Award className="w-6 h-6 text-accent-gold" />
              Temel Bulgular
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl bg-forest-800/50 border border-cream-dark/10 text-center">
                <div className="text-3xl font-bold text-accent-gold mb-2">
                  -0.021
                </div>
                <p className="text-cream-muted text-sm">
                  GPA farkı (Düşük - Yüksek)
                </p>
              </div>
              <div className="p-6 rounded-xl bg-forest-800/50 border border-cream-dark/10 text-center">
                <div className="text-3xl font-bold text-cream-light mb-2">
                  %0.7
                </div>
                <p className="text-cream-muted text-sm">
                  Yaklaşık oransal fark
                </p>
              </div>
              <div className="p-6 rounded-xl bg-forest-800/50 border border-cream-dark/10 text-center">
                <div className="text-3xl font-bold text-red-400 mb-2">
                  p = {pDisplay}
                </div>
                <p className="text-cream-muted text-sm">
                  İstatistiksel olarak anlamsız
                </p>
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
                Risk grupları (1 = düşük, 2 = yüksek) GPA ile ANOVA'da
                karşılaştırıldı. Bağımlı değişken: GPA. Araç: JASP 0.16 (ANOVA
                modülü).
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
                Düşük ve yüksek risk grupları neredeyse aynı GPA'ya sahip (2.83
                vs 2.85). Fark şansa bağlanıyor (p = .899); dijital obezite bu
                örneklemde notları düşürmedi.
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
                Dijital obezite yaygın olsa da (katılımcıların %{highRiskShare}
                'i yüksek risk), notlar bu örneklemde etkilenmedi. Muhtemel
                etkenler: fonksiyonel kullanım, not enflasyonu, dengesiz
                örneklem.
              </p>
            </div>
          </div>

          {/* Methodological Note */}
          <div className="h1-card">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-forest-600/50">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
              </div>
              <div className="space-y-3 text-sm text-cream-muted leading-relaxed">
                <h4 className="fluid-lg font-heading text-cream-light">
                  Metodolojik Notlar
                </h4>
                <p>
                  Örneklem dengesiz: düşük risk n = 12, yüksek risk n = 225
                  (yaklaşık 1:{imbalanceRatio}). Katılımcıların %{highRiskShare}
                  'i yüksek riskte; bu dağılım istatistiksel gücü düşürebilir.
                </p>
                <p>
                  Post hoc Tukey: fark = -0.021, SE = 0.166, t = -0.127, p =
                  .899. Anlamlı fark yok, ANOVA ile tutarlı.
                </p>
                <p>
                  Olası sebepler: öz-bildirim GPA'larında not enflasyonu,
                  teknolojinin ders çalışmak için kullanımı (fonksiyonel
                  kullanım) ve küçük düşük-risk grubu.
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-12 pt-8 border-t border-cream-dark/20">
            <Link
              to="/hypotheses/h2"
              className="btn-outline inline-flex items-center gap-2"
            >
              <ArrowLeft size={18} />
              H2: Yordayıcı Analiz
            </Link>
            <Link
              to="/hypotheses/h4"
              className="btn-primary inline-flex items-center gap-2"
            >
              H4: Aracılık Etkisi
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default H3DifferenceTestsPage;
