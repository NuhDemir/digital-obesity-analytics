import React, { useState, useMemo } from "react";
import { Eye, EyeOff, BarChart3 } from "lucide-react";
import ItemStatsChart from "./ItemStatsChart";
import { calculateItemStats } from "./scaleUtils";

function ScaleItemRow({ item, index, data }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const stats = useMemo(() => {
    if (!isExpanded) return null;
    return calculateItemStats(data, item.code);
  }, [data, item.code, isExpanded]);
  const isLikertScale = !item.type;
  return (
    <div className="border-b border-cream-dark/10 last:border-b-0">
      {/* Item Header */}
      <div
        className={`flex items-start gap-3 sm:gap-4 p-3 sm:p-4 cursor-pointer hover:bg-forest-700/30 transition-colors ${
          isExpanded ? "bg-forest-700/20" : ""
        }`}
        onClick={() => isLikertScale && setIsExpanded(!isExpanded)}
      >
        {/* Index Badge */}
        <div className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-forest-800/50 border border-cream-dark/20 flex items-center justify-center">
          <span className="text-cream-muted text-xs sm:text-sm font-mono">
            {index + 1}
          </span>
        </div>
        {/* Question Text */}
        <div className="flex-1 min-w-0">
          <p className="text-cream-light text-xs sm:text-sm leading-relaxed">
            {item.text}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-forest-800/50 border border-cream-dark/20 text-cream-muted text-xs font-mono">
              {item.code}
            </span>
            {item.type && (
              <span className="px-2 py-0.5 rounded bg-purple-500/20 border border-purple-500/30 text-purple-400 text-xs">
                {item.type === "time" && "Saat"}
                {item.type === "duration" && "Süre"}
                {item.type === "hours" && "Saat"}
                {item.type === "quality" && "Kalite"}
              </span>
            )}
          </div>
        </div>
        {/* Action Button */}
        {isLikertScale && (
          <button
            className={`flex-shrink-0 p-2 rounded-lg transition-all ${
              isExpanded
                ? "bg-accent-gold/20 text-accent-gold"
                : "bg-forest-800/50 text-cream-muted hover:text-cream-light hover:bg-forest-700/50"
            }`}
            aria-label={isExpanded ? "Grafiği Gizle" : "Grafiği Göster"}
          >
            {isExpanded ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {/* Expanded Stats */}
      {isExpanded && isLikertScale && (
        <div className="px-3 sm:px-4 pb-4 animate-fade-in">
          <div className="ml-8 sm:ml-12 p-3 sm:p-4 rounded-xl bg-forest-800/30 border border-cream-dark/10">
            <h4 className="text-cream-light font-medium mb-4 flex items-center gap-2">
              <BarChart3 size={16} className="text-accent-gold" />
              Yanıt Dağılımı
            </h4>
            <ItemStatsChart stats={stats} />
          </div>
        </div>
      )}
    </div>
  );
}

export default ScaleItemRow;
