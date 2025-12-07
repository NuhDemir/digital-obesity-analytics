import React from "react";
import { Link, useNavigate } from "react-router-dom";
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
import { Navbar } from "@/components/layout";
import { HypothesisCard, HypothesisGallery } from "../components";

/**
 * Hypotheses Dashboard Page - RESPONSIVE REFACTORED
 * Overview of all 6 research hypotheses
 * Updated: Using new HypothesisCard component
 */

const hypotheses = [
  {
    id: "H1",
    shortTitle: "Temel Korelasyon",
    title: "Dijital Obezite ve Akademik Erteleme İlişkisi",
    description:
      "Üniversite öğrencilerinin dijital obezite düzeyleri ile akademik erteleme davranışları arasında istatistiksel olarak anlamlı, pozitif yönlü bir ilişki vardır.",
    testType: "Pearson Korelasyon",
    route: "/hypotheses/h1",
    icon: TrendingUp,
    color: "from-emerald-500/20 to-teal-500/20",
    borderColor: "border-emerald-400/30",
    image: "/assets/hypotesis/h1.png",
  },
  {
    id: "H2",
    shortTitle: "Yordayıcı Analiz",
    title: "Bağımlılık ve Ego Sörfü Alt Boyutları",
    description:
      "Dijital obezitenin 'Bağımlılık' ve 'Ego Sörfü' alt boyutları, akademik erteleme davranışını diğer alt boyutlara göre daha güçlü yordamaktadır.",
    testType: "Çoklu Regresyon",
    route: "/hypotheses/h2",
    icon: BarChart3,
    color: "from-blue-500/20 to-indigo-500/20",
    borderColor: "border-blue-400/30",
    image: "/assets/hypotesis/h2.png",
  },
  {
    id: "H3",
    shortTitle: "Grup Karşılaştırması",
    title: "Fark Testleri",
    description:
      "Cinsiyet, günlük sosyal medya kullanım süresi ve sosyal medya kullanım amacına göre dijital obezite düzeyleri arasında anlamlı farklar vardır.",
    testType: "ANOVA / t-test",
    route: "/hypotheses/h3",
    icon: Users,
    color: "from-violet-500/20 to-purple-500/20",
    borderColor: "border-violet-400/30",
    image: "/assets/hypotesis/h3.png",
  },
  {
    id: "H4",
    shortTitle: "Aracılık Etkisi",
    title: "Uyku Kalitesinin Mediator Rolü",
    description:
      "Uyku kalitesi, dijital obezite ile akademik erteleme arasındaki ilişkide kısmi aracı (partial mediator) rol oynamaktadır.",
    testType: "Mediasyon Analizi",
    route: "/hypotheses/h4",
    icon: Moon,
    color: "from-amber-500/20 to-orange-500/20",
    borderColor: "border-amber-400/30",
    image: "/assets/hypotesis/h4.png",
  },
  {
    id: "H5",
    shortTitle: "Eşik Etkisi",
    title: "Dijital Obezite Eşik Değeri",
    description:
      "Dijital obezite skorunun belirli bir eşik değerini (3.5) aşması, akademik erteleme davranışında anlamlı bir artışa neden olmaktadır.",
    testType: "Eşik Analizi",
    route: "/hypotheses/h5",
    icon: Target,
    color: "from-rose-500/20 to-pink-500/20",
    borderColor: "border-rose-400/30",
    image: "/assets/hypotesis/h5.png",
  },
  {
    id: "H6",
    shortTitle: "Düzenleyici Etki",
    title: "Cinsiyet'in Moderator Rolü",
    description:
      "Cinsiyet, dijital obezite ile akademik erteleme arasındaki ilişkide düzenleyici (moderatör) rol oynamaktadır.",
    testType: "Moderasyon Analizi",
    route: "/hypotheses/h6",
    icon: Settings2,
    color: "from-cyan-500/20 to-sky-500/20",
    borderColor: "border-cyan-400/30",
    image: "/assets/hypotesis/h6.png",
  },
];

function HypothesisGridCard({ hypothesis }) {
  const navigate = useNavigate();
  const Icon = hypothesis.icon;

  return (
    <HypothesisCard
      image={hypothesis.image}
      title={hypothesis.title}
      description={hypothesis.description}
      variant="default"
      orientation="vertical"
      color={hypothesis.color}
      borderColor={hypothesis.borderColor}
      onClick={() => navigate(hypothesis.route)}
      className="animate-fade-in-up h-full"
    >
      {/* Top Row: Badge + Icon */}
      <div className="flex items-center justify-between mb-4 -mt-1">
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-forest-900/40 backdrop-blur-sm border border-white/10 shadow-sm">
          <Sparkles className="w-3 h-3 text-accent-gold" />
          <span className="text-xs font-bold text-cream-light tracking-wide">
            {hypothesis.id}
          </span>
        </div>
        <div className="p-2 rounded-lg bg-white/5 border border-white/5">
          <Icon className="w-5 h-5 text-cream-light/90" />
        </div>
      </div>

      {/* Subtitle */}
      <p className="text-xs font-bold text-cream-300/80 uppercase tracking-wider mb-2">
        {hypothesis.shortTitle}
      </p>

      {/* Test Type Badge */}
      <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10">
        <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-forest-900/30 text-cream-muted/90 border border-white/5">
          {hypothesis.testType}
        </span>
        <div className="flex items-center gap-1 text-xs font-medium text-cream-300 group-hover:text-white transition-colors">
          <span>İncele</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </HypothesisCard>
  );
}

export function HypothesesDashboardPage() {
  return (
    <div className="min-h-screen gradient-forest relative overflow-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="hero-section pt-20 sm:pt-24 lg:pt-28 pb-12">
        {/* Spotlight Effect */}
        <div className="hero-spotlight" />

        <div className="container mx-auto px-6 md:px-12 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-12 sm:py-16 lg:py-20">
            {/* Left Content */}
            <div className="text-center lg:text-left animate-fade-up">
              <p className="hero-subtitle mb-4">
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  HİPOTEZLER
                </span>
              </p>

              <h1 className="hero-title mb-6 text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] leading-tight">
                ARAŞTIRMA
                <br />
                <span className="text-cream-400">HİPOTEZLERİ</span>
              </h1>

              <p className="hero-description mb-8 mx-auto lg:mx-0 text-sm sm:text-base md:text-lg max-w-xl text-cream-muted leading-relaxed">
                Dijital obezite ve akademik erteleme arasındaki ilişkiyi farklı
                boyutlardan inceleyen 6 temel araştırma hipotezi ve analiz
                sonuçları.
              </p>
            </div>

            {/* Right Content - Visual Element */}
            <div
              className="relative flex items-center justify-center lg:justify-end animate-fade-up"
              style={{ animationDelay: "200ms" }}
            >
              {/* Stronger Backlight (behind image) */}
              <div className="image-backlight" />

              {/* Subtle Glow Layer */}
              <div className="absolute right-0 w-[300px] h-[300px] lg:w-[400px] lg:h-[400px] rounded-full gradient-spotlight animate-pulse-slow opacity-40 blur-3xl" />

              {/* Digital Illustration */}
              <img
                src="/assets/hypotesis/hypotesis.png"
                alt="Araştırma Hipotezleri"
                className="relative z-10 w-[300px] sm:w-[380px] lg:w-[480px] xl:w-[550px] h-auto object-contain drop-shadow-2xl animate-float"
              />

              {/* Ellipse Shadow */}
              <div className="absolute bottom-0 right-1/4 opacity-60">
                <div className="ellipse-shadow" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto max-w-7xl px-4 pb-20">
        {/* Hypothesis Gallery - Using New Component */}
        <HypothesisGallery columns={3}>
          {hypotheses.map((hypothesis) => (
            <HypothesisGridCard key={hypothesis.id} hypothesis={hypothesis} />
          ))}
        </HypothesisGallery>
      </div>
    </div>
  );
}

export default HypothesesDashboardPage;
