import React from "react";
import { Brain } from "lucide-react";

/**
 * Dashboard Footer bileşeni
 */
export function Footer() {
  return (
    <footer className="border-t mt-8">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            <span>Digital Obesity Analytics Dashboard</span>
          </div>
          <p>Dijital Obezite ve Akademik Erteleme Araştırması</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
