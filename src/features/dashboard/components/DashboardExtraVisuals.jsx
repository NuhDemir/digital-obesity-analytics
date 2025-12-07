import React from "react";
import "@/styles/parallax.css";

// Ekstra animasyonlu SVG ve görsel efektler
export default function DashboardExtraVisuals() {
  return (
    <>
      {/* Yüzen yıldızlar */}
      <svg
        className="pointer-events-none fixed top-0 left-0 w-full h-full z-0 animate-float"
        style={{ opacity: 0.18 }}
      >
        <circle cx="12%" cy="18%" r="2.5" fill="#c9a227" />
        <circle cx="80%" cy="12%" r="1.8" fill="#2dd4bf" />
        <circle cx="60%" cy="80%" r="2.2" fill="#fb7185" />
        <circle cx="30%" cy="70%" r="1.5" fill="#fff" />
        <circle cx="90%" cy="60%" r="1.2" fill="#c9a227" />
        <circle cx="50%" cy="50%" r="2.8" fill="#2dd4bf" />
      </svg>
      {/* Hareketli gradient ışık */}
      <div
        className="absolute right-10 top-1/3 w-72 h-72 rounded-full bg-gradient-to-br from-accent-gold/30 to-accent-teal/20 blur-3xl animate-float"
        style={{ zIndex: 1, opacity: 0.22 }}
      />
      <div
        className="absolute left-10 bottom-10 w-56 h-56 rounded-full bg-gradient-to-tr from-accent-coral/30 to-accent-gold/10 blur-2xl animate-float"
        style={{ zIndex: 1, opacity: 0.18 }}
      />
    </>
  );
}
