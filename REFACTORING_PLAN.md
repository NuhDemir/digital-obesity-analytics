# 🏗️ Digital Obesity Analytics - Feature-Driven Architecture Refactoring Plan

## 📋 Proje Analizi

### Mevcut Yapı

```
src/
├── components/          # Karışık: layout, charts, hypothesis, sections hepsi bir arada
├── hooks/              # Global hooks (useApi, useData, useStatistics, useTheme)
├── pages/              # 14 sayfa dosyası (Home, H1-H6, About, vb.)
├── constants/          # Sabitler
├── utils/              # dataCleaner.js (864 satır - çok büyük!)
├── lib/                # utils.js
└── styles/             # theme.js
```

### Tespit Edilen Sorunlar

1. ❌ **Components karışık**: Layout, domain-specific (hypothesis), sections hepsi components/ altında
2. ❌ **Kod dosyası çok büyük**: dataCleaner.js 864 satır (200 satır kuralını ihlal ediyor)
3. ❌ **Pages klasörü şişkin**: 14 farklı sayfa, hiç domain bazlı organizasyon yok
4. ❌ **Feature boundaries belirsiz**: Hypothesis, statistics, survey gibi domain'ler birbirine karışmış
5. ❌ **API logic dağınık**: useApi, useData hooks'ları global ama domain-specific işler yapıyor
6. ❌ **Config eksik**: Environment variables merkezi bir yerde değil
7. ❌ **Lib/utils karışık**: Hangi fonksiyon nerede olmalı belli değil

---

## 🎯 Hedef Yapı (Feature-Driven Architecture)

```
src/
├── app/                     # 🔵 APP LAYER - Global setup
│   ├── router/
│   │   ├── AppRouter.jsx
│   │   └── routes.config.js
│   ├── providers/
│   │   ├── AppProviders.jsx
│   │   └── ThemeProvider.jsx
│   └── App.jsx
│
├── components/              # 🔵 GLOBAL DUMB UI COMPONENTS
│   ├── ui/
│   │   ├── Button/
│   │   │   ├── Button.jsx (max 100 satır)
│   │   │   └── index.js
│   │   ├── Card/
│   │   ├── Input/
│   │   ├── Spinner/
│   │   └── index.js
│   └── layout/
│       ├── Navbar/
│       ├── Footer/
│       ├── Header/
│       └── index.js
│
├── features/                # 🔴 FEATURE LAYER - Domain-Driven
│   │
│   ├── dashboard/           # Dashboard Feature
│   │   ├── api/
│   │   │   ├── getDashboardStats.js
│   │   │   └── index.js
│   │   ├── components/
│   │   │   ├── StatsSection/
│   │   │   │   ├── StatsSection.jsx (max 150 satır)
│   │   │   │   └── index.js
│   │   │   ├── ChartsSection/
│   │   │   ├── HeatmapSection/
│   │   │   └── index.js
│   │   ├── hooks/
│   │   │   ├── useDashboardData.js
│   │   │   └── index.js
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx (eski Home.jsx)
│   │   │   └── index.js
│   │   └── index.js          # Public API
│   │
│   ├── hypotheses/          # Hypothesis Testing Feature
│   │   ├── api/
│   │   │   ├── getH1Correlation.js
│   │   │   ├── getH2Regression.js
│   │   │   ├── getH3Difference.js
│   │   │   ├── getH4Mediation.js
│   │   │   ├── getH5Threshold.js
│   │   │   ├── getH6Moderation.js
│   │   │   └── index.js
│   │   ├── components/
│   │   │   ├── HypothesisList/
│   │   │   │   ├── HypothesisList.jsx (max 150 satır)
│   │   │   │   └── index.js
│   │   │   ├── H1Correlation/
│   │   │   │   ├── H1Correlation.jsx (max 200 satır)
│   │   │   │   ├── CorrelationChart.jsx
│   │   │   │   └── index.js
│   │   │   ├── H2Regression/
│   │   │   ├── H3DifferenceTests/
│   │   │   ├── H4Mediation/
│   │   │   ├── H5Threshold/
│   │   │   ├── H6Moderation/
│   │   │   └── index.js
│   │   ├── hooks/
│   │   │   ├── useHypothesisData.js
│   │   │   └── index.js
│   │   ├── pages/
│   │   │   ├── HypothesesListPage.jsx
│   │   │   ├── H1Page.jsx (max 200 satır)
│   │   │   ├── H2Page.jsx
│   │   │   ├── H3Page.jsx
│   │   │   ├── H4Page.jsx
│   │   │   ├── H5Page.jsx
│   │   │   ├── H6Page.jsx
│   │   │   └── index.js
│   │   ├── utils/
│   │   │   ├── statisticalCalculations.js
│   │   │   └── index.js
│   │   └── index.js
│   │
│   ├── survey/              # Survey Data Feature
│   │   ├── api/
│   │   │   ├── getSurveyResponses.js
│   │   │   ├── exportToJasp.js
│   │   │   └── index.js
│   │   ├── components/
│   │   │   ├── SurveyTable/
│   │   │   ├── DataQualityBanner/
│   │   │   └── index.js
│   │   ├── hooks/
│   │   │   ├── useSurveyData.js
│   │   │   └── index.js
│   │   ├── pages/
│   │   │   ├── SurveyPage.jsx
│   │   │   └── index.js
│   │   ├── services/
│   │   │   ├── DataCleaner/
│   │   │   │   ├── attention-check.js (max 100 satır)
│   │   │   │   ├── reverse-coding.js (max 100 satır)
│   │   │   │   ├── score-calculation.js (max 150 satır)
│   │   │   │   ├── variable-mapping.js (max 100 satır)
│   │   │   │   ├── index.js
│   │   │   │   └── dataCleaner.js (orchestrator - max 150 satır)
│   │   │   └── index.js
│   │   ├── utils/
│   │   │   ├── cacheManager.js
│   │   │   └── index.js
│   │   └── index.js
│   │
│   ├── research/            # Research Info Feature
│   │   ├── components/
│   │   │   ├── MethodologySection/
│   │   │   ├── ScaleInfo/
│   │   │   └── index.js
│   │   ├── pages/
│   │   │   ├── ResearchPage.jsx
│   │   │   ├── ScalePage.jsx
│   │   │   ├── FindingsPage.jsx
│   │   │   └── index.js
│   │   └── index.js
│   │
│   └── about/               # About Feature
│       ├── pages/
│       │   ├── AboutPage.jsx
│       │   └── index.js
│       └── index.js
│
├── hooks/                   # 🟢 GLOBAL HOOKS
│   ├── useTheme.js
│   ├── useLocalStorage.js
│   └── index.js
│
├── lib/                     # 🟢 3RD PARTY WRAPPERS
│   ├── api/
│   │   ├── client.js        # Fetch wrapper with error handling
│   │   └── index.js
│   ├── charts/
│   │   ├── recharts.config.js
│   │   └── index.js
│   └── index.js
│
├── utils/                   # 🟢 PURE UTILITY FUNCTIONS
│   ├── date.js              # formatDate, parseDate
│   ├── number.js            # formatNumber, roundTo
│   ├── string.js            # capitalize, slugify
│   ├── array.js             # groupBy, sortBy
│   └── index.js
│
├── config/                  # 🟢 CONFIGURATION
│   ├── env.js               # Environment variables
│   ├── constants.js         # Global constants
│   ├── theme.js             # Theme configuration
│   └── index.js
│
├── types/                   # 🟢 GLOBAL TYPES (TypeScript gelirse)
│   └── index.ts
│
├── main.jsx                 # Entry point
└── index.css                # Global styles
```

---

## 📝 Refactoring Kuralları

### 1. 📏 Kod Büyüklüğü Limitleri

- ✅ **Component**: Max 200 satır
- ✅ **Hook**: Max 100 satır
- ✅ **Utility**: Max 150 satır
- ✅ **Service**: Max 200 satır
- ⚠️ **Eğer aşarsa**: Alt modüllere böl

### 2. 🏗️ Feature Structure

Her feature **self-contained** olmalı:

```javascript
// ✅ GOOD - Feature içinden export
export { H1Page } from "@/features/hypotheses";

// ❌ BAD - Feature dışındaki component'e bağımlılık
import StatsCard from "@/components/cards/StatsCard";
```

### 3. 🔒 Public API Pattern

Her feature kendi `index.js` dosyasıyla dışarıya açılmalı:

```javascript
// features/hypotheses/index.js
export { H1Page, H2Page } from "./pages";
export { useHypothesisData } from "./hooks";
// Internal components EXPORT EDİLMEZ
```

### 4. 🎨 Component Kategorileri

- **Dumb/Presentational**: `components/ui/` (global, reusable)
- **Smart/Container**: `features/*/components/` (domain-specific)
- **Layout**: `components/layout/` (global layout)

### 5. 🪝 Hook Kategorileri

- **Global**: `hooks/` (useTheme, useLocalStorage)
- **Feature-specific**: `features/*/hooks/` (useHypothesisData)

### 6. 🔧 Utility vs Service

- **Utility**: Saf fonksiyon, side-effect yok (`utils/`)
- **Service**: API call, cache, side-effect var (`features/*/services/`)

---

## 🚀 Migration Stratejisi

### Phase 1: Klasör Yapısını Oluştur (30 dk)

- [ ] `src/app/` klasörü oluştur
- [ ] `src/features/` klasörü oluştur
- [ ] `src/config/` klasörü oluştur
- [ ] Her feature için temel yapı oluştur

### Phase 2: Config & Lib Migration (20 dk)

- [ ] `constants/index.js` → `config/constants.js`
- [ ] `styles/theme.js` → `config/theme.js`
- [ ] Environment variables → `config/env.js`
- [ ] `lib/utils.js` gözden geçir ve yeniden yapılandır

### Phase 3: Utils Cleanup (30 dk)

- [ ] `dataCleaner.js` → 5 modüle böl:
  - `attention-check.js` (100 satır)
  - `reverse-coding.js` (100 satır)
  - `score-calculation.js` (150 satır)
  - `variable-mapping.js` (100 satır)
  - `dataCleaner.js` (orchestrator - 150 satır)
- [ ] Global utils oluştur (`date.js`, `number.js`, vb.)

### Phase 4: Components Reorganization (45 dk)

- [ ] `components/ui/` oluştur (Button, Card, Spinner, Input)
- [ ] `components/layout/` global layout components için
- [ ] Domain-specific components → `features/*/components/`
- [ ] Her component max 200 satır kontrolü

### Phase 5: Features Migration (2 saat)

#### 5.1 Dashboard Feature

- [ ] `features/dashboard/` oluştur
- [ ] `Home.jsx` → `DashboardPage.jsx` migrate et
- [ ] Dashboard components taşı
- [ ] `useDashboardData` hook oluştur

#### 5.2 Hypotheses Feature

- [ ] `features/hypotheses/` oluştur
- [ ] H1-H6 pages taşı (her biri max 200 satır olacak şekilde)
- [ ] Hypothesis components taşı ve refactor et
- [ ] API calls organize et
- [ ] `useHypothesisData` hook oluştur

#### 5.3 Survey Feature

- [ ] `features/survey/` oluştur
- [ ] DataCleaner service modüllere böl
- [ ] Cache manager oluştur
- [ ] `useSurveyData` hook oluştur

#### 5.4 Research Feature

- [ ] `features/research/` oluştur
- [ ] Research, Scale, Findings pages taşı

#### 5.5 About Feature

- [ ] `features/about/` oluştur
- [ ] About page taşı

### Phase 6: App Layer Setup (30 dk)

- [ ] `app/router/` oluştur
- [ ] Routes config dosyası oluştur
- [ ] AppProviders component oluştur
- [ ] Ana App.jsx düzenle

### Phase 7: Import Paths Update (45 dk)

- [ ] Tüm import path'leri güncelle
- [ ] Alias path (@/) kullan
- [ ] Circular dependency kontrolü

### Phase 8: Testing & Validation (30 dk)

- [ ] Build testi
- [ ] Tüm sayfaları kontrol et
- [ ] Console error kontrolü
- [ ] Performans kontrolü

---

## 📦 Örnek Migration: H2Page.jsx

### Before (645 satır - ÇOK BÜYÜK!)

```javascript
// src/pages/H2Page.jsx
import React, { useMemo } from "react";
import { useApi } from "../hooks/useApi";
import Navbar from "../components/layout/Navbar";
// ... 645 satır kod
```

### After (Modüler Yapı)

#### 1. Page Component (max 150 satır)

```javascript
// src/features/hypotheses/pages/H2Page.jsx
import React from "react";
import { PageLayout } from "@/components/layout";
import { useH2Regression } from "../hooks";
import {
  RegressionResults,
  RegressionMethodology,
} from "../components/H2Regression";

export default function H2Page() {
  const { data, loading, error } = useH2Regression();

  return (
    <PageLayout title="H2: Yordayıcı Analiz">
      <RegressionResults data={data} loading={loading} error={error} />
      <RegressionMethodology />
    </PageLayout>
  );
}
```

#### 2. Hook (max 50 satır)

```javascript
// src/features/hypotheses/hooks/useH2Regression.js
import { useMemo } from "react";
import { useApi } from "@/hooks";
import { processRegressionData } from "../utils";

export function useH2Regression() {
  const { data: apiData, loading, error } = useApi("h2-regression");

  const regressionResults = useMemo(() => {
    if (!apiData?.results) return [];
    return processRegressionData(apiData.results);
  }, [apiData]);

  return { data: regressionResults, loading, error };
}
```

#### 3. Components (her biri max 150 satır)

```javascript
// src/features/hypotheses/components/H2Regression/RegressionResults.jsx
export function RegressionResults({ data, loading, error }) {
  // Max 150 satır visualization logic
}

// src/features/hypotheses/components/H2Regression/RegressionMethodology.jsx
export function RegressionMethodology() {
  // Max 100 satır static content
}
```

---

## 🎯 Başarı Kriterleri

### ✅ Code Quality Metrics

- [ ] Hiçbir dosya 200 satırı geçmiyor
- [ ] Her feature self-contained
- [ ] Circular dependency yok
- [ ] Import depth max 3 seviye

### ✅ Architecture Metrics

- [ ] Feature boundaries net
- [ ] Public API pattern uygulanmış
- [ ] Global vs local separation açık
- [ ] Dumb vs Smart component ayrımı var

### ✅ Developer Experience

- [ ] Yeni feature eklemek kolay
- [ ] Component bulma süresi azaldı
- [ ] Import paths temiz ve anlaşılır
- [ ] Kod tekrarı minimum

---

## 📚 Kaynaklar

- [Feature-Sliced Design](https://feature-sliced.design/)
- [Bulletproof React](https://github.com/alan2207/bulletproof-react)
- [Domain-Driven Design](https://martinfowler.com/bliki/DomainDrivenDesign.html)

---

**Estimated Time**: 5-6 saat
**Priority**: HIGH
**Impact**: Maintainability, Scalability, Developer Experience
