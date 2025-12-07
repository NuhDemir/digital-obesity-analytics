import React from "react";
import Navbar from "./Navbar";

/**
 * Page Layout Component
 * Standard page layout with navbar and content area
 */
export function PageLayout({
  title,
  subtitle,
  children,
  containerClassName = "",
  contentClassName = "",
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />
      <div
        className={`container mx-auto px-4 py-8 max-w-7xl ${containerClassName}`}
      >
        {(title || subtitle) && (
          <div className="mb-8">
            {title && (
              <h1 className="text-4xl font-bold text-gray-900 mb-4">{title}</h1>
            )}
            {subtitle && (
              <p className="text-xl text-gray-600 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        )}
        <div className={contentClassName}>{children}</div>
      </div>
    </div>
  );
}

export default PageLayout;
