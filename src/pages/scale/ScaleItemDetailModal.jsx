import React from "react";

// Soruya tıklanınca açılan detay modalı
export default function ScaleItemDetailModal({
  open,
  onClose,
  item,
  stats,
  children,
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fade-in">
      <div className="card-forest rounded-2xl shadow-2xl max-w-lg w-full p-7 relative animate-scale-in border border-cream-dark/20">
        <button
          className="absolute top-3 right-3 text-cream-muted hover:text-accent-gold text-2xl font-bold"
          onClick={onClose}
          aria-label="Kapat"
        >
          ×
        </button>
        <h3 className="font-heading text-lg text-cream-light mb-3">
          {item.text}
        </h3>
        {stats ? (
          <div className="mb-4">
            <div className="text-xs text-cream-muted mb-2">
              Ortalama: <b>{stats.mean}</b> · Yanıt: <b>{stats.validCount}</b>
            </div>
            {children}
          </div>
        ) : (
          <div className="text-cream-muted/60 text-sm mb-4">
            Veri bulunamadı.
          </div>
        )}
      </div>
    </div>
  );
}
