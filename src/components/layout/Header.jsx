import React from "react";
import {
  Brain,
  RefreshCw,
  LayoutDashboard,
  FlaskConical,
  ScatterChart,
  LineChart,
  BarChart3,
  GitBranch,
  Target,
  Shuffle,
} from "lucide-react";
import { Button } from "../ui/button";

/**
 * Navigasyon Linkleri
 */
const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "hypothesis", label: "Hipotez Testleri", icon: FlaskConical },
];

/**
 * Hipotez Alt Menüsü
 */
const HYPOTHESIS_ITEMS = [
  {
    id: "h1",
    label: "H1: Korelasyon",
    icon: ScatterChart,
    color: "text-blue-500",
  },
  {
    id: "h2",
    label: "H2: Regresyon",
    icon: LineChart,
    color: "text-purple-500",
  },
  {
    id: "h3",
    label: "H3: Fark Testleri",
    icon: BarChart3,
    color: "text-green-500",
  },
  {
    id: "h4",
    label: "H4: Aracılık",
    icon: GitBranch,
    color: "text-orange-500",
  },
  { id: "h5", label: "H5: Eşik", icon: Target, color: "text-red-500" },
  { id: "h6", label: "H6: Moderasyon", icon: Shuffle, color: "text-pink-500" },
];

/**
 * Dashboard Header bileşeni
 */
export function Header({
  onRefresh,
  currentPage = "dashboard",
  onPageChange,
  currentHypothesis = "h1",
  onHypothesisChange,
}) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Ana Header */}
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <Brain className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                Digital Obesity Analytics
              </h1>
              <p className="text-xs text-muted-foreground">
                Araştırma Dashboard
              </p>
            </div>
          </div>

          {/* Ana Navigasyon */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onPageChange?.(item.id)}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                    transition-all duration-200
                    ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }
                  `}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Sağ Taraf Butonları */}
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Yenile</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Hipotez Alt Navbar - Sadece Hipotez sayfasında göster */}
      {currentPage === "hypothesis" && (
        <div className="border-t bg-muted/30">
          <div className="container mx-auto px-4">
            <nav className="flex items-center gap-1 py-2 overflow-x-auto scrollbar-thin">
              {HYPOTHESIS_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = currentHypothesis === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onHypothesisChange?.(item.id)}
                    className={`
                      flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium
                      transition-all duration-200 whitespace-nowrap
                      ${
                        isActive
                          ? "bg-white text-foreground shadow-sm border border-border"
                          : "text-muted-foreground hover:text-foreground hover:bg-white/50"
                      }
                    `}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? item.color : ""}`} />
                    <span className="hidden sm:inline">{item.label}</span>
                    <span className="sm:hidden">{item.id.toUpperCase()}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Mobil Navigasyon */}
      <div className="md:hidden border-t">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-1 py-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onPageChange?.(item.id)}
                  className={`
                    flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium
                    transition-all duration-200
                    ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted"
                    }
                  `}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Header;
