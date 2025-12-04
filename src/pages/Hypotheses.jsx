import React from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp,
  BarChart3,
  Users,
  Moon,
  Target,
  Settings2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";

/**
 * Hipotez Verileri
 * 6 araştırma hipotezi - her biri görsel ve detaylı açıklama içerir
 */
const hypotheses = [
  {
    id: "H1",
    shortTitle: "Temel Korelasyon",
    title: "Dijital Obezite ve Akademik Erteleme İlişkisi",
    description:
      "Üniversite öğrencilerinin dijital obezite düzeyleri ile akademik erteleme davranışları arasında istatistiksel olarak anlamlı, pozitif yönlü bir ilişki vardır.",
    testType: "Pearson Korelasyon",
    image: "/assets/hypotesis/h1.png",
    icon: TrendingUp,
    color: "from-emerald-500/20 to-teal-500/20",
    borderColor: "border-emerald-400/30",
  },
  {
    id: "H2",
    shortTitle: "Yordayıcı Analiz",
    title: "Bağımlılık ve Ego Sörfü Alt Boyutları",
    description:
      "Dijital obezitenin 'Bağımlılık' ve 'Ego Sörfü' alt boyutları, akademik erteleme davranışını diğer alt boyutlara göre daha güçlü yordamaktadır.",
    testType: "Çoklu Regresyon",
    image: "/assets/hypotesis/h2.png",
    icon: BarChart3,
    color: "from-blue-500/20 to-indigo-500/20",
    borderColor: "border-blue-400/30",
  },
  {
    id: "H3",
    shortTitle: "Grup Karşılaştırması",
    title: "Dijital Obezite Düzeyi ve Akademik Başarı",
    description:
      "Yüksek düzeyde dijital obeziteye sahip öğrencilerin akademik başarı puanları (GPA), düşük ve orta düzeydekilere göre anlamlı derecede düşüktür.",
    testType: "ANOVA / Kruskal-Wallis",
    image: "/assets/hypotesis/h3.png",
    icon: Users,
    color: "from-violet-500/20 to-purple-500/20",
    borderColor: "border-violet-400/30",
  },
  {
    id: "H4",
    shortTitle: "Aracılık Etkisi",
    title: "Uyku Kalitesinin Mediator Rolü",
    description:
      "Uyku kalitesi, dijital obezite ile akademik erteleme arasındaki ilişkide kısmi aracı (partial mediator) rol oynamaktadır.",
    testType: "Mediasyon Analizi",
    image: "/assets/hypotesis/h4.png",
    icon: Moon,
    color: "from-amber-500/20 to-orange-500/20",
    borderColor: "border-amber-400/30",
  },
  {
    id: "H5",
    shortTitle: "Eşik Etkisi",
    title: "Ekran Süresi ve Non-lineer İlişki",
    description:
      "Ekran süresi ile akademik erteleme arasında doğrusal olmayan bir eşik etkisi bulunmaktadır; belirli bir saatten sonra erteleme eğilimi kümülatif artış gösterir.",
    testType: "Non-lineer Regresyon",
    image: "/assets/hypotesis/h5.png",
    icon: Target,
    color: "from-rose-500/20 to-pink-500/20",
    borderColor: "border-rose-400/30",
  },
  {
    id: "H6",
    shortTitle: "Düzenleyici Etki",
    title: "FoMO'nun Moderator Rolü",
    description:
      "Gelişmeleri Kaçırma Korkusu (FoMO), dijital obezite ile akademik erteleme ilişkisinde düzenleyici bir etkiye sahiptir.",
    testType: "Moderasyon Analizi",
    image: "/assets/hypotesis/h6.png",
    icon: Settings2,
    color: "from-cyan-500/20 to-sky-500/20",
    borderColor: "border-cyan-400/30",
  },
];

/**
 * HypothesisCard Component
 * Modern, responsive hipotez kartı
 */
function HypothesisCard({ hypothesis, index }) {
  const Icon = hypothesis.icon;

  return (
    <Link
      to={`/hypotheses/${hypothesis.id.toLowerCase()}`}
      className="group block"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <article
        className={`
          relative h-full rounded-2xl overflow-hidden
          bg-gradient-to-br ${hypothesis.color}
          border ${hypothesis.borderColor}
          backdrop-blur-sm
          transition-all duration-500 ease-out
          hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/20
          hover:border-cream-300/30
          animate-fade-up
        `}
      >
        {/* Card Header with Image */}
        <div className="relative h-40 sm:h-48 overflow-hidden">
          <img
            src={hypothesis.image}
            alt={hypothesis.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            onError={(e) => {
              e.target.style.display = "none";
              e.target.nextSibling.style.display = "flex";
            }}
          />
          {/* Fallback */}
          <div
            className="absolute inset-0 flex items-center justify-center bg-forest-800/50"
            style={{ display: "none" }}
          >
            <Icon className="w-16 h-16 text-cream-400/50" />
          </div>
          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-900/40 to-transparent" />

          {/* ID Badge */}
          <div className="absolute top-4 left-4">
            <span
              className="
                inline-flex items-center gap-2 px-3 py-1.5 rounded-full
                bg-forest-900/70 backdrop-blur-sm
                border border-cream-300/20
                font-heading font-bold text-cream-light
                fluid-sm
              "
            >
              <Icon className="w-4 h-4" />
              {hypothesis.id}
            </span>
          </div>

          {/* Test Type Badge */}
          <div className="absolute top-4 right-4">
            <span
              className="
                px-3 py-1 rounded-full
                bg-cream-300/10 backdrop-blur-sm
                text-cream-dark fluid-xs
                border border-cream-300/10
              "
            >
              {hypothesis.testType}
            </span>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5 sm:p-6">
          {/* Short Title */}
          <p
            className="
              text-cream-dark uppercase tracking-widest mb-2
              fluid-xs
            "
          >
            {hypothesis.shortTitle}
          </p>

          {/* Title */}
          <h3
            className="
              font-heading font-semibold text-cream-light mb-3
              fluid-base sm:fluid-lg
              leading-tight
              line-clamp-2
            "
          >
            {hypothesis.title}
          </h3>

          {/* Description */}
          <p
            className="
              text-cream-muted leading-relaxed mb-4
              fluid-sm
              line-clamp-3
            "
          >
            {hypothesis.description}
          </p>

          {/* CTA */}
          <div
            className="
              flex items-center gap-2 text-cream
              fluid-sm font-medium
              transition-all duration-300
              group-hover:text-cream-light group-hover:gap-3
            "
          >
            <span>Analizi İncele</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </div>
        </div>

        {/* Decorative Corner */}
        <div
          className="
            absolute bottom-0 right-0 w-24 h-24
            bg-gradient-to-tl from-cream-300/5 to-transparent
            pointer-events-none
          "
        />
      </article>
    </Link>
  );
}

/**
 * Hypotheses Page Component
 * Modern, responsive hipotez sayfası - Home.jsx stilinde
 */
export default function Hypotheses() {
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
                  ARAŞTIRMA HİPOTEZLERİ
                </span>
              </p>

              <h1 className="hero-title mb-6">
                HİPOTEZ
                <br />
                <span className="text-cream-400">ANALİZLERİ</span>
              </h1>

              <p className="hero-description mb-8 mx-auto lg:mx-0">
                Dijital obezite ve akademik erteleme arasındaki ilişkiyi
                keşfetmek için tasarlanmış 6 ana hipotez. Her biri farklı
                istatistiksel yöntemlerle test edilmektedir.
              </p>

              {/* Stats */}
              <div className="flex flex-wrap justify-center lg:justify-start gap-6 sm:gap-8">
                <div className="text-center lg:text-left">
                  <p className="stat-number">6</p>
                  <p className="stat-label">Hipotez</p>
                </div>
                <div className="text-center lg:text-left">
                  <p className="stat-number">5+</p>
                  <p className="stat-label">İstatistiksel Test</p>
                </div>
                <div className="text-center lg:text-left">
                  <p className="stat-number">211</p>
                  <p className="stat-label">Katılımcı</p>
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
                  src="/assets/hypotesis/hypotesis.png"
                  alt="Hipotez Analizi"
                  className="
                    relative z-10
                    w-[260px] sm:w-[320px] lg:w-[400px] xl:w-[450px]
                    h-auto
                    drop-shadow-2xl
                    animate-float
                  "
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hypotheses Grid Section */}
      <section className="section pb-20 sm:pb-28 lg:pb-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          {/* Section Header */}
          <div className="text-center mb-12 sm:mb-16 animate-fade-up">
            <p className="hero-subtitle mb-3">KEŞFEDİN</p>
            <h2 className="section-title">Tüm Hipotezler</h2>
            <p className="section-subtitle max-w-2xl mx-auto">
              Araştırmamızda test edilen her bir hipotezi detaylı olarak
              inceleyebilirsiniz.
            </p>
          </div>

          {/* Hypotheses Grid */}
          <div
            className="
              grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
              gap-6 sm:gap-8
            "
          >
            {hypotheses.map((hypothesis, index) => (
              <HypothesisCard
                key={hypothesis.id}
                hypothesis={hypothesis}
                index={index}
              />
            ))}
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
                fluid-2xl sm:fluid-3xl
              "
            >
              Sonuçları Görmeye Hazır mısınız?
            </h3>
            <p
              className="
                text-cream-muted mb-8 max-w-xl text-center
                fluid-base
              "
            >
              Tüm hipotez testlerinin sonuçlarını ve bulgularımızı keşfedin.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/results" className="btn-primary">
                Sonuçları Gör
              </Link>
              <Link to="/findings" className="btn-outline">
                Bulgular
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
