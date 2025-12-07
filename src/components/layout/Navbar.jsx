import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { path: "/", label: "Anasayfa" },
  { path: "/findings", label: "Bulgular" },
  { path: "/hypotheses", label: "Hipotezler" },
  { path: "/results", label: "Sonuçlar" },
  { path: "/research", label: "Veri Export" },
  { path: "/scale", label: "Ölçekler" },
  { path: "/survey", label: "Ankete Katıl" },
  { path: "/about", label: "Hakkımızda" },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Mobile menu kapalıyken scroll engelle
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  return (
    <header
      className={`navbar ${
        isScrolled ? "navbar-scrolled" : "navbar-transparent"
      }`}
      style={{
        transition: "background 0.4s cubic-bezier(.4,0,.2,1)",
        backdropFilter: isScrolled ? "blur(12px)" : "none",
      }}
    >
      <div className="container mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex flex-col leading-none group">
            <span className="font-logo text-xl md:text-2xl tracking-widest text-cream-light group-hover:text-cream animate-fade-in">
              DİGİTAL
            </span>
            <span className="font-logo text-sm md:text-base tracking-[0.3em] text-cream-dark group-hover:text-cream-light animate-fade-in">
              OBESİTY
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2 xl:gap-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link font-body px-3 py-2 rounded-lg transition-all duration-300 hover:bg-cream-dark/10 hover:scale-105 ${
                  location.pathname === link.path
                    ? "active bg-cream-dark/20"
                    : ""
                }`}
                style={{
                  fontWeight: location.pathname === link.path ? 700 : 500,
                  fontSize: "clamp(0.95rem, 0.9rem + 0.2vw, 1.1rem)",
                }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="md:hidden p-3 rounded-full bg-forest-dark/40 hover:bg-forest-dark/60 text-cream-light transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-cream-dark"
            aria-label="Menüyü Aç/Kapat"
            style={{ zIndex: 51 }}
          >
            {isMobileOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Navigation - Tam ekran overlay, blur, animasyon */}
        {isMobileOpen && (
          <div
            className="fixed inset-0 z-50 bg-forest-950/80 backdrop-blur-lg animate-fade-in flex flex-col"
            style={{ minHeight: "100vh" }}
          >
            <nav className="flex-1 flex flex-col justify-center items-center gap-2 animate-slide-in">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMobileOpen(false)}
                  className={`nav-link font-body text-xl sm:text-2xl px-6 py-4 rounded-xl transition-all duration-300 hover:bg-cream-dark/10 hover:scale-105 ${
                    location.pathname === link.path
                      ? "active bg-cream-dark/20"
                      : ""
                  }`}
                  style={{
                    fontWeight: location.pathname === link.path ? 700 : 500,
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            {/* Kapatma butonu - tam ekran menüde */}
            <button
              onClick={() => setIsMobileOpen(false)}
              className="absolute top-6 right-6 p-3 rounded-full bg-forest-dark/40 hover:bg-forest-dark/60 text-cream-light transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-cream-dark"
              aria-label="Menüyü Kapat"
              style={{ zIndex: 52 }}
            >
              <X size={28} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
