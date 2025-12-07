import React from "react";
import { Info, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Interpretation Box Component
 * Displays statistical interpretation and insights
 */
export function InterpretationBox({
  title = "Yorumlama",
  interpretation,
  insights = [],
  type = "info",
  className,
}) {
  const types = {
    info: {
      bg: "bg-blue-500/10 border-blue-500/30",
      icon: Info,
      iconColor: "text-blue-400",
      iconBg: "bg-blue-500/20",
    },
    insight: {
      bg: "bg-yellow-500/10 border-yellow-500/30",
      icon: Lightbulb,
      iconColor: "text-yellow-400",
      iconBg: "bg-yellow-500/20",
    },
  };

  const variant = types[type] || types.info;
  const Icon = variant.icon;

  return (
    <div
      className={cn(
        "border rounded-xl p-6 backdrop-blur-sm",
        variant.bg,
        className
      )}
    >
      <div className="flex items-start gap-4">
        <div className={cn("p-3 rounded-lg flex-shrink-0", variant.iconBg)}>
          <Icon size={24} className={variant.iconColor} />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-bold text-cream-light mb-3">{title}</h3>
          {interpretation && (
            <p className="text-cream-dark leading-relaxed mb-4">
              {interpretation}
            </p>
          )}
          {insights.length > 0 && (
            <ul className="space-y-2">
              {insights.map((insight, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-sm text-cream-dark/80"
                >
                  <span className="text-cream-light mt-1">•</span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default InterpretationBox;
