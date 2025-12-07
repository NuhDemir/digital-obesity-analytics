import React from "react";
import { Brain } from "lucide-react";

/**
 * Yükleniyor durumu bileşeni
 */
export function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <div className="relative">
          <Brain className="h-16 w-16 text-primary animate-pulse mx-auto" />
        </div>
        <p className="text-muted-foreground">Veriler Hesaplanıyor...</p>
      </div>
    </div>
  );
}

export default LoadingSpinner;
