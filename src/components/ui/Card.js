import React from "react";

/**
 * Card Component
 * Reusable card container
 */
export function Card({
  title,
  subtitle,
  children,
  className = "",
  headerClassName = "",
  bodyClassName = "",
  actions,
}) {
  return (
    <div
      className={`bg-white rounded-xl shadow-lg overflow-hidden ${className}`}
    >
      {(title || subtitle || actions) && (
        <div
          className={`px-6 py-4 border-b border-gray-200 ${headerClassName}`}
        >
          <div className="flex items-center justify-between">
            <div>
              {title && (
                <h3 className="text-xl font-bold text-gray-900">{title}</h3>
              )}
              {subtitle && (
                <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
              )}
            </div>
            {actions && (
              <div className="flex items-center gap-2">{actions}</div>
            )}
          </div>
        </div>
      )}
      <div className={`p-6 ${bodyClassName}`}>{children}</div>
    </div>
  );
}

/**
 * CardContent - Simple content wrapper
 */
export function CardContent({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}

/**
 * CardHeader - Card header component
 */
export function CardHeader({ children, className = "" }) {
  return <div className={`px-6 py-4 ${className}`}>{children}</div>;
}

/**
 * CardTitle - Card title component
 */
export function CardTitle({ children, className = "" }) {
  return (
    <h3 className={`text-xl font-bold text-gray-900 ${className}`}>
      {children}
    </h3>
  );
}

/**
 * CardDescription - Card description/subtitle component
 */
export function CardDescription({ children, className = "" }) {
  return (
    <p className={`text-sm text-gray-600 mt-1 ${className}`}>{children}</p>
  );
}

export default Card;
