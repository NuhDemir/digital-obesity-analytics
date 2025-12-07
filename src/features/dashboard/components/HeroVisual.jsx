import React from "react";

/**
 * Hero Visual Component
 * Right side illustration and effects
 */
export function HeroVisual() {
  return (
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
  );
}

export default HeroVisual;
