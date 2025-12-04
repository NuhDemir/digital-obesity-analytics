import React from "react";
import { Brain, Sun, Moon, RefreshCw } from "lucide-react";
import { Button } from "../ui/button";

/**
 * Dashboard Header bileşeni
 */
export function Header({ darkMode, onToggleTheme, onRefresh }) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <Brain className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Digital Obesity Analytics
              </h1>
              <p className="text-sm text-muted-foreground">
                Araştırma Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Yenile
            </Button>
            <Button variant="outline" size="sm" onClick={onToggleTheme}>
              {darkMode ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
