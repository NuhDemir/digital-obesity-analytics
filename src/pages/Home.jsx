import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  RefreshCw,
  Users,
  FlaskConical,
  HelpCircle,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";

// API URL
const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

/**
 * Home Page - Ana Sayfa
 * Görseldeki tasarıma uygun Hero Section
 * Google Sheets'ten çekilen dinamik verilerle
 */
export default function Home() {
  const [stats, setStats] = useState({
    participants: 0,
    hypotheses: 6,
    questions: 57, // 33 DO + 19 AE + 5 Uyku
  });
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  // Veri yükle
  useEffect(() => {
    fetchParticipantCount();
  }, []);

  // Katılımcı sayısını API'den çek
  const fetchParticipantCount = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/responses`);
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setStats((prev) => ({
            ...prev,
            participants: result.count || result.data?.length || 0,
          }));
        }
      }
    } catch (error) {
      console.error("Katılımcı sayısı alınamadı:", error);
    } finally {
      setLoading(false);
    }
  };

  // Google Sheets'ten senkronize et
  const handleSync = async () => {
    if (syncing) return;

    setSyncing(true);
    try {
      const response = await fetch(`${API_BASE_URL}/sync-sheets`, {
        method: "POST",
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setStats((prev) => ({
            ...prev,
            participants: result.stats?.totalInDB || prev.participants,
          }));
          setLastSync(new Date().toLocaleTimeString("tr-TR"));
          // Sayıyı tekrar güncelle
          await fetchParticipantCount();
        }
      }
    } catch (error) {
      console.error("Senkronizasyon hatası:", error);
    } finally {
      setSyncing(false);
    }
  };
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
              <p className="hero-subtitle text-sm sm:text-base">
                TEKNOLOJİYE NE KADAR
              </p>

              {/* Main Title */}
              <h1 className="hero-title text-4xl sm:text-5xl md:text-6xl lg:text-[5.8rem]">
                BAĞIMLISIN?
              </h1>

              {/* Description */}
              <p className="hero-description font-body text-sm sm:text-base md:text-lg max-w-xl">
                Dijital obezite ve akademik erteleme arasındaki ilişkiyi
                keşfedin. Gerçek katılımcı verileriyle desteklenen görsel ve
                istatistikler.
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
                  <div className="flex items-center justify-center gap-1">
                    <Users size={18} className="text-cream-dark" />
                    <p className="stat-number text-2xl sm:text-3xl md:text-4xl">
                      {loading ? "..." : stats.participants}
                    </p>
                  </div>
                  <p className="stat-label font-body">Katılımcı</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <FlaskConical size={16} className="text-cream-dark" />
                    <p className="stat-number">{stats.hypotheses}</p>
                  </div>
                  <p className="stat-label font-body">Hipotez</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <HelpCircle size={16} className="text-cream-dark" />
                    <p className="stat-number">{stats.questions}</p>
                  </div>
                  <p className="stat-label font-body">Soru</p>
                </div>

                {/* Sync Button */}
                <button
                  onClick={handleSync}
                  disabled={syncing}
                  className="ml-auto flex items-center gap-2 px-3 py-2 rounded-lg bg-cream-dark/10 hover:bg-cream-dark/20 transition-colors text-cream-light text-sm disabled:opacity-50"
                  title="Google Sheets'ten verileri güncelle"
                >
                  <RefreshCw
                    size={16}
                    className={syncing ? "animate-spin" : ""}
                  />
                  <span className="hidden sm:inline">
                    {syncing ? "Güncelleniyor..." : "Güncelle"}
                  </span>
                </button>
              </div>

              {/* Last Sync Info */}
              {lastSync && (
                <p className="text-xs text-cream-dark/60 mt-2">
                  Son güncelleme: {lastSync}
                </p>
              )}
            </div>

            {/* Right Content - Visual Element */}
            <div className="relative hidden md:flex items-center justify-end ml-auto">
              {/* Stronger Backlight (behind image) */}
              <div className="image-backlight" />

              {/* Subtle Glow Layer */}
              <div className="absolute right-0 w-[400px] h-[400px] lg:w-[520px] lg:h-[520px] rounded-full gradient-spotlight animate-pulse-slow opacity-40 blur-3xl" />

              {/* Digital Illustration */}
              <img
                src="/assets/digital.png"
                alt="Dijital alışkanlık illüstrasyonu"
                className="relative z-10 w-[300px] sm:w-[340px] lg:w-[460px] xl:w-[540px] h-auto object-contain drop-shadow-2xl animate-float mr-0 lg:-mr-8 xl:-mr-12"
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
