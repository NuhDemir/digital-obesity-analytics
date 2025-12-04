import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Navbar from "../components/layout/Navbar";

/**
 * Home Page - Ana Sayfa
 * Görseldeki tasarıma uygun Hero Section
 */
export default function Home() {
  return (
    <div className="min-h-screen gradient-forest relative overflow-hidden">
      {/* Navbar */}
      <Navbar />

      {/* Hero Section */}
      <section className="hero-section pt-20">
        {/* Spotlight Effect */}
        <div className="hero-spotlight" />

        <div className="container mx-auto px-6 md:px-12 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-5rem)]">
            {/* Left Content */}
            <div className="space-y-8 animate-fade-up">
              {/* Subtitle */}
              <p className="hero-subtitle">TEKNOLOJİYE NE KADAR</p>

              {/* Main Title */}
              <h1 className="hero-title">BAĞIMLISIN?</h1>

              {/* Description */}
              <p className="hero-description font-body">
                Dijital obezite ve akademik erteleme arasındaki ilişkiyi
                keşfedin. 140+ üniversite öğrencisinin verileriyle desteklenen
                analitik sonuçlar.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link
                  to="/hypotheses"
                  className="btn-primary inline-flex items-center justify-center gap-2"
                >
                  Araştırmayı İncele
                  <ArrowRight size={18} />
                </Link>
                <Link
                  to="/results"
                  className="btn-outline inline-flex items-center justify-center gap-2"
                >
                  Sonuçları Gör
                </Link>
              </div>

              {/* Stats Mini */}
              <div className="flex items-center gap-6 sm:gap-8 pt-8 border-t border-cream-dark/20">
                <div className="text-center">
                  <p className="stat-number">140+</p>
                  <p className="stat-label font-body">Katılımcı</p>
                </div>
                <div className="text-center">
                  <p className="stat-number">6</p>
                  <p className="stat-label font-body">Hipotez</p>
                </div>
                <div className="text-center">
                  <p className="stat-number">33</p>
                  <p className="stat-label font-body">Soru</p>
                </div>
              </div>
            </div>

            {/* Right Content - Visual Element */}
            <div className="relative hidden md:flex items-center justify-end ml-auto">
              {/* Glow Effect */}
              <div className="absolute right-0 w-[400px] h-[400px] lg:w-[500px] lg:h-[500px] rounded-full gradient-spotlight animate-pulse-slow opacity-30 blur-2xl" />

              {/* Digital Illustration */}
              <img
                src="/assets/digital.png"
                alt="Dijital alışkanlık illüstrasyonu"
                className="relative z-10 w-[340px] lg:w-[460px] xl:w-[540px] h-auto object-contain drop-shadow-2xl animate-float mr-0 lg:-mr-8 xl:-mr-12"
              />

              {/* Ellipse Shadow */}
              <div className="absolute bottom-0 right-1/4">
                <div className="ellipse-shadow" />
              </div>
            </div>
          </div>
        </div>

        {/* Page Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <div className="page-indicator">
            <span className="page-dot active" />
            <span className="page-dot" />
            <span className="page-dot" />
          </div>
        </div>
      </section>
    </div>
  );
}
