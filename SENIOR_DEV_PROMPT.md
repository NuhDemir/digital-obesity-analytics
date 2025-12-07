# 👨‍💻 Senior Developer Refactoring Prompt

## 🎯 Görev Tanımı

Digital Obesity Analytics projesini **Feature-Driven Architecture** yapısına dönüştürmen gerekiyor. Mevcut monolitik yapı yerine, domain-driven, modüler ve ölçeklenebilir bir mimari oluşturacaksın.

---

## 📋 Senin Rolün

Sen deneyimli bir **Senior Frontend Architect** olarak:

1. ✅ Mevcut kodu analiz edip sorunları tespit ediyorsun
2. ✅ Her dosyanın max 200 satır olmasını sağlıyorsun
3. ✅ Feature boundaries'leri net çiziyorsun
4. ✅ Clean Code ve SOLID prensiplerini uyguluyorsun
5. ✅ Import path'leri temiz ve maintainable tutuyorsun

---

## 🏗️ Hedef Mimari Yapı

```
src/
├── app/                     # Global setup (router, providers)
├── components/              # SADECE global, dumb UI components
├── features/                # Domain-driven features
│   ├── dashboard/
│   ├── hypotheses/
│   ├── survey/
│   ├── research/
│   └── about/
├── hooks/                   # Global hooks
├── lib/                     # 3rd party wrappers
├── utils/                   # Pure functions
└── config/                  # Env, constants, theme
```

---

## 🔧 Refactoring Görevleri

### Task 1: Klasör Yapısı Oluşturma

**Görev**: Yeni feature-driven klasör yapısını oluştur

**Yapılacaklar**:

```bash
# Yeni klasörleri oluştur
src/app/router/
src/app/providers/
src/features/dashboard/
src/features/hypotheses/
src/features/survey/
src/features/research/
src/features/about/
src/config/
src/lib/api/
```

**Kontrol**:

- [ ] Tüm klasörler oluşturuldu
- [ ] Her feature altında api/, components/, hooks/, pages/ var
- [ ] index.js dosyaları eklendi

---

### Task 2: Config Migration

**Görev**: Constants, theme ve env dosyalarını config/ altına taşı

**Yapılacaklar**:

1. `src/constants/index.js` → `src/config/constants.js`
2. `src/styles/theme.js` → `src/config/theme.js`
3. Environment variables için `src/config/env.js` oluştur
4. `src/config/index.js` oluştur ve export et

**Örnek**:

```javascript
// src/config/env.js
export const ENV = {
  API_URL: import.meta.env.VITE_API_URL || '/.netlify/functions',
  IS_DEV: import.meta.env.DEV,
  IS_PROD: import.meta.env.PROD,
};

// src/config/constants.js
export const CSV_FILE = "/assets/...csv";
export const CHART_COLORS = { ... };
export const STAT_VARIANTS = { ... };

// src/config/index.js
export * from './env';
export * from './constants';
export * from './theme';
```

**Kontrol**:

- [ ] `config/` klasörü tamamlandı
- [ ] Tüm eski import'lar güncellendi
- [ ] Hiçbir magic string kalmadı

---

### Task 3: DataCleaner Modülerleştirme

**Görev**: 864 satırlık dataCleaner.js'i modüllere böl

**Yapılacaklar**:

```
src/features/survey/services/DataCleaner/
├── attention-check.js      # ~100 satır
├── reverse-coding.js       # ~100 satır
├── score-calculation.js    # ~150 satır
├── variable-mapping.js     # ~100 satır
├── dataCleaner.js          # ~150 satır (orchestrator)
└── index.js
```

**attention-check.js**:

```javascript
/**
 * Dikkat kontrolü ile geçersiz yanıtları filtreler
 */
export function filterInvalidResponses(data) {
  return data.filter((row) => {
    const attentionValue = row["Dikkat Kontrolü"];
    return attentionValue && attentionValue.trim() === "4";
  });
}

export function getFilteredCount(original, filtered) {
  return {
    original: original.length,
    filtered: filtered.length,
    removed: original.length - filtered.length,
  };
}
```

**reverse-coding.js**:

```javascript
/**
 * Ters kodlama uygular
 */
export const REVERSE_ITEMS = {
  akademik_erteleme: [2, 7, 8, 13, 20],
  // ...
};

export function applyReverseCoding(value, shouldReverse) {
  if (!shouldReverse) return value;
  return 6 - value; // Likert 1-5 → 5-1
}
```

**Kontrol**:

- [ ] Her dosya max 200 satır
- [ ] Her modül tek bir sorumluluk (Single Responsibility)
- [ ] Clean import/export structure
- [ ] Ana dataCleaner.js sadece orchestrate ediyor

---

### Task 4: Components Reorganization

**Görev**: Components'leri global UI vs feature-specific olarak ayır

**Global UI Components** (`src/components/ui/`):

```
components/ui/
├── Button/
│   ├── Button.jsx
│   └── index.js
├── Card/
├── Spinner/
├── Input/
└── index.js
```

**Button Örneği** (max 100 satır):

```javascript
// src/components/ui/Button/Button.jsx
import React from "react";

export function Button({
  variant = "primary",
  size = "md",
  children,
  ...props
}) {
  const baseClasses = "rounded-lg transition-all";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
  };

  return (
    <button className={`${baseClasses} ${variants[variant]}`} {...props}>
      {children}
    </button>
  );
}

// src/components/ui/Button/index.js
export { Button } from "./Button";
```

**Layout Components** (`src/components/layout/`):

```
components/layout/
├── Navbar/
├── Footer/
├── Header/
├── PageLayout/     # Yeni ekle
└── index.js
```

**PageLayout Örneği**:

```javascript
// src/components/layout/PageLayout/PageLayout.jsx
import React from "react";
import { Navbar } from "../Navbar";
import { Footer } from "../Footer";

export function PageLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        {title && <h1 className="text-4xl font-bold mb-4">{title}</h1>}
        {subtitle && <p className="text-xl text-gray-600 mb-8">{subtitle}</p>}
        {children}
      </div>
      <Footer />
    </div>
  );
}
```

**Feature Components** (örnek: `features/hypotheses/components/`):

```
features/hypotheses/components/
├── H1Correlation/
│   ├── CorrelationMatrix.jsx   # Max 150 satır
│   ├── CorrelationChart.jsx    # Max 150 satır
│   └── index.js
├── H2Regression/
│   ├── RegressionResults.jsx
│   ├── RegressionChart.jsx
│   └── index.js
└── index.js
```

**Kontrol**:

- [ ] Global components `components/ui` ve `components/layout` içinde
- [ ] Feature-specific components kendi feature'larında
- [ ] Her component max 200 satır
- [ ] Barrel exports (index.js) mevcut

---

### Task 5: Dashboard Feature Migration

**Görev**: Home page'i Dashboard feature'a dönüştür

**Yapı**:

```
features/dashboard/
├── api/
│   ├── getDashboardStats.js
│   └── index.js
├── components/
│   ├── StatsSection/
│   ├── ChartsSection/
│   ├── HeatmapSection/
│   └── index.js
├── hooks/
│   ├── useDashboardData.js
│   └── index.js
├── pages/
│   ├── DashboardPage.jsx
│   └── index.js
└── index.js
```

**useDashboardData Hook** (max 100 satır):

```javascript
// features/dashboard/hooks/useDashboardData.js
import { useMemo } from "react";
import { useApi } from "@/hooks";
import { processStats } from "../utils";

export function useDashboardData() {
  const { data: statsData, loading: statsLoading } = useApi("stats-general");
  const { data: chartData, loading: chartLoading } = useApi("distribution");

  const processedStats = useMemo(() => {
    if (!statsData) return null;
    return processStats(statsData);
  }, [statsData]);

  return {
    stats: processedStats,
    charts: chartData,
    loading: statsLoading || chartLoading,
  };
}
```

**DashboardPage** (max 150 satır):

```javascript
// features/dashboard/pages/DashboardPage.jsx
import React from "react";
import { PageLayout } from "@/components/layout";
import { useDashboardData } from "../hooks";
import { StatsSection, ChartsSection, HeatmapSection } from "../components";

export function DashboardPage() {
  const { stats, charts, loading } = useDashboardData();

  if (loading) return <LoadingSpinner />;

  return (
    <PageLayout title="Digital Obesity Analytics Dashboard">
      <StatsSection data={stats} />
      <ChartsSection data={charts} />
      <HeatmapSection />
    </PageLayout>
  );
}
```

**Public API**:

```javascript
// features/dashboard/index.js
export { DashboardPage } from "./pages";
export { useDashboardData } from "./hooks";
// Components EXPORT EDİLMEZ (internal kullanım)
```

**Kontrol**:

- [ ] Home.jsx → DashboardPage.jsx migrate edildi
- [ ] Hook max 100 satır
- [ ] Page max 150 satır
- [ ] Components ayrı dosyalarda
- [ ] Public API tanımlandı

---

### Task 6: Hypotheses Feature Migration

**Görev**: H1-H6 pages ve components'leri hypotheses feature'a taşı

**Yapı**:

```
features/hypotheses/
├── api/
│   ├── getH1Correlation.js
│   ├── getH2Regression.js
│   ├── getH3Difference.js
│   ├── getH4Mediation.js
│   ├── getH5Threshold.js
│   ├── getH6Moderation.js
│   └── index.js
├── components/
│   ├── HypothesisList/
│   ├── H1Correlation/
│   │   ├── CorrelationMatrix.jsx    # Max 150 satır
│   │   ├── CorrelationChart.jsx     # Max 150 satır
│   │   ├── Methodology.jsx          # Max 100 satır
│   │   └── index.js
│   ├── H2Regression/
│   │   ├── RegressionResults.jsx
│   │   ├── RegressionChart.jsx
│   │   └── index.js
│   └── index.js
├── hooks/
│   ├── useH1Data.js
│   ├── useH2Data.js
│   ├── useH3Data.js
│   ├── useH4Data.js
│   ├── useH5Data.js
│   ├── useH6Data.js
│   └── index.js
├── pages/
│   ├── HypothesesListPage.jsx
│   ├── H1Page.jsx           # Max 200 satır
│   ├── H2Page.jsx
│   ├── H3Page.jsx
│   ├── H4Page.jsx
│   ├── H5Page.jsx
│   ├── H6Page.jsx
│   └── index.js
├── utils/
│   ├── correlationCalc.js   # Max 150 satır
│   ├── regressionCalc.js
│   └── index.js
└── index.js
```

**H2Page Refactored** (max 200 satır):

```javascript
// features/hypotheses/pages/H2Page.jsx
import React from "react";
import { Link } from "react-router-dom";
import { PageLayout } from "@/components/layout";
import { useH2Data } from "../hooks";
import {
  RegressionResults,
  RegressionMethodology,
  InterpretationGuide,
} from "../components/H2Regression";

export function H2Page() {
  const { data, loading, error } = useH2Data();

  return (
    <PageLayout
      title="H2: Yordayıcı Analiz"
      subtitle="Dijital obezitenin alt boyutları akademik ertelemeyi nasıl yordamaktadır?"
    >
      <HypothesisInfo
        aim="Alt boyutların yordayıcı gücünü karşılaştırma"
        method="Çoklu Regresyon Analizi"
        variables={[
          "Bağımlılık",
          "Ego Sörfü",
          "Erişilebilirlik",
          "İçerik",
          "Referans",
        ]}
      />

      <RegressionResults data={data} loading={loading} error={error} />
      <RegressionMethodology />
      <InterpretationGuide />

      <NavigationButtons prev="/hypotheses/h1" next="/hypotheses/h3" />
    </PageLayout>
  );
}
```

**useH2Data Hook** (max 50 satır):

```javascript
// features/hypotheses/hooks/useH2Data.js
import { useMemo } from "react";
import { useApi } from "@/hooks";
import { processRegressionResults } from "../utils";

export function useH2Data() {
  const { data: apiData, loading, error } = useApi("h2-regression");

  const results = useMemo(() => {
    if (!apiData?.results) return [];
    return processRegressionResults(apiData.results);
  }, [apiData]);

  return { data: results, loading, error };
}
```

**RegressionResults Component** (max 150 satır):

```javascript
// features/hypotheses/components/H2Regression/RegressionResults.jsx
import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { Card } from "@/components/ui";

export function RegressionResults({ data, loading, error }) {
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error.message} />;

  return (
    <Card title="Regresyon Analizi Sonuçları">
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="beta" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>

      <ResultsTable data={data} />
    </Card>
  );
}
```

**Kontrol**:

- [ ] 6 hypothesis page migrate edildi
- [ ] Her page max 200 satır
- [ ] Hooks ayrıldı (max 100 satır)
- [ ] Components modüler (max 150 satır)
- [ ] Utils statistical calculations ayrı dosyada

---

### Task 7: Survey Feature Migration

**Görev**: Survey data management'ı feature'a dönüştür

**Yapı**:

```
features/survey/
├── api/
│   ├── getSurveyData.js
│   ├── exportToJasp.js
│   └── index.js
├── components/
│   ├── SurveyTable/
│   ├── DataQualityBanner/
│   ├── ExportButton/
│   └── index.js
├── hooks/
│   ├── useSurveyData.js
│   └── index.js
├── pages/
│   ├── SurveyPage.jsx
│   └── index.js
├── services/
│   ├── DataCleaner/          # Task 3'ten
│   ├── CacheManager/
│   │   ├── cacheManager.js
│   │   └── index.js
│   └── index.js
└── index.js
```

**useSurveyData Hook** (max 100 satır):

```javascript
// features/survey/hooks/useSurveyData.js
import { useState, useEffect } from "react";
import { cleanData } from "../services/DataCleaner";
import { CacheManager } from "../services/CacheManager";
import { CSV_FILE } from "@/config";

export function useSurveyData() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    async function loadData() {
      // Check cache first
      const cached = CacheManager.get("survey_data");
      if (cached) {
        setData(cached.data);
        setStats(cached.stats);
        setLoading(false);
        return;
      }

      // Fetch and clean data
      const response = await fetch(CSV_FILE);
      const csvText = await response.text();
      const { cleanedData, stats } = cleanData(csvText);

      CacheManager.set("survey_data", { data: cleanedData, stats });
      setData(cleanedData);
      setStats(stats);
      setLoading(false);
    }

    loadData();
  }, []);

  return { data, stats, loading };
}
```

**CacheManager Service** (max 100 satır):

```javascript
// features/survey/services/CacheManager/cacheManager.js
const CACHE_KEY = "survey_data_cache_v3";
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const CacheManager = {
  get(key) {
    try {
      const cached = localStorage.getItem(`${CACHE_KEY}_${key}`);
      if (!cached) return null;

      const { timestamp, data } = JSON.parse(cached);
      const isExpired = Date.now() - timestamp > CACHE_DURATION;

      if (isExpired) {
        this.clear(key);
        return null;
      }

      return data;
    } catch (error) {
      console.error("Cache read error:", error);
      return null;
    }
  },

  set(key, data) {
    try {
      const cacheEntry = {
        timestamp: Date.now(),
        data,
      };
      localStorage.setItem(`${CACHE_KEY}_${key}`, JSON.stringify(cacheEntry));
    } catch (error) {
      console.error("Cache write error:", error);
    }
  },

  clear(key) {
    localStorage.removeItem(`${CACHE_KEY}_${key}`);
  },
};
```

**Kontrol**:

- [ ] Survey data logic feature içinde
- [ ] CacheManager ayrı service
- [ ] Hook max 100 satır
- [ ] Page components refactored

---

### Task 8: Research & About Features

**Görev**: Basit feature'ları oluştur

**Research Feature**:

```
features/research/
├── pages/
│   ├── ResearchPage.jsx
│   ├── ScalePage.jsx
│   ├── FindingsPage.jsx
│   └── index.js
├── components/
│   ├── MethodologySection/
│   ├── ScaleInfo/
│   └── index.js
└── index.js
```

**About Feature**:

```
features/about/
├── pages/
│   ├── AboutPage.jsx
│   └── index.js
└── index.js
```

**Kontrol**:

- [ ] Research pages migrate edildi
- [ ] About page migrate edildi
- [ ] Her page max 200 satır

---

### Task 9: App Layer Setup

**Görev**: Global app configuration'ı app/ klasörüne taşı

**Yapı**:

```
app/
├── router/
│   ├── routes.config.js
│   ├── AppRouter.jsx
│   └── index.js
├── providers/
│   ├── AppProviders.jsx
│   └── index.js
└── App.jsx
```

**routes.config.js**:

```javascript
// app/router/routes.config.js
export const ROUTES = {
  HOME: "/",
  HYPOTHESES: "/hypotheses",
  H1: "/hypotheses/h1",
  H2: "/hypotheses/h2",
  H3: "/hypotheses/h3",
  H4: "/hypotheses/h4",
  H5: "/hypotheses/h5",
  H6: "/hypotheses/h6",
  SURVEY: "/survey",
  RESEARCH: "/research",
  SCALE: "/scale",
  FINDINGS: "/findings",
  ABOUT: "/about",
  RESULTS: "/results",
};

export const routeConfig = [
  { path: ROUTES.HOME, component: "DashboardPage", feature: "dashboard" },
  {
    path: ROUTES.HYPOTHESES,
    component: "HypothesesListPage",
    feature: "hypotheses",
  },
  { path: ROUTES.H1, component: "H1Page", feature: "hypotheses" },
  // ...
];
```

**AppRouter.jsx**:

```javascript
// app/router/AppRouter.jsx
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ROUTES } from "./routes.config";

// Feature imports
import { DashboardPage } from "@/features/dashboard";
import {
  HypothesesListPage,
  H1Page,
  H2Page,
  H3Page,
  H4Page,
  H5Page,
  H6Page,
} from "@/features/hypotheses";
import { SurveyPage } from "@/features/survey";
import { ResearchPage, ScalePage, FindingsPage } from "@/features/research";
import { AboutPage } from "@/features/about";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.HOME} element={<DashboardPage />} />
        <Route path={ROUTES.HYPOTHESES} element={<HypothesesListPage />} />
        <Route path={ROUTES.H1} element={<H1Page />} />
        <Route path={ROUTES.H2} element={<H2Page />} />
        <Route path={ROUTES.H3} element={<H3Page />} />
        <Route path={ROUTES.H4} element={<H4Page />} />
        <Route path={ROUTES.H5} element={<H5Page />} />
        <Route path={ROUTES.H6} element={<H6Page />} />
        <Route path={ROUTES.SURVEY} element={<SurveyPage />} />
        <Route path={ROUTES.RESEARCH} element={<ResearchPage />} />
        <Route path={ROUTES.SCALE} element={<ScalePage />} />
        <Route path={ROUTES.FINDINGS} element={<FindingsPage />} />
        <Route path={ROUTES.ABOUT} element={<AboutPage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

**App.jsx**:

```javascript
// app/App.jsx
import React from "react";
import { AppProviders } from "./providers";
import { AppRouter } from "./router";

export default function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
```

**Kontrol**:

- [ ] Routes centralized
- [ ] App.jsx temiz ve minimal
- [ ] Providers ayrıldı

---

### Task 10: Global Hooks & Utils

**Görev**: Global hooks ve utility functions'ları organize et

**Global Hooks** (`src/hooks/`):

```
hooks/
├── useApi.js           # Generic API hook
├── useTheme.js         # Theme management
├── useLocalStorage.js  # LocalStorage wrapper
└── index.js
```

**useApi.js** (refactored - max 80 satır):

```javascript
// hooks/useApi.js
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";

export function useApi(endpoint, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function fetchData() {
      try {
        setLoading(true);
        const result = await apiClient.get(endpoint, options);
        if (mounted) setData(result);
      } catch (err) {
        if (mounted) setError(err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchData();

    return () => {
      mounted = false;
    };
  }, [endpoint]);

  return { data, loading, error };
}
```

**Global Utils** (`src/utils/`):

```
utils/
├── date.js      # formatDate, parseDate
├── number.js    # formatNumber, round
├── string.js    # capitalize, slugify
├── array.js     # groupBy, sortBy
└── index.js
```

**number.js**:

```javascript
// utils/number.js
export function formatNumber(num, decimals = 2) {
  return Number(num).toFixed(decimals);
}

export function roundTo(num, decimals = 2) {
  const factor = Math.pow(10, decimals);
  return Math.round(num * factor) / factor;
}

export function percentage(value, total) {
  return ((value / total) * 100).toFixed(1);
}
```

**Lib (3rd Party Wrappers)**:

```
lib/
├── api/
│   ├── client.js        # Fetch wrapper
│   └── index.js
├── charts/
│   ├── recharts.config.js
│   └── index.js
└── index.js
```

**api/client.js** (max 100 satır):

```javascript
// lib/api/client.js
import { ENV } from "@/config";

class ApiClient {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}/${endpoint}`;

    try {
      const response = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  get(endpoint, options) {
    return this.request(endpoint, { method: "GET", ...options });
  }

  post(endpoint, data, options) {
    return this.request(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
      ...options,
    });
  }
}

export const apiClient = new ApiClient(ENV.API_URL);
```

**Kontrol**:

- [ ] Global hooks temiz ve generic
- [ ] Utils pure functions (side-effect yok)
- [ ] Lib 3rd party wrapper'ları içeriyor
- [ ] Her dosya max 150 satır

---

### Task 11: Import Paths Update

**Görev**: Tüm import path'leri yeni yapıya göre güncelle

**vite.config.js** - Alias ekle:

```javascript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@/features": path.resolve(__dirname, "./src/features"),
      "@/components": path.resolve(__dirname, "./src/components"),
      "@/hooks": path.resolve(__dirname, "./src/hooks"),
      "@/lib": path.resolve(__dirname, "./src/lib"),
      "@/utils": path.resolve(__dirname, "./src/utils"),
      "@/config": path.resolve(__dirname, "./src/config"),
    },
  },
});
```

**Import Örnekleri**:

```javascript
// ✅ GOOD - Absolute imports with alias
import { Button } from "@/components/ui";
import { useApi } from "@/hooks";
import { DashboardPage } from "@/features/dashboard";
import { ENV, ROUTES } from "@/config";
import { formatNumber } from "@/utils";

// ❌ BAD - Relative imports
import Button from "../../../components/ui/Button";
import { useApi } from "../../hooks/useApi";
```

**Kontrol**:

- [ ] vite.config.js alias'ları eklendi
- [ ] Tüm ../../../ import'lar değiştirildi
- [ ] @ alias kullanılıyor
- [ ] Build hatasız çalışıyor

---

### Task 12: Final Validation

**Görev**: Refactoring sonrası kontroller

**Build Test**:

```bash
npm run build
```

**Kontroller**:

- [ ] ✅ Build başarılı
- [ ] ✅ Hiçbir dosya 200 satırı geçmiyor
- [ ] ✅ Her feature self-contained
- [ ] ✅ Circular dependency yok
- [ ] ✅ Console'da error yok
- [ ] ✅ Tüm sayfalar çalışıyor
- [ ] ✅ Import paths temiz

**Metrics**:

```bash
# Dosya boyutu kontrolü
find src -name "*.jsx" -o -name "*.js" | xargs wc -l | sort -n

# Feature dependency analizi
npx madge --circular src/

# Unused exports
npx ts-prune
```

---

## 📊 Başarı Kriterleri

### Architecture Quality

- [x] Feature-driven structure implemented
- [x] Clear domain boundaries
- [x] Public API pattern applied
- [x] No circular dependencies

### Code Quality

- [x] Max 200 lines per file
- [x] Single Responsibility Principle
- [x] DRY (Don't Repeat Yourself)
- [x] Clean imports (@ alias)

### Developer Experience

- [x] Easy to find files
- [x] Easy to add new features
- [x] Clear naming conventions
- [x] Minimal import depth

---

## 🚀 Execution Order

1. **Phase 1** (Foundation): Task 1, 2, 10
2. **Phase 2** (Components): Task 3, 4
3. **Phase 3** (Features): Task 5, 6, 7, 8
4. **Phase 4** (App Layer): Task 9
5. **Phase 5** (Integration): Task 11, 12

**Estimated Time**: 5-6 hours
**Priority**: HIGH
**Impact**: Maintainability ⬆️⬆️⬆️

---

## 💡 Best Practices

1. **Her task için branch oluştur**
2. **Bir task bitirmeden diğerine geçme**
3. **Her task sonrası build test yap**
4. **Console error'ları hemen düzelt**
5. **Commit message'ları açıklayıcı olsun**
6. **Code review yap (self-review bile olsa)**

---

Şimdi bu prompt'a göre task'ları oluştur ve çalışmaya başla! 🚀
