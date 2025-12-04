import React from "react";
import { Clock, Beaker } from "lucide-react";

/**
 * Placeholder bileşeni - Henüz uygulanmamış hipotez görünümleri için
 */
export default function HypothesisPlaceholder({
  title,
  description,
  icon: Icon = Beaker,
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
      <div className="bg-muted/30 rounded-full p-6 mb-6">
        <Icon className="h-12 w-12 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-center max-w-md mb-4">
        {description}
      </p>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Clock className="h-4 w-4" />
        <span>Yakında Eklenecek</span>
      </div>
    </div>
  );
}
