import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Download,
  FileSpreadsheet,
  Database,
  Check,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Shield,
  Calculator,
  Filter,
  Sparkles,
  Users,
  FileText,
  BarChart3,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";

// API URL
const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

/**
 * ETL Kuralları - Gösterim için
 * NOT: Ters kodlama MongoDB'ye kayıt sırasında (sync-sheets.js) yapılıyor!
 */
const etlRules = [
  {
    id: 1,
    icon: Filter,
    title: "Dikkat Kontrolü Filtresi",
    description:
      "dikkat_kontrolu_gecti === true olan kayıtlar dahil edilir. Dikkat testi başarısız olanlar filtrelenir.",
    code: "if (record.dikkat_kontrolu_gecti !== true) return null;",
    color: "from-red-500/20 to-rose-500/20",
    borderColor: "border-red-400/30",
  },
  {
    id: 2,
    icon: Calculator,
    title: "Ters Kodlama (Önceden Uygulanmış)",
    description:
      "Ters kodlama MongoDB'ye kayıt sırasında uygulanmıştır. DO: [18,19,23,24,27,30] ve AE: [19] maddeleri zaten ters kodlanmış.",
    code: "// sync-sheets.js: val = 6 - val (zaten uygulandı)",
    color: "from-amber-500/20 to-yellow-500/20",
    borderColor: "border-amber-400/30",
  },
  {
    id: 3,
    icon: BarChart3,
    title: "Skor Hesaplamaları",
    description:
      "Dijital Obezite (DO_1-33 ort.), Akademik Erteleme (AE_1-19 ort.), FoMO Skoru (DO_11, DO_15, DO_17 ort.). Sayısal değerler korunur.",
    code: "Total_DO = mean(DO_1:DO_33); FoMO = mean(DO_11, DO_15, DO_17)",
    color: "from-emerald-500/20 to-teal-500/20",
    borderColor: "border-emerald-400/30",
  },
  {
    id: 4,
    icon: FileText,
    title: "JASP Optimizasyonu",
    description:
      "Virgül (,) delimiter kullanılır. GPA sayısal (0-4), Screen_Time saat:dakika (HH:MM) formatında. GPA_Group, DO_7 dahil edilir.",
    code: 'GPA: 3.15, Screen_Time: "2:30", GPA_Group, GPA_Group_Order, DO_7',
    color: "from-blue-500/20 to-indigo-500/20",
    borderColor: "border-blue-400/30",
  },
];

/**
 * ETL Rule Card Component
 */
function ETLRuleCard({ rule, index }) {
  const Icon = rule.icon;

  return (
    <div
      className={`
        relative rounded-2xl overflow-hidden
        bg-gradient-to-br ${rule.color}
        border ${rule.borderColor}
        backdrop-blur-sm p-6
        transition-all duration-300
        hover:scale-[1.02] hover:shadow-xl
        animate-fade-up
      `}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <div className="p-3 rounded-xl bg-forest-800/50 border border-cream-300/10">
          <Icon className="w-6 h-6 text-cream-light" />
        </div>
        <div>
          <span className="text-cream-dark text-xs uppercase tracking-wider">
            Kural {rule.id}
          </span>
          <h3 className="font-heading font-semibold text-cream-light fluid-base">
            {rule.title}
          </h3>
        </div>
      </div>

      {/* Description */}
      <p className="text-cream-muted fluid-sm leading-relaxed mb-4">
        {rule.description}
      </p>

      {/* Code Block */}
      <div className="bg-forest-900/60 rounded-lg p-3 border border-cream-300/5">
        <code className="text-cream-400 text-xs font-mono break-all">
          {rule.code}
        </code>
      </div>
    </div>
  );
}

/**
 * Export Stats Card Component
 */
function ExportStatsCard({ title, value, icon: Icon, description }) {
  return (
    <div className="card-forest flex items-center gap-4">
      <div className="p-3 rounded-xl bg-cream-300/10">
        <Icon className="w-6 h-6 text-cream-light" />
      </div>
      <div>
        <p className="stat-number text-2xl sm:text-3xl">{value}</p>
        <p className="stat-label">{title}</p>
        {description && (
          <p className="text-cream-muted text-xs mt-1">{description}</p>
        )}
      </div>
    </div>
  );
}

/**
 * Research Page Component
 * JASP/SPSS Export özelliği ve ETL dokümantasyonu
 */
export default function ResearchPage() {
  const [stats, setStats] = useState({
    totalRecords: 0,
    validRecords: 0,
    filteredRecords: 0,
    columns: 0,
  });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState(null);

  // Verileri yükle
  useEffect(() => {
    fetchExportStats();
  }, []);

  // Export istatistiklerini API'den çek
  const fetchExportStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/export-jasp?format=json`);
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setStats({
            totalRecords: result.count + result.filtered,
            validRecords: result.count,
            filteredRecords: result.filtered,
            columns: result.columns?.length || 0,
          });
        }
      }
    } catch (error) {
      console.error("Export stats alınamadı:", error);
    } finally {
      setLoading(false);
    }
  };

  // CSV dosyasını indir
  const handleExportCSV = async () => {
    if (exporting) return;

    setExporting(true);
    setExportStatus(null);

    try {
      const response = await fetch(`${API_BASE_URL}/export-jasp`);

      if (!response.ok) {
        throw new Error(`Export başarısız: ${response.status}`);
      }

      // CSV içeriğini al
      const csvContent = await response.text();

      // Blob oluştur ve indir
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `jasp_export_${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportStatus({
        type: "success",
        message: "CSV dosyası başarıyla indirildi!",
      });
    } catch (error) {
      console.error("Export hatası:", error);
      setExportStatus({ type: "error", message: error.message });
    } finally {
      setExporting(false);
    }
  };

  // JSON olarak görüntüle
  const handleViewJSON = () => {
    window.open(`${API_BASE_URL}/export-jasp?format=json`, "_blank");
  };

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
                  VERİ EXPORT
                </span>
              </p>

              <h1 className="hero-title mb-6">
                ARAŞTIRMA
                <br />
                <span className="text-cream-400">VERİLERİ</span>
              </h1>

              <p className="hero-description mb-8 mx-auto lg:mx-0">
                JASP ve SPSS analiz programları için optimize edilmiş veri
                export. ETL kuralları uygulanmış, temizlenmiş ve dönüştürülmüş
                araştırma verileri.
              </p>

              {/* Export Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <button
                  onClick={handleExportCSV}
                  disabled={exporting || loading}
                  className="btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {exporting ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      İndiriliyor...
                    </>
                  ) : (
                    <>
                      <Download className="w-5 h-5" />
                      CSV İndir (JASP)
                    </>
                  )}
                </button>
                <button
                  onClick={handleViewJSON}
                  className="btn-outline inline-flex items-center justify-center gap-2"
                >
                  <FileSpreadsheet className="w-5 h-5" />
                  JSON Görüntüle
                </button>
              </div>

              {/* Export Status */}
              {exportStatus && (
                <div
                  className={`
                    mt-4 p-3 rounded-lg flex items-center gap-2
                    ${
                      exportStatus.type === "success"
                        ? "bg-emerald-500/20 border border-emerald-400/30 text-emerald-300"
                        : "bg-red-500/20 border border-red-400/30 text-red-300"
                    }
                  `}
                >
                  {exportStatus.type === "success" ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <AlertCircle className="w-5 h-5" />
                  )}
                  <span className="fluid-sm">{exportStatus.message}</span>
                </div>
              )}

              {/* Stats */}
              <div className="flex flex-wrap justify-center lg:justify-start gap-6 sm:gap-8 mt-8 pt-8 border-t border-cream-dark/20">
                <div className="text-center lg:text-left">
                  <div className="flex items-center justify-center lg:justify-start gap-1">
                    <Users className="w-4 h-4 text-cream-dark" />
                    <p className="stat-number">
                      {loading ? "..." : stats.validRecords}
                    </p>
                  </div>
                  <p className="stat-label">Geçerli Kayıt</p>
                </div>
                <div className="text-center lg:text-left">
                  <div className="flex items-center justify-center lg:justify-start gap-1">
                    <Filter className="w-4 h-4 text-cream-dark" />
                    <p className="stat-number">
                      {loading ? "..." : stats.filteredRecords}
                    </p>
                  </div>
                  <p className="stat-label">Filtrelenen</p>
                </div>
                <div className="text-center lg:text-left">
                  <div className="flex items-center justify-center lg:justify-start gap-1">
                    <Database className="w-4 h-4 text-cream-dark" />
                    <p className="stat-number">
                      {loading ? "..." : stats.columns}
                    </p>
                  </div>
                  <p className="stat-label">Sütun</p>
                </div>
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
                  src="/assets/research/research.png"
                  alt="Araştırma Verileri"
                  className="
                    relative z-10
                    w-[280px] sm:w-[350px] lg:w-[430px] xl:w-[500px]
                    h-auto
                    drop-shadow-2xl
                    animate-float
                  "
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ETL Rules Section */}
      <section className="section pb-12 sm:pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          {/* Section Header */}
          <div className="text-center mb-12 sm:mb-16 animate-fade-up">
            <p className="hero-subtitle mb-3">
              <span className="inline-flex items-center gap-2">
                <Shield className="w-4 h-4" />
                VERİ TEMİZLEME
              </span>
            </p>
            <h2 className="section-title">ETL Kuralları</h2>
            <p className="section-subtitle max-w-2xl mx-auto">
              Export öncesi uygulanan veri dönüşüm ve temizleme kuralları.
            </p>
          </div>

          {/* ETL Rules Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {etlRules.map((rule, index) => (
              <ETLRuleCard key={rule.id} rule={rule} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Column Mapping Section */}
      <section className="section pt-0 pb-20 sm:pb-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          {/* Section Header */}
          <div className="text-center mb-12 animate-fade-up">
            <p className="hero-subtitle mb-3">SÜTUN YAPISI</p>
            <h2 className="section-title">Export Formatı</h2>
          </div>

          {/* Column Groups */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-up">
            {/* Demographics */}
            <div className="card-forest">
              <h3 className="font-heading font-semibold text-cream-light mb-4 fluid-lg">
                Demografik Değişkenler
              </h3>
              <ul className="space-y-2 text-cream-muted fluid-sm">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <code>ID</code> - Katılımcı numarası
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <code>Gender</code> - Cinsiyet (1: Kadın, 2: Erkek)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <code>Age</code> - Yaş
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <code>Class_Level</code> - Sınıf düzeyi
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <code>GPA</code> - Genel not ortalaması
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <code>Screen_Time_Hours</code> - Ekran süresi (saat)
                </li>
              </ul>
            </div>

            {/* Scale Items */}
            <div className="card-forest">
              <h3 className="font-heading font-semibold text-cream-light mb-4 fluid-lg">
                Ölçek Maddeleri
              </h3>
              <ul className="space-y-2 text-cream-muted fluid-sm">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                  <code>DO_1</code> - <code>DO_33</code> - Dijital Obezite
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-violet-400"></span>
                  <code>AE_1</code> - <code>AE_19</code> - Akademik Erteleme
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  <span className="text-xs">
                    (Ters kodlama DB'de uygulanmış)
                  </span>
                </li>
              </ul>
            </div>

            {/* Computed Scores */}
            <div className="card-forest">
              <h3 className="font-heading font-semibold text-cream-light mb-4 fluid-lg">
                Hesaplanan Skorlar
              </h3>
              <ul className="space-y-2 text-cream-muted fluid-sm">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                  <code>Total_Dijital_Obezite</code> - DO ortalaması
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                  <code>Total_Akademik_Erteleme</code> - AE ortalaması
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                  <code>FoMO_Score</code> - FoMO proxy skoru
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                  <code>Sleep_Quality_Score</code> - Uyku kalitesi (1-4)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                  <code>Sleep_Duration_Hours</code> - Uyku süresi
                </li>
              </ul>
            </div>
          </div>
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
              Verileri Analiz Etmeye Hazır mısınız?
            </h3>
            <p
              className="
                text-cream-muted mb-8 max-w-xl text-center
                fluid-base
              "
            >
              CSV dosyasını indirip JASP veya SPSS'te açarak analizlerinize
              başlayabilirsiniz.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button
                onClick={handleExportCSV}
                disabled={exporting}
                className="btn-primary inline-flex items-center gap-2"
              >
                <Download className="w-5 h-5" />
                CSV İndir
              </button>
              <Link
                to="/hypotheses"
                className="btn-outline inline-flex items-center gap-2"
              >
                Hipotezleri İncele
                <ArrowRight className="w-5 h-5" />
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
