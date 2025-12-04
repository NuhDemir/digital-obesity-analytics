import React, { useState } from "react";
import {
  ExternalLink,
  Copy,
  ShieldCheck,
  Smartphone,
  Clock,
  Eye,
  UserCheck,
  Check,
  Sparkles,
  QrCode,
  Heart,
  ArrowRight,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";

/**
 * Survey Page - Ankete Katıl
 *
 * Kullanıcıları araştırmaya katılmaya teşvik eden,
 * hem masaüstü (doğrudan link) hem de mobil (QR kod)
 * kullanıcıları için optimize edilmiş landing page.
 */

const SURVEY_LINK = "https://forms.gle/TH4RPz57wsySC5Wv8";

// Özellikler / Avantajlar
const benefits = [
  {
    icon: UserCheck,
    title: "Anonim Katılım",
    description: "Kişisel bilgileriniz saklanmaz",
    color: "text-green-400",
    bgColor: "bg-green-500/20",
  },
  {
    icon: Clock,
    title: "Sadece 3 Dakika",
    description: "Hızlı ve kolay sorular",
    color: "text-blue-400",
    bgColor: "bg-blue-500/20",
  },
  {
    icon: Eye,
    title: "Sonuçları Görün",
    description: "Analiz sonuçlarına anında erişin",
    color: "text-purple-400",
    bgColor: "bg-purple-500/20",
  },
];

// Benefit Card Component
function BenefitCard({ benefit, index }) {
  const { icon: Icon, title, description, color, bgColor } = benefit;

  return (
    <div
      className="flex items-start gap-4 p-4 rounded-xl bg-forest-800/30 border border-cream-dark/10 hover:bg-forest-800/50 transition-all duration-300"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className={`p-3 rounded-xl ${bgColor} flex-shrink-0`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <div>
        <h4 className="text-cream-light font-semibold mb-1">{title}</h4>
        <p className="text-cream-muted text-sm">{description}</p>
      </div>
    </div>
  );
}

export default function SurveyPage() {
  const [copied, setCopied] = useState(false);

  // Linki kopyala
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(SURVEY_LINK);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = SURVEY_LINK;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen gradient-forest relative overflow-hidden">
      <Navbar />

      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradient Orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-accent-teal/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent-gold/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      {/* Main Content */}
      <section className="relative z-10 pt-28 pb-16 px-4 sm:px-6">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-gold/20 border border-accent-gold/30 mb-6 animate-fade-in">
              <Sparkles className="w-4 h-4 text-accent-gold" />
              <span className="text-accent-gold font-semibold text-sm">
                Araştırmamıza Katılın
              </span>
            </div>

            <h1 className="fluid-4xl font-heading text-cream-light leading-tight mb-4 animate-fade-in">
              Bilime Katkıda
              <br />
              <span className="text-accent-gold">Bulunun</span>
            </h1>

            <p className="fluid-lg text-cream-muted max-w-2xl mx-auto animate-fade-in">
              Dijital Obezite ve Akademik Erteleme araştırmamızın bir parçası
              olun. Verileriniz bilime katkı sağlayacak!
            </p>
          </div>

          {/* Main CTA Card */}
          <div className="h1-card bg-gradient-to-br from-forest-700/80 to-forest-800/80 backdrop-blur-xl border border-cream-dark/20 shadow-2xl animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              {/* Left Side - The Pitch */}
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-heading text-cream-light mb-2">
                    Neden Katılmalısınız?
                  </h2>
                  <p className="text-cream-muted">
                    Katılımınız, dijital alışkanlıklar ve akademik başarı
                    arasındaki ilişkiyi anlamamıza yardımcı olacak.
                  </p>
                </div>

                {/* Benefits */}
                <div className="space-y-3">
                  {benefits.map((benefit, index) => (
                    <BenefitCard
                      key={benefit.title}
                      benefit={benefit}
                      index={index}
                    />
                  ))}
                </div>

                {/* Primary CTA Button */}
                <a
                  href={SURVEY_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-3 text-lg py-4 px-8 group"
                >
                  <span>Anketi Başlat</span>
                  <ExternalLink
                    size={20}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </a>

                {/* Secondary Actions */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-2">
                  <button
                    onClick={handleCopyLink}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border transition-all duration-300 ${
                      copied
                        ? "bg-green-500/20 border-green-500/50 text-green-400"
                        : "bg-forest-800/50 border-cream-dark/20 text-cream-muted hover:bg-forest-700/50 hover:text-cream-light"
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check size={16} />
                        <span>Kopyalandı!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={16} />
                        <span>Linki Kopyala</span>
                      </>
                    )}
                  </button>

                  <span className="text-cream-muted/60 text-sm">
                    veya arkadaşlarınızla paylaşın
                  </span>
                </div>
              </div>

              {/* Right Side - QR Code */}
              <div className="flex flex-col items-center justify-center">
                <div className="relative">
                  {/* Glow Effect */}
                  <div className="absolute inset-0 bg-accent-gold/20 rounded-3xl blur-2xl scale-110" />

                  {/* QR Frame */}
                  <div className="relative bg-white p-4 sm:p-6 rounded-3xl shadow-xl">
                    {/* Corner Decorations */}
                    <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-accent-gold rounded-tl-lg" />
                    <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-accent-gold rounded-tr-lg" />
                    <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-accent-gold rounded-bl-lg" />
                    <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-accent-gold rounded-br-lg" />

                    <img
                      src="/assets/shared/qr.jpg"
                      alt="Anket QR Kodu"
                      className="w-48 h-48 sm:w-56 sm:h-56 object-contain rounded-xl"
                    />
                  </div>
                </div>

                {/* Caption */}
                <div className="mt-6 text-center">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-forest-700/50 border border-cream-dark/20">
                    <Smartphone className="w-4 h-4 text-accent-teal" />
                    <span className="text-cream-muted text-sm">
                      Telefondan katılmak için okutun
                    </span>
                  </div>
                </div>

                {/* Mobile Badge */}
                <div className="mt-4 flex items-center gap-2 text-cream-muted/60 text-xs">
                  <QrCode size={14} />
                  <span>iOS & Android uyumlu</span>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Section */}
          <div className="mt-8 text-center animate-fade-in">
            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-xl bg-forest-800/30 border border-cream-dark/10">
              <ShieldCheck className="w-5 h-5 text-green-400" />
              <p className="text-cream-muted text-sm">
                Verileriniz tamamen{" "}
                <span className="text-cream-light font-medium">anonim</span>{" "}
                olarak saklanır ve sadece{" "}
                <span className="text-cream-light font-medium">
                  akademik amaçla
                </span>{" "}
                kullanılır.
              </p>
            </div>
          </div>

          {/* Additional Info Cards */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="h1-card text-center py-6">
              <div className="text-3xl font-heading text-accent-gold mb-2">
                140+
              </div>
              <p className="text-cream-muted text-sm">Katılımcı</p>
            </div>
            <div className="h1-card text-center py-6">
              <div className="text-3xl font-heading text-accent-teal mb-2">
                33
              </div>
              <p className="text-cream-muted text-sm">Araştırma Sorusu</p>
            </div>
            <div className="h1-card text-center py-6">
              <div className="text-3xl font-heading text-purple-400 mb-2">
                ~3 dk
              </div>
              <p className="text-cream-muted text-sm">Ortalama Süre</p>
            </div>
          </div>

          {/* Thank You Note */}
          <div className="mt-12 text-center">
            <div className="inline-flex items-center gap-2 text-cream-muted">
              <Heart className="w-4 h-4 text-red-400" />
              <span className="text-sm">
                Katılımınız için şimdiden teşekkür ederiz!
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
