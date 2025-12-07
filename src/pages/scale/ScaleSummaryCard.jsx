import React from "react";

// Her ölçek için özet kartı
export default function ScaleSummaryCard({
  scale,
  participantCount,
  itemCount,
  onClick,
}) {
  const Icon = scale.icon;
  return (
    <div
      className={`h1-card flex items-center gap-3 p-4 cursor-pointer hover:scale-[1.03] hover:shadow-2xl transition-all duration-300 ${scale.bgColor} ${scale.borderColor}`}
      onClick={onClick}
      style={{ minHeight: 80 }}
    >
      <div className="p-2 rounded-lg bg-white/10">
        <Icon className={`w-7 h-7 text-${scale.color}`} />
      </div>
      <div className="flex-1">
        <div className="font-heading text-base text-cream-light mb-1">
          {scale.title}
        </div>
        <div className="flex gap-2 text-xs text-cream-muted">
          <span>{itemCount} madde</span>
          <span>·</span>
          <span>{participantCount} katılımcı</span>
        </div>
      </div>
    </div>
  );
}
