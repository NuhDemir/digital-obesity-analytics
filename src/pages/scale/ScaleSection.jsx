import React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import ScaleItemRow from "./ScaleItemRow";

function ScaleSection({ scale, data, isActive, onToggle }) {
  const Icon = scale.icon;
  return (
    <div className="h1-card overflow-hidden">
      {/* Section Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 sm:p-6 hover:bg-forest-700/20 transition-colors"
        aria-expanded={isActive}
        aria-controls={`scale-section-${scale.id}`}
      >
        <div className="flex items-center gap-3 sm:gap-4">
          <div className={`p-2 sm:p-3 rounded-xl ${scale.bgColor}`}>
            <Icon className={`w-6 h-6 text-${scale.color}`} />
          </div>
          <div className="text-left">
            <h3 className="text-cream-light font-heading text-base sm:text-lg">
              {scale.title}
            </h3>
            <p className="text-cream-muted text-xs sm:text-sm">
              {scale.items.length} madde
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <span
            className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${scale.bgColor} text-${scale.color} border ${scale.borderColor}`}
          >
            {scale.id === "digital_obesity" && "DO"}
            {scale.id === "academic_procrastination" && "AE"}
            {scale.id === "sleep_quality" && "UK"}
          </span>
          {isActive ? (
            <ChevronUp className="w-5 h-5 text-cream-muted" />
          ) : (
            <ChevronDown className="w-5 h-5 text-cream-muted" />
          )}
        </div>
      </button>
      {/* Section Content */}
      {isActive && (
        <div
          className="border-t border-cream-dark/10 animate-fade-in"
          id={`scale-section-${scale.id}`}
        >
          {/* Description */}
          <div className="px-4 sm:px-6 py-3 sm:py-4 bg-forest-800/20">
            <p className="text-cream-muted text-xs sm:text-sm">
              {scale.description}
            </p>
          </div>
          {/* Items List */}
          <div className="divide-y divide-cream-dark/10">
            {scale.items.map((item, index) => (
              <ScaleItemRow
                key={item.code}
                item={item}
                index={index}
                data={data}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ScaleSection;
