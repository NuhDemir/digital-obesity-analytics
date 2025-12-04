import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Smartphone,
  Eye,
  Wifi,
  FolderDown,
  Bookmark,
  AlertTriangle,
  Target,
  Flame,
  TrendingUp,
  Users,
} from "lucide-react";

/**
 * H2: Erteleme Tetikleyicileri Sıralaması
 *
 * UX Konsepti: "Hangi alışkanlığım ders çalışmamı en çok engelliyor?"
 * Teknik terimler yerine anlaşılır bir "Top 5 Tehdit Listesi" sunuyor.
 */

/**
 * Alt boyut konfigürasyonu
 * Her alt boyut için: isim, ikon, açıklama metni ve madde aralığı
 */
const SUB_DIMENSIONS = [
  {
    key: "ego",
    name: "Ego Sörfü",
    shortName: "Başkalarını Takip",
    icon: Eye,
    emoji: "👀",
    start: 1,
    end: 6,
    color: "#8b5cf6",
    insight:
      "Başkalarının ne yaptığına veya kaç like aldığına bakmak, odağını en çok bozan şey.",
    tip: "Bildirimleri kapat ve sosyal medya kullanımını belirli saatlerle sınırla.",
  },
  {
    key: "dependency",
    name: "Bağımlılık",
    shortName: "Telefon Bağımlılığı",
    icon: Smartphone,
    emoji: "📱",
    start: 7,
    end: 14,
    color: "#ef4444",
    insight:
      "Telefonundan uzak kaldığında hissettiğin huzursuzluk, dersin başına oturmanı engelleyen en büyük faktör.",
    tip: "Ders çalışırken telefonu başka bir odaya bırak veya uçak moduna al.",
  },
  {
    key: "accessibility",
    name: "Erişilebilirlik",
    shortName: "Sürekli Erişim",
    icon: Wifi,
    emoji: "📶",
    start: 15,
    end: 19,
    color: "#f59e0b",
    insight:
      "Her an internete bağlı olma ihtiyacı, dikkatini sürekli dağıtıyor ve odaklanmanı zorlaştırıyor.",
    tip: "Çalışma saatlerinde internet erişimini sınırlandıran uygulamalar kullan.",
  },
  {
    key: "content",
    name: "İçerik Yüklemesi",
    shortName: "İçerik Biriktirme",
    icon: FolderDown,
    emoji: "📥",
    start: 20,
    end: 26,
    color: "#3b82f6",
    insight:
      "Sürekli 'sonra okurum/izlerim' diye kaydetmek zihnini yoruyor ve ertelemeye itiyor.",
    tip: "Kaydettiğin içerikleri haftalık olarak temizle, gerçekten okuyacaklarını seç.",
  },
  {
    key: "reference",
    name: "Referans",
    shortName: "Bilgi Arama",
    icon: Bookmark,
    emoji: "🔖",
    start: 27,
    end: 33,
    color: "#10b981",
    insight:
      "Her şeyi araştırma ihtiyacı, asıl yapman gereken işi sürekli ertelemene neden oluyor.",
    tip: "Araştırma için belirli bir süre ayır, sonra harekete geç.",
  },
];

/**
 * Tek bir satır için alt boyut ortalamasını hesaplar
 */
function calculateSubDimensionScore(row, start, end) {
  const values = [];
  for (let i = start; i <= end; i++) {
    const value = row[`do_${i}`];
    if (value != null && typeof value === "number" && !isNaN(value)) {
      values.push(value);
    }
  }
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/**
 * Pearson Korelasyon Katsayısı hesaplama
 */
function calculatePearsonCorrelation(xValues, yValues) {
  const n = Math.min(xValues.length, yValues.length);
  if (n < 2) return { r: 0, n: 0 };

  const xMean = xValues.reduce((a, b) => a + b, 0) / n;
  const yMean = yValues.reduce((a, b) => a + b, 0) / n;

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

  return { r: Math.abs(r), n };
}

/**
 * Custom Tooltip - Kullanıcı dostu
 */
function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white px-4 py-3 rounded-xl shadow-xl border border-gray-200">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xl">{data.emoji}</span>
          <span className="font-bold text-gray-900">{data.name}</span>
        </div>
        <div className="text-2xl font-black text-gray-900">
          Etki Gücü: %{data.impactScore}
        </div>
        <p className="text-xs text-gray-500 mt-1">
          {data.n} kişinin verisi analiz edildi
        </p>
      </div>
    );
  }
  return null;
}

/**
 * Tehdit Seviyesi Badge
 */
function ThreatBadge({ rank }) {
  if (rank === 1) {
    return (
      <span className="px-2 py-1 bg-red-100 text-red-600 text-xs font-bold rounded-full flex items-center gap-1">
        <Flame className="w-3 h-3" />
        #1 TEHDİT
      </span>
    );
  }
  if (rank <= 3) {
    return (
      <span className="px-2 py-1 bg-orange-100 text-orange-600 text-xs font-medium rounded-full">
        #{rank} Yüksek
      </span>
    );
  }
  return (
    <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded-full">
      #{rank}
    </span>
  );
}

export default function H2Regression({ data }) {
  // Korelasyon sonuçlarını hesapla ve sırala
  const results = useMemo(() => {
    if (!data || data.length === 0) return [];

    const calculated = SUB_DIMENSIONS.map((dim) => {
      const validPairs = [];

      data.forEach((row) => {
        const score = calculateSubDimensionScore(row, dim.start, dim.end);
        const aeScore = row.total_akademik_erteleme;
        if (score != null && aeScore != null) {
          validPairs.push({ x: score, y: aeScore });
        }
      });

      if (validPairs.length < 10) {
        return { ...dim, r: 0, impactScore: 0, n: validPairs.length };
      }

      const xValues = validPairs.map((p) => p.x);
      const yValues = validPairs.map((p) => p.y);
      const { r, n } = calculatePearsonCorrelation(xValues, yValues);

      // r değerini 0-100 Etki Puanına çevir
      const impactScore = Math.round(r * 100);

      return { ...dim, r, impactScore, n };
    });

    // Etki puanına göre sırala (yüksekten düşüğe)
    calculated.sort((a, b) => b.impactScore - a.impactScore);

    // Sıralama numarası ekle
    calculated.forEach((item, index) => {
      item.rank = index + 1;
    });

    return calculated;
  }, [data]);

  // En büyük tehdit
  const topThreat = results[0];

  // Veri yoksa
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-500">Veri yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (results.length === 0 || results.every((r) => r.impactScore === 0)) {
    return (
      <div className="bg-yellow-50 rounded-2xl p-6 border border-yellow-200">
        <p className="text-yellow-700">Analiz için yeterli veri bulunamadı.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Card - Ana Soru */}
      <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Target className="h-6 w-6" />
          <span className="text-purple-200 text-sm font-medium">
            H2: Erteleme Tetikleyicileri
          </span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold mb-2">
          Hangi alışkanlığın ders çalışmanı en çok engelliyor?
        </h2>
        <p className="text-purple-100 text-sm">
          {data.length} öğrencinin verisi analiz edilerek dijital
          alışkanlıkların erteleme üzerindeki etkisi ölçüldü.
        </p>
      </div>

      {/* Ana Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sol: Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-500" />
              Erteleme Tetikleyicileri Sıralaması
            </h3>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Users className="h-3 w-3" />
              <span>{data.length} katılımcı</span>
            </div>
          </div>

          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={results}
                layout="vertical"
                margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
              >
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  tickFormatter={(v) => `%${v}`}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  tick={{ fontSize: 13, fontWeight: 500, fill: "#374151" }}
                  width={130}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "rgba(139, 92, 246, 0.1)" }}
                />
                <Bar
                  dataKey="impactScore"
                  radius={[0, 8, 8, 0]}
                  maxBarSize={45}
                >
                  {results.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index === 0 ? "#ef4444" : entry.color}
                      opacity={index === 0 ? 1 : 0.7 + index * 0.05}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="mt-4 flex items-center justify-center gap-6 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-red-500"></div>
              <span>En yüksek etki</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-purple-500 opacity-70"></div>
              <span>Diğer faktörler</span>
            </div>
          </div>
        </div>

        {/* Sağ: Top Threat Card */}
        <div className="space-y-4">
          {/* #1 Düşman Kartı */}
          <div className="bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-5 w-5" />
              <span className="text-red-100 text-sm font-medium">
                En Büyük Düşmanın
              </span>
            </div>

            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">{topThreat?.emoji}</span>
              <div>
                <h3 className="text-2xl font-black">{topThreat?.name}</h3>
                <p className="text-red-100 text-sm">
                  %{topThreat?.impactScore} etki gücü
                </p>
              </div>
            </div>

            <p className="text-white/90 text-sm leading-relaxed">
              {topThreat?.insight}
            </p>

            <div className="mt-4 pt-4 border-t border-white/20">
              <p className="text-xs text-white/70 mb-1">💡 Öneri:</p>
              <p className="text-sm text-white/90">{topThreat?.tip}</p>
            </div>
          </div>

          {/* Etki Puanı Özeti */}
          <div className="bg-white rounded-2xl p-5 border border-gray-200">
            <h4 className="text-sm font-semibold text-gray-500 mb-4">
              Tüm Faktörler
            </h4>
            <div className="space-y-3">
              {results.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.key}
                    className={`flex items-center justify-between p-3 rounded-xl transition-all ${
                      item.rank === 1
                        ? "bg-red-50 border border-red-200"
                        : "bg-gray-50 hover:bg-gray-100"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          item.rank === 1 ? "bg-red-100" : ""
                        }`}
                        style={{
                          backgroundColor:
                            item.rank === 1 ? undefined : `${item.color}15`,
                        }}
                      >
                        <Icon
                          className="w-5 h-5"
                          style={{
                            color: item.rank === 1 ? "#ef4444" : item.color,
                          }}
                        />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {item.name}
                        </p>
                        <ThreatBadge rank={item.rank} />
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-xl font-black ${
                          item.rank === 1 ? "text-red-500" : "text-gray-700"
                        }`}
                      >
                        %{item.impactScore}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Alt Bilgi Kartları */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {results.slice(0, 3).map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={item.key}
              className={`rounded-2xl p-5 border ${
                index === 0
                  ? "bg-red-50 border-red-200"
                  : "bg-white border-gray-200"
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    index === 0 ? "bg-red-100" : ""
                  }`}
                  style={{
                    backgroundColor:
                      index === 0 ? undefined : `${item.color}15`,
                  }}
                >
                  <Icon
                    className="w-6 h-6"
                    style={{ color: index === 0 ? "#ef4444" : item.color }}
                  />
                </div>
                <div>
                  <ThreatBadge rank={item.rank} />
                  <h4 className="font-bold text-gray-900 mt-1">{item.name}</h4>
                </div>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                {item.insight}
              </p>
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-500">💡 {item.tip}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Metodolojik Not - Minimalist */}
      <div className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          📊 Etki puanları, her alt boyutun akademik erteleme ile olan
          korelasyonuna (r) dayanmaktadır. Yüksek puan = Güçlü bağlantı.
        </p>
      </div>
    </div>
  );
}
