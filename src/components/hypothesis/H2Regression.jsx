import React, { useMemo } from "react";
import { useDataFetch } from "../../hooks";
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
  LabelList,
} from "recharts";
import {
  AlertTriangle,
  TrendingUp,
  CheckCircle,
  Info,
  Brain,
  Activity,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/card";
import { Badge } from "../ui/badge";

// ============================================================================
// STATIC SCIENTIFIC DATA (From Research Report)
// ============================================================================
const REGRESSION_FINDINGS = [
  {
    name: "Bağımlılık",
    beta: 0.328,
    color: "#ef4444", // Red
    isSignificant: true,
    description: "Yoksunluk belirtileri ve aşırı kullanım arzusu",
  },
  {
    name: "Ego Sörfü",
    beta: 0.161,
    color: "#f97316", // Orange
    isSignificant: true,
    description: "Kendini ve başkalarını online takip etme",
  },
  {
    name: "Erişilebilirlik",
    beta: 0.095,
    color: "#9ca3af", // Gray
    isSignificant: false,
    description: "Her an ulaşılabilir olma zorunluluğu",
  },
  {
    name: "Referans",
    beta: 0.084,
    color: "#9ca3af", // Gray
    isSignificant: false,
    description: "Bilgiye ulaşmak için interneti kullanma",
  },
  {
    name: "İçerik Yüklemesi",
    beta: -0.035,
    color: "#9ca3af", // Gray
    isSignificant: false,
    description: "Sürekli paylaşım yapma isteği",
  },
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

// Helper functions removed as we now use pre-calculated sub-dimension scores from cleanData.js

// ============================================================================
// COMPONENT
// ============================================================================

const H2Regression = () => {
  const { data: responsesData, isLoading } = useDataFetch("responses");

  // Extract raw data array
  const data = responsesData?.data || [];

  // --------------------------------------------------------------------------
  // TASK 1: DATA CALCULATION (Dynamic User Data)
  // --------------------------------------------------------------------------
  const userStats = useMemo(() => {
    if (!data || data.length === 0) return null;

    // Initialize sums and counts
    const stats = {
      ego: { sum: 0, count: 0 },
      dependency: { sum: 0, count: 0 },
      accessibility: { sum: 0, count: 0 },
      content: { sum: 0, count: 0 },
      reference: { sum: 0, count: 0 },
    };

    data.forEach((row) => {
      // Use pre-calculated sub-dimension scores from cleanData (sub_ego, sub_dependency, etc.)
      // If not available, fall back to manual calculation (though cleanData should provide them)

      if (row.sub_ego) {
        stats.ego.sum += row.sub_ego;
        stats.ego.count++;
      }
      if (row.sub_dependency) {
        stats.dependency.sum += row.sub_dependency;
        stats.dependency.count++;
      }
      if (row.sub_accessibility) {
        stats.accessibility.sum += row.sub_accessibility;
        stats.accessibility.count++;
      }
      if (row.sub_content) {
        stats.content.sum += row.sub_content;
        stats.content.count++;
      }
      if (row.sub_reference) {
        stats.reference.sum += row.sub_reference;
        stats.reference.count++;
      }
    });

    // Helper to calculate average safely
    const getAvg = (key) => {
      const { sum, count } = stats[key];
      return count > 0 ? (sum / count).toFixed(2) : "0.00";
    };

    return [
      {
        name: "Bağımlılık",
        value: getAvg("dependency"),
        full: 5,
        color: "bg-red-500",
      },
      {
        name: "Ego Sörfü",
        value: getAvg("ego"),
        full: 5,
        color: "bg-orange-500",
      },
      {
        name: "Erişilebilirlik",
        value: getAvg("accessibility"),
        full: 5,
        color: "bg-gray-400",
      },
      {
        name: "Referans",
        value: getAvg("reference"),
        full: 5,
        color: "bg-gray-400",
      },
      {
        name: "İçerik Yüklemesi",
        value: getAvg("content"),
        full: 5,
        color: "bg-gray-400",
      },
    ];
  }, [data]);

  if (isLoading) {
    return <div className="p-8 text-center">Veriler yükleniyor...</div>;
  }

  // Custom Tooltip for Bar Chart
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-slate-200 shadow-lg rounded-lg">
          <p className="font-bold text-slate-800">{label}</p>
          <p className="text-sm text-slate-600 mb-2">{data.description}</p>
          <div className="flex items-center gap-2">
            <span
              className="font-mono font-bold text-lg"
              style={{ color: data.color }}
            >
              β = {data.beta}
            </span>
            {data.isSignificant && (
              <Badge
                variant="outline"
                className="text-xs border-green-500 text-green-600"
              >
                Anlamlı Etki
              </Badge>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* HEADER SECTION */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-100 rounded-xl">
            <Brain className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              H2: Yordayıcı Analiz (Regresyon)
            </h2>
            <p className="text-slate-500 text-lg">
              Hangi dijital alışkanlık ertelemeyi tetikliyor?
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* SECTION A: THE 'CULPRIT' CHART (SCIENTIFIC EVIDENCE) */}
        <Card className="lg:col-span-2 border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-600" />
              Bilimsel Bulgular: Etki Katsayıları (Beta)
            </CardTitle>
            <CardDescription>
              Araştırma raporuna göre her bir alt boyutun erteleme üzerindeki
              etkisi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={REGRESSION_FINDINGS}
                  layout="vertical"
                  margin={{ top: 20, right: 50, left: 40, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={true}
                    vertical={false}
                  />
                  <XAxis type="number" domain={[-0.1, 0.4]} hide />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={120}
                    tick={{ fill: "#475569", fontSize: 14, fontWeight: 500 }}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ fill: "transparent" }}
                  />
                  <ReferenceLine x={0} stroke="#cbd5e1" />
                  <Bar dataKey="beta" radius={[0, 4, 4, 0]} barSize={40}>
                    {REGRESSION_FINDINGS.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                    <LabelList
                      dataKey="beta"
                      position="right"
                      formatter={(val) => `β=${val}`}
                      style={{ fill: "#64748b", fontWeight: "bold" }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex items-center justify-center gap-6 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span>Güçlü Etki</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <span>Orta Etki</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                <span>Anlamsız/Zayıf</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* SECTION B: SAMPLE STATUS (LIVE DATA) */}
        <Card className="border-slate-200 shadow-sm h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              Örneklem Durumu
            </CardTitle>
            <CardDescription>
              Katılımcıların bu boyutlardaki ortalama puanları (1-5).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {userStats &&
              userStats.map((stat, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-slate-700">
                      {stat.name}
                    </span>
                    <span className="font-bold text-slate-900">
                      {stat.value} / 5.0
                    </span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${stat.color}`}
                      style={{ width: `${(stat.value / 5) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 text-xs text-slate-500 mt-6">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-slate-400 mt-0.5" />
                <p>
                  Bu veriler, şu an sistemde yüklü olan {data?.length}{" "}
                  katılımcının gerçek zamanlı ortalamalarıdır.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SECTION C: INSIGHT CARDS (NARRATIVE) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: The Verdict */}
        <Card className="bg-red-50 border-red-100 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-red-100 rounded-full">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-red-900 text-lg mb-1">
                  Suçlu: Bağımlılık
                </h3>
                <p className="text-red-700 text-sm leading-relaxed">
                  Analizler, ertelemeyi en çok <strong>'Bağımlılık'</strong>{" "}
                  (Yoksunluk) boyutunun artırdığını kanıtlamıştır (β=.328).
                  Telefonunuzdan uzak kaldığınızda hissettiğiniz huzursuzluk,
                  ders çalışmanızı sabote eden ana faktördür.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: The Surprise */}
        <Card className="bg-orange-50 border-orange-100 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-orange-100 rounded-full">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="font-bold text-orange-900 text-lg mb-1">
                  Ego Sörfü
                </h3>
                <p className="text-orange-700 text-sm leading-relaxed">
                  Beklenenin aksine, narsisistik dürtülerin (Ego Sörfü) etkisi
                  daha zayıf kalmıştır (β=.161). Kendini beğenme arzusu,
                  bağımlılık kadar yıkıcı bir etkiye sahip değildir.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Executive Summary */}
        <Card className="bg-green-50 border-2 border-green-500 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 opacity-10">
            <CheckCircle className="w-24 h-24 text-green-900" />
          </div>
          <CardContent className="pt-6 flex flex-col justify-center h-full">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <h3 className="font-bold text-green-900 text-lg">SONUÇ</h3>
            </div>
            <p className="text-green-800 font-medium text-lg leading-tight">
              H2 Hipotezi <br />
              <span className="text-2xl font-black tracking-wide">
                KISMEN KABUL EDİLMİŞTİR.
              </span>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default H2Regression;
