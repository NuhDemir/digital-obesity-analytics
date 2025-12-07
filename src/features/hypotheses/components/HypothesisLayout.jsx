import React from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft, Download, Share2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

/**
 * Universal Layout Wrapper for Hypothesis Pages
 *
 * Features:
 * - Consistent page structure across H1-H6
 * - Breadcrumb navigation
 * - Export/share actions
 * - Responsive padding & spacing
 * - Error boundaries
 * - Loading states
 *
 * Usage:
 * <HypothesisLayout
 *   hypothesisId="H1"
 *   title="Korelasyon Analizi"
 *   breadcrumbs={[{ label: "Ana Sayfa", to: "/" }, { label: "Hipotezler", to: "/hipotezler" }]}
 * >
 *   <HypothesisCard />
 *   <StatsGrid />
 * </HypothesisLayout>
 */
export function HypothesisLayout({
  hypothesisId,
  title,
  subtitle,
  breadcrumbs = [],
  children,
  actions,
  isLoading = false,
  error = null,
  className,
  contentClassName,
  showBackButton = true,
  showExportButton = true,
}) {
  const navigate = useNavigate();

  // Error State
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-forest-900 via-forest-800 to-forest-900 flex items-center justify-center px-4">
        <div className="hypothesis-card max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-heading text-cream-light mb-2">
            Bir Hata Oluştu
          </h2>
          <p className="text-cream-muted mb-6">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="btn-secondary px-6 py-2"
          >
            Geri Dön
          </button>
        </div>
      </div>
    );
  }

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-forest-900 via-forest-800 to-forest-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent-gold/20 border-t-accent-gold rounded-full animate-spin mx-auto mb-4" />
          <p className="text-cream-muted">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "min-h-screen bg-gradient-to-br from-forest-900 via-forest-800 to-forest-900",
        "px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16",
        "py-6 sm:py-8 md:py-10 lg:py-16",
        className
      )}
    >
      {/* Container */}
      <div className="container mx-auto max-w-7xl">
        {/* Header Section */}
        <header className="mb-6 sm:mb-8 md:mb-10 lg:mb-12">
          {/* Breadcrumbs */}
          {breadcrumbs.length > 0 && (
            <nav className="flex items-center gap-2 text-xs sm:text-sm text-cream-muted mb-3 sm:mb-4">
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={index}>
                  {index > 0 && <span>/</span>}
                  <button
                    onClick={() => crumb.to && navigate(crumb.to)}
                    className={cn(
                      "hover:text-accent-gold transition-colors",
                      !crumb.to && "cursor-default"
                    )}
                  >
                    {crumb.label}
                  </button>
                </React.Fragment>
              ))}
            </nav>
          )}

          {/* Title Row */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Title Section */}
            <div className="flex items-center gap-4">
              {showBackButton && (
                <button
                  onClick={() => navigate(-1)}
                  className="flex-shrink-0 w-10 h-10 rounded-lg bg-forest-800/50 hover:bg-forest-700 flex items-center justify-center transition-colors"
                  aria-label="Geri"
                >
                  <ChevronLeft className="w-5 h-5 text-cream-light" />
                </button>
              )}

              <div>
                {/* Hypothesis Badge */}
                {hypothesisId && (
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-gold/10 border border-accent-gold/30 mb-2">
                    <span className="text-xs font-semibold text-accent-gold uppercase tracking-wide">
                      {hypothesisId}
                    </span>
                  </div>
                )}

                {/* Title */}
                <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-heading text-cream-light mb-1 leading-tight">
                  {title}
                </h1>

                {/* Subtitle */}
                {subtitle && (
                  <p className="text-sm sm:text-base md:text-lg text-cream-muted leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 sm:gap-3">
              {showExportButton && (
                <button
                  className="btn-secondary px-3 sm:px-4 py-2 text-xs sm:text-sm flex items-center gap-2"
                  aria-label="Dışa Aktar"
                >
                  <Download className="w-3 sm:w-4 h-3 sm:h-4" />
                  <span className="hidden sm:inline">Dışa Aktar</span>
                </button>
              )}

              {actions}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main
          className={cn(
            "space-y-6 sm:space-y-8 md:space-y-10 lg:space-y-12",
            contentClassName
          )}
        >
          {children}
        </main>

        {/* Footer Navigation */}
        <footer className="mt-12 pt-8 border-t border-forest-700">
          <div className="flex justify-between items-center">
            <button
              onClick={() => navigate(-1)}
              className="text-cream-muted hover:text-accent-gold transition-colors flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Geri Dön
            </button>

            <button
              onClick={() => navigate("/hypotheses")}
              className="text-cream-muted hover:text-accent-gold transition-colors"
            >
              Tüm Hipotezler
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

/**
 * Section wrapper for hypothesis page content blocks
 */
export function HypothesisSection({
  title,
  description,
  children,
  className,
  id,
}) {
  return (
    <section id={id} className={cn("scroll-mt-24", className)}>
      {(title || description) && (
        <div className="mb-6">
          {title && (
            <h2 className="text-xl md:text-2xl font-heading text-cream-light mb-2">
              {title}
            </h2>
          )}
          {description && (
            <p className="text-cream-muted leading-relaxed">{description}</p>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

export default HypothesisLayout;
