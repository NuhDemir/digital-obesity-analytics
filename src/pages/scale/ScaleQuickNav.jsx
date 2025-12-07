import React from "react";

// Hızlı erişim ve arama kutusu
export default function ScaleQuickNav({
  scales,
  onSelectScale,
  onSearch,
  searchValue,
}) {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-3 mb-6 animate-fade-in">
      <input
        type="text"
        className="w-full sm:w-72 px-4 py-2 rounded-full bg-forest-800/60 border border-cream-dark/20 text-cream-light placeholder:text-cream-muted focus:outline-none focus:ring-2 focus:ring-accent-gold transition"
        placeholder="Ölçek veya madde ara..."
        value={searchValue}
        onChange={(e) => onSearch(e.target.value)}
      />
      <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
        {scales.map((scale) => (
          <button
            key={scale.id}
            className={`px-3 py-1 rounded-full text-xs font-medium border ${scale.bgColor} ${scale.borderColor} hover:scale-105 transition card-forest`}
            onClick={() => onSelectScale(scale.id)}
            style={{ minWidth: 90 }}
          >
            {scale.title}
          </button>
        ))}
      </div>
    </div>
  );
}
