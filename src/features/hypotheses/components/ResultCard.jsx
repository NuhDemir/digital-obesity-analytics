import React from "react";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Result Card Component
 * Displays hypothesis test results with status indicator
 */
export function ResultCard({
  isSignificant,
  title = "Test Sonucu",
  children,
  className,
}) {
  const variants = {
    true: {
      bg: "bg-green-500/10 border-green-500/30",
      icon: CheckCircle2,
      iconColor: "text-green-400",
      label: "Hipotez Kabul",
      labelColor: "text-green-400",
    },
    false: {
      bg: "bg-red-500/10 border-red-500/30",
      icon: XCircle,
      iconColor: "text-red-400",
      label: "Hipotez Red",
      labelColor: "text-red-400",
    },
    null: {
      bg: "bg-yellow-500/10 border-yellow-500/30",
      icon: AlertCircle,
      iconColor: "text-yellow-400",
      label: "Belirsiz",
      labelColor: "text-yellow-400",
    },
  };

  const variant = variants[isSignificant] || variants.null;
  const Icon = variant.icon;

  return (
    <div
      className={cn(
        "border rounded-xl p-6 backdrop-blur-sm",
        variant.bg,
        className
      )}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className={cn("p-3 rounded-lg", variant.bg)}>
          <Icon size={24} className={variant.iconColor} />
        </div>
        <div>
          <h3 className={cn("text-lg font-bold", variant.labelColor)}>
            {variant.label}
          </h3>
          <p className="text-sm text-cream-dark">{title}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

export default ResultCard;
