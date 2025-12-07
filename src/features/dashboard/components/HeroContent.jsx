import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

/**
 * Hero Content Component
 * Main hero section content (left side)
 */
export function HeroContent() {
  return (
    <div className="space-y-8 animate-fade-up">
      {/* Subtitle */}
      <p className="hero-subtitle text-sm sm:text-base">TEKNOLOJİYE NE KADAR</p>

      {/* Main Title */}
      <h1 className="hero-title text-4xl sm:text-5xl md:text-6xl lg:text-[5.8rem]">
        BAĞIMLISIN?
      </h1>

      {/* Description */}
      <p className="hero-description font-body text-sm sm:text-base md:text-lg max-w-xl">
        Dijital obezite ve akademik erteleme arasındaki ilişkiyi keşfedin.
        Gerçek katılımcı verileriyle desteklenen görsel ve istatistikler.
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
    </div>
  );
}

export default HeroContent;
