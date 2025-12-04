import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
  },
  {
    id: "H2",
    shortTitle: "Yordayıcı Analiz",
    title: "Bağımlılık ve Ego Sörfü Alt Boyutları",
    description:
      "Dijital obezitenin 'Bağımlılık' ve 'Ego Sörfü' alt boyutları, akademik erteleme davranışını diğer alt boyutlara göre daha güçlü yordamaktadır.",
    testType: "Çoklu Regresyon",
    image: "/assets/hypotesis/h2.png",
  },
  {
    id: "H3",
    shortTitle: "Grup Karşılaştırması",
    title: "Dijital Obezite Düzeyi ve Akademik Başarı",
    description:
      "Yüksek düzeyde dijital obeziteye sahip öğrencilerin akademik başarı puanları (GPA), düşük ve orta düzeydekilere göre anlamlı derecede düşüktür.",
    testType: "ANOVA / Kruskal-Wallis",
    image: "/assets/hypotesis/h3.png",
  },
  {
    id: "H4",
    shortTitle: "Aracılık Etkisi",
    title: "Uyku Kalitesinin Mediator Rolü",
    description:
      "Uyku kalitesi, dijital obezite ile akademik erteleme arasındaki ilişkide kısmi aracı (partial mediator) rol oynamaktadır. (Dijital Obezite → Uyku Bozukluğu → Erteleme)",
    testType: "Mediasyon Analizi",
    image: "/assets/hypotesis/h4.png",
  },
  {
    id: "H5",
    shortTitle: "Eşik Etkisi",
    title: "Ekran Süresi ve Non-lineer İlişki",
    description:
      "Ekran süresi ile akademik erteleme arasında doğrusal olmayan (non-lineer) bir eşik etkisi bulunmaktadır; belirli bir saatten sonra (örn. 4 saat) erteleme eğilimi kümülatif artış gösterir.",
    testType: "Non-lineer Regresyon",
    image: "/assets/hypotesis/h5.png",
  },
  {
    id: "H6",
    shortTitle: "Düzenleyici Etki",
    title: "FoMO'nun Moderator Rolü",
    description:
      "Gelişmeleri Kaçırma Korkusu (FoMO), dijital obezite ile akademik erteleme ilişkisinde düzenleyici (moderator) bir etkiye sahiptir; yüksek FoMO düzeyine sahip bireylerde bu ilişki daha kuvvetlidir.",
    testType: "Moderasyon Analizi",
    image: "/assets/hypotesis/h6.png",
  },
];

export default function Hypotheses() {
  const [currentPage, setCurrentPage] = useState(0);
  const [cardsPerPage, setCardsPerPage] = useState(3);
  const [isAnimating, setIsAnimating] = useState(false);

  // Responsive: ekran boyutuna göre kart sayısı
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setCardsPerPage(1);
      } else if (window.innerWidth < 1024) {
        setCardsPerPage(2);
      } else {
        setCardsPerPage(3);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const totalPages = Math.ceil(hypotheses.length / cardsPerPage);

  const nextPage = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentPage((prev) => (prev + 1) % totalPages);
    setTimeout(() => setIsAnimating(false), 300);
  }, [isAnimating, totalPages]);

  const prevPage = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages);
    setTimeout(() => setIsAnimating(false), 300);
  }, [isAnimating, totalPages]);

  // Görünen hipotezler
  const visibleHypotheses = hypotheses.slice(
    currentPage * cardsPerPage,
    currentPage * cardsPerPage + cardsPerPage
  );

  return (
    <div className="min-h-screen gradient-forest relative overflow-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="hypothesis-hero">
        {/* Spotlight Effect */}
        <div className="hero-spotlight" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          {/* Header with Image */}
          <div className="flex flex-col lg:flex-row items-center justify-between pt-24 sm:pt-28 lg:pt-32 pb-8 sm:pb-12 gap-8 lg:gap-4">
            {/* Left - Text */}
            <div className="text-center lg:text-left flex-1">
              <p className="hypothesis-subtitle">HADİ</p>
              <h1 className="hypothesis-title">BAŞLAYALIM</h1>
            </div>

            {/* Right - Image */}
            <div className="flex-1 flex justify-center lg:justify-end">
              <div className="relative">
                {/* Glow Effect */}
                <div className="absolute -inset-4 bg-gradient-to-r from-forest-400/20 via-accent-gold/15 to-forest-400/20 rounded-full blur-2xl opacity-60" />
                <img
                  src="/assets/hypotesis/hypotesis.png"
                  alt="Hipotez Analizi"
                  className="relative z-10 w-[280px] lg:w-[360px] xl:w-[420px] h-auto drop-shadow-2xl"
                />
              </div>
            </div>
          </div>

          {/* Carousel Container */}
          <div className="relative flex items-center justify-center">
            {/* Left Arrow */}
            <button
              onClick={prevPage}
              className="carousel-arrow carousel-arrow-left"
              aria-label="Önceki hipotezler"
              disabled={isAnimating}
            >
              <ChevronLeft className="w-6 h-6 sm:w-8 sm:h-8" />
            </button>

            {/* Cards Container */}
            <div className="carousel-container">
              <div
                className={`carousel-track ${
                  isAnimating ? "carousel-animating" : ""
                }`}
              >
                {visibleHypotheses.map((hypothesis) => (
                  <Link
                    key={hypothesis.id}
                    to={`/hypotheses/${hypothesis.id.toLowerCase()}`}
                    className="hypothesis-card group"
                  >
                    {/* Image Container */}
                    <div className="hypothesis-card-image">
                      <img
                        src={hypothesis.image}
                        alt={hypothesis.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "flex";
                        }}
                      />
                      {/* Fallback placeholder */}
                      <div
                        className="hypothesis-card-placeholder"
                        style={{ display: "none" }}
                      >
                        <span className="fluid-base text-cream-muted uppercase tracking-widest">
                          IMAGE
                        </span>
                      </div>
                    </div>

                    {/* Label */}
                    <div className="hypothesis-card-label">
                      <span className="hypothesis-card-id">
                        {hypothesis.id}
                      </span>
                      <span className="hypothesis-card-short">
                        {hypothesis.shortTitle}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Arrow */}
            <button
              onClick={nextPage}
              className="carousel-arrow carousel-arrow-right"
              aria-label="Sonraki hipotezler"
              disabled={isAnimating}
            >
              <ChevronRight className="w-6 h-6 sm:w-8 sm:h-8" />
            </button>
          </div>

          {/* Page Indicators */}
          <div className="flex justify-center gap-2 mt-8 sm:mt-12 pb-8">
            {Array.from({ length: totalPages }).map((_, index) => (
              <button
                key={index}
                onClick={() => !isAnimating && setCurrentPage(index)}
                className={`page-dot ${currentPage === index ? "active" : ""}`}
                aria-label={`Sayfa ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Ellipse Shadow */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <div className="ellipse-shadow" />
        </div>
      </section>
    </div>
  );
}
