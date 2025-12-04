import React, { useState } from "react";
import {
  ScatterChart as ScatterIcon,
  LineChart,
  BarChart3,
  GitBranch,
  Target,
  Shuffle,
  ChevronRight,
} from "lucide-react";
import {
  H1Correlation,
  H2Regression,
  H3DifferenceTests,
  H4Mediation,
  H5Threshold,
  H6Moderation,
} from "./index";

/**
 * Hipotez Sekmeleri Konfigürasyonu
 */
const HYPOTHESIS_TABS = [
  {
    id: "h1",
    label: "H1",
    title: "Korelasyon",
    fullTitle: "Korelasyon Analizi",
    icon: ScatterIcon,
    color: "blue",
    component: H1Correlation,
    ready: true,
  },
  {
    id: "h2",
    label: "H2",
    title: "Regresyon",
    fullTitle: "Regresyon Analizi",
    icon: LineChart,
    color: "purple",
    component: H2Regression,
    ready: false,
  },
  {
    id: "h3",
    label: "H3",
    title: "Fark Testleri",
    fullTitle: "ANOVA / T-Test",
    icon: BarChart3,
    color: "green",
    component: H3DifferenceTests,
    ready: false,
  },
  {
    id: "h4",
    label: "H4",
    title: "Aracılık",
    fullTitle: "Aracılık Etkisi (Mediation)",
    icon: GitBranch,
    color: "orange",
    component: H4Mediation,
    ready: false,
  },
  {
    id: "h5",
    label: "H5",
    title: "Eşik",
    fullTitle: "Eşik Analizi (Threshold)",
    icon: Target,
    color: "red",
    component: H5Threshold,
    ready: false,
  },
  {
    id: "h6",
    label: "H6",
    title: "Moderasyon",
    fullTitle: "Moderasyon (FoMO)",
    icon: Shuffle,
    color: "pink",
    component: H6Moderation,
    ready: false,
  },
];

/**
 * Renk sınıfları
 */
const colorClasses = {
  blue: {
    active: "bg-blue-100 text-blue-700 border-blue-300",
    hover: "hover:bg-blue-50",
    icon: "text-blue-500",
  },
  purple: {
    active: "bg-purple-100 text-purple-700 border-purple-300",
    hover: "hover:bg-purple-50",
    icon: "text-purple-500",
  },
  green: {
    active: "bg-green-100 text-green-700 border-green-300",
    hover: "hover:bg-green-50",
    icon: "text-green-500",
  },
  orange: {
    active: "bg-orange-100 text-orange-700 border-orange-300",
    hover: "hover:bg-orange-50",
    icon: "text-orange-500",
  },
  red: {
    active: "bg-red-100 text-red-700 border-red-300",
    hover: "hover:bg-red-50",
    icon: "text-red-500",
  },
  pink: {
    active: "bg-pink-100 text-pink-700 border-pink-300",
    hover: "hover:bg-pink-50",
    icon: "text-pink-500",
  },
};

/**
 * Ana Hipotez Dashboard Bileşeni
 * Navigation ve aktif sekme yönetimi
 */
export default function HypothesisDashboard({ data }) {
  const [activeTab, setActiveTab] = useState("h1");

  // Aktif sekme bilgisi
  const activeHypothesis = HYPOTHESIS_TABS.find((tab) => tab.id === activeTab);
  const ActiveComponent = activeHypothesis?.component;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              📊 Hipotez Testleri
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Araştırma hipotezlerinin istatistiksel analizi
            </p>
          </div>

          {/* Breadcrumb */}
          <div className="hidden sm:flex items-center text-sm text-gray-500">
            <span>Hipotezler</span>
            <ChevronRight className="h-4 w-4 mx-1" />
            <span className="font-medium text-gray-900">
              {activeHypothesis?.fullTitle}
            </span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 bg-gray-50/50">
        <div className="px-4 py-2">
          <nav className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin">
            {HYPOTHESIS_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const colors = colorClasses[tab.color];

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium
                    transition-all duration-200 whitespace-nowrap border
                    ${
                      isActive
                        ? colors.active
                        : `border-transparent text-gray-600 ${colors.hover}`
                    }
                  `}
                >
                  <Icon className={`h-4 w-4 ${isActive ? "" : colors.icon}`} />
                  <span className="hidden sm:inline">{tab.label}:</span>
                  <span>{tab.title}</span>
                  {!tab.ready && (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-gray-200 text-gray-500 rounded">
                      Soon
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-6">
        {ActiveComponent && <ActiveComponent data={data} />}
      </div>
    </div>
  );
}
