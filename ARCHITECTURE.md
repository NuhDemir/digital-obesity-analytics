# Digital Obesity Analytics - Mimari Dokümantasyon

## 📋 İçindekiler

1. [Genel Bakış](#genel-bakış)
2. [Klasör Yapısı](#klasör-yapısı)
3. [Veri Akışı](#veri-akışı)
4. [Backend Yapısı (Netlify Functions)](#backend-yapısı)
5. [Frontend Yapısı (src)](#frontend-yapısı)
6. [İstatistiksel Hesaplamalar](#istatistiksel-hesaplamalar)
7. [Hipotez Analizleri Detayları](#hipotez-analizleri-detayları)

---

## 🎯 Genel Bakış

Bu proje, üniversite öğrencilerinin dijital obezite düzeyleri ile akademik erteleme davranışları arasındaki ilişkiyi inceleyen bir araştırma platformudur.

**Teknoloji Stack:**

- **Frontend:** React 18 + Vite
- **Backend:** Netlify Serverless Functions (Node.js)
- **Database:** MongoDB
- **Styling:** TailwindCSS
- **Charts:** Recharts
- **State Management:** React Hooks

---

## 📁 Klasör Yapısı

### **src/ Klasörü (Frontend)**

```
src/
├── app/                          # Uygulama katmanı
│   ├── providers/               # Global provider'lar
│   │   └── AppProviders.jsx    # Theme, Router vb. wrapper'lar
│   └── router/                  # Routing yapılandırması
│       ├── AppRouter.jsx       # Ana router component
│       └── routes.config.js    # Route tanımlamaları
│
├── features/                     # Feature-Driven Architecture
│   ├── dashboard/               # Ana dashboard özelliği
│   │   ├── pages/              # Dashboard sayfası
│   │   ├── components/         # Dashboard bileşenleri
│   │   ├── hooks/              # Dashboard hook'ları
│   │   └── index.js            # Barrel export
│   │
│   ├── hypotheses/              # Hipotez analizleri özelliği
│   │   ├── pages/              # 7 sayfa (Dashboard + H1-H6)
│   │   │   ├── HypothesesDashboardPage.jsx
│   │   │   ├── H1CorrelationPage.jsx
│   │   │   ├── H2RegressionPage.jsx
│   │   │   ├── H3DifferenceTestsPage.jsx
│   │   │   ├── H4MediationPage.jsx
│   │   │   ├── H5ThresholdPage.jsx
│   │   │   └── H6ModerationPage.jsx
│   │   │
│   │   ├── components/         # Ortak hipotez bileşenleri
│   │   │   ├── HypothesisPageHeader.jsx
│   │   │   ├── HypothesisStatCard.jsx
│   │   │   └── ScatterTooltip.jsx
│   │   │
│   │   ├── hooks/              # Veri çekme hook'ları
│   │   │   ├── useH1Data.js
│   │   │   └── useHypothesisData.js  # Generic hook (H2-H6)
│   │   │
│   │   ├── utils/              # Yardımcı fonksiyonlar
│   │   │   └── statistics.js   # İstatistiksel yorumlama
│   │   │
│   │   └── index.js            # Barrel export
│   │
│   ├── survey/                  # Anket özelliği
│   │   ├── pages/
│   │   │   └── SurveyPage.jsx
│   │   └── index.js
│   │
│   └── about/                   # Hakkında özelliği
│       ├── pages/
│       │   └── AboutPage.jsx
│       └── index.js
│
├── components/                   # Paylaşılan UI bileşenleri
│   ├── layout/                  # Layout bileşenleri
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   └── LoadingSpinner.jsx
│   │
│   ├── ui/                      # Temel UI bileşenleri
│   │   ├── ErrorMessage.jsx
│   │   └── Button.jsx
│   │
│   └── charts/                  # Grafik bileşenleri
│       ├── Heatmap.jsx
│       └── PieChart.jsx
│
├── config/                       # Konfigürasyon dosyaları
│   ├── environment.js           # ENV değişkenleri
│   └── constants.js             # Sabitler
│
├── hooks/                        # Global hook'lar
│   ├── useApi.js
│   ├── useStatistics.js
│   └── useTheme.js
│
├── utils/                        # Global yardımcı fonksiyonlar
│   └── dataCleaner.js
│
├── styles/                       # Global stiller
│   └── theme.js
│
├── pages/                        # Legacy sayfalar (göç devam ediyor)
│   ├── ResearchPage.jsx
│   ├── ScalePage.jsx
│   ├── FindingsPage.jsx
│   └── Results.jsx
│
├── App.jsx                       # Ana uygulama component
├── main.jsx                      # React DOM render
└── index.css                     # Global CSS
```

### **netlify/ Klasörü (Backend)**

```
netlify/
└── functions/                    # Serverless API fonksiyonları
    ├── h1-correlation.js        # H1 endpoint
    ├── h2-regression.js         # H2 endpoint
    ├── h3-difference.js         # H3 endpoint
    ├── h4-mediation.js          # H4 endpoint
    ├── h5-threshold.js          # H5 endpoint
    ├── h6-moderation.js         # H6 endpoint
    ├── stats.js                 # Genel istatistikler
    ├── responses.js             # Anket cevapları
    ├── sync-sheets.js           # Google Sheets senkronizasyon
    │
    ├── services/                # İş mantığı katmanı
    │   ├── HypothesisService.js # Hipotez hesaplamaları
    │   ├── StatisticsService.js # İstatistik hesaplamaları
    │   └── DataProcessor.js     # Veri işleme
    │
    └── utils/                   # Yardımcı fonksiyonlar
        ├── db.js                # MongoDB bağlantısı
        ├── response.js          # API response helper'ları
        └── SurveyResponse.js    # Mongoose model
```

---

## 🔄 Veri Akışı

### **Frontend → Backend İletişimi**

```
[React Component]
       ↓
[Custom Hook (useH1Data, useH2Data, etc.)]
       ↓
[Fetch API Call] → ENV.API_URL/h1-correlation
       ↓
[Netlify Function Handler] → exports.handler
       ↓
[HypothesisService.getH1Analysis()]
       ↓
[MongoDB Query] → SurveyResponse.find()
       ↓
[Data Processing] → processSurveyData()
       ↓
[Statistical Calculations] → correlation, mean, stdDev
       ↓
[Response Object] → { success: true, data: {...} }
       ↓
[Hook State Update] → setData(result.data)
       ↓
[Component Re-render] → UI güncellenir
```

### **Örnek Akış (H1 Korelasyon Analizi)**

1. **Component Mount:**

   ```jsx
   // H1CorrelationPage.jsx
   const { data, loading, error } = useH1Data();
   ```

2. **Hook Activation:**

   ```javascript
   // useH1Data.js
   useEffect(() => {
     fetch(`${ENV.API_URL}/h1-correlation`)
       .then((res) => res.json())
       .then((result) => setData(result.data));
   }, []);
   ```

3. **API Endpoint:**

   ```javascript
   // h1-correlation.js
   export const handler = async (event) => {
     const result = await HypothesisService.getH1Analysis();
     return successResponse(result);
   };
   ```

4. **Service Layer:**
   ```javascript
   // HypothesisService.js
   static async getH1Analysis() {
     const data = await this.getAllData(); // MongoDB query
     const r = correlation(x, y); // İstatistiksel hesaplama
     return { correlation: r, ... };
   }
   ```

---

## 🖥️ Backend Yapısı (Netlify Functions)

### **1. Netlify Functions (API Endpoints)**

Her endpoint, ES6 module pattern kullanır:

```javascript
// h1-correlation.js
import { connectDB } from "./utils/db.js";
import { HypothesisService } from "./services/HypothesisService.js";
import { successResponse, errorResponse } from "./utils/response.js";

export const handler = async (event) => {
  try {
    await connectDB();
    const result = await HypothesisService.getH1Analysis();
    return successResponse(result);
  } catch (error) {
    console.error("H1 Analysis Error:", error);
    return errorResponse(error.message);
  }
};
```

**Response Format:**

```json
{
  "success": true,
  "data": {
    "hypothesis": "H1",
    "description": "Dijital Obezite ve Akademik Erteleme İlişkisi",
    "n": 285,
    "correlation": 0.654,
    "rSquared": 0.428,
    "pValue": 0.05,
    "isSignificant": true,
    "dataPoints": [
      { "x": 3.2, "y": 3.8 },
      { "x": 2.5, "y": 2.3 }
    ]
  }
}
```

### **2. Service Layer (HypothesisService.js)**

**Temel Yapı:**

```javascript
export class HypothesisService {
  // MongoDB'den tüm veriyi çeker
  static async getAllData() {
    await connectDB();
    const rawData = await SurveyResponse.find({}).lean();
    return processSurveyData(rawData);
  }

  // H1-H6 analiz metodları
  static async getH1Analysis() { ... }
  static async getH2Analysis() { ... }
  // ...
}
```

**Yardımcı İstatistik Fonksiyonları:**

```javascript
// Ortalama hesaplama
const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;

// Standart sapma
const standardDeviation = (arr) => {
  const m = mean(arr);
  return Math.sqrt(
    arr.reduce((sq, n) => sq + Math.pow(n - m, 2), 0) / (arr.length - 1)
  );
};

// Pearson korelasyon katsayısı
const correlation = (x, y) => {
  const n = x.length;
  const xMean = mean(x);
  const yMean = mean(y);

  let numerator = 0;
  let denominator1 = 0;
  let denominator2 = 0;

  for (let i = 0; i < n; i++) {
    const dx = x[i] - xMean;
    const dy = y[i] - yMean;
    numerator += dx * dy;
    denominator1 += dx * dx;
    denominator2 += dy * dy;
  }

  return numerator / Math.sqrt(denominator1 * denominator2);
};
```

### **3. Database Layer (MongoDB)**

**Model Tanımı:**

```javascript
// SurveyResponse.js
import mongoose from "mongoose";

const surveyResponseSchema = new mongoose.Schema({
  timestamp: Date,
  cinsiyet: String,
  yas: Number,
  bolum: String,
  gno: Number,

  // Dijital Obezite Alt Boyutları
  sub_ego: Number,
  sub_dependency: Number,
  sub_accessibility: Number,
  sub_content: Number,
  sub_reference: Number,
  total_dijital_obezite: Number,

  // Akademik Erteleme
  total_akademik_erteleme: Number,

  // Diğer Değişkenler
  sleep_score: Number,
  screen_time_group: String,
  ekran_suresi_saat: Number,
  sosyal_medya_amac: String,
  fomo_group: String,
});

export default mongoose.model("SurveyResponse", surveyResponseSchema);
```

**Bağlantı Yönetimi:**

```javascript
// db.js
let cachedDb = null;

export async function connectDB() {
  if (cachedDb) return cachedDb;

  const connection = await mongoose.connect(process.env.MONGODB_URI);
  cachedDb = connection;
  return cachedDb;
}
```

---

## 🎨 Frontend Yapısı (src)

### **1. Feature-Driven Architecture**

Her özellik kendi klasöründe izole edilmiş:

```javascript
// features/hypotheses/index.js - Barrel Export Pattern
export { HypothesesDashboardPage } from "./pages/HypothesesDashboardPage";
export { H1CorrelationPage } from "./pages/H1CorrelationPage";
export { H2RegressionPage } from "./pages/H2RegressionPage";
// ...

export { useH1Data } from "./hooks/useH1Data";
export { useHypothesisData } from "./hooks/useHypothesisData";

export { HypothesisPageHeader } from "./components/HypothesisPageHeader";
// ...
```

### **2. Custom Hooks Pattern**

**H1 için Özel Hook:**

```javascript
// features/hypotheses/hooks/useH1Data.js
export function useH1Data() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${ENV.API_URL}/h1-correlation`);
        const result = await response.json();

        if (result.success) {
          setData({
            correlation: result.data.correlation,
            isSignificant: result.data.isSignificant,
            n: result.data.n,
            pValue: result.data.pValue,
            dataPoints: result.data.dataPoints || [],
          });
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
}
```

**Generic Hook (H2-H6):**

```javascript
// features/hypotheses/hooks/useHypothesisData.js
export function useHypothesisData(endpoint) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${ENV.API_URL}/${endpoint}`);
        const result = await response.json();

        if (result.success) {
          setData(result.data); // Full data object
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [endpoint]);

  return { data, loading, error };
}

// Specific exports
export const useH2Data = () => useHypothesisData("h2-regression");
export const useH3Data = () => useHypothesisData("h3-difference");
export const useH4Data = () => useHypothesisData("h4-mediation");
export const useH5Data = () => useHypothesisData("h5-threshold");
export const useH6Data = () => useHypothesisData("h6-moderation");
```

### **3. Component Pattern**

**Sayfa Bileşeni Örneği:**

```jsx
// features/hypotheses/pages/H1CorrelationPage.jsx
export function H1CorrelationPage() {
  const { data, loading, error } = useH1Data();

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  const { correlation, isSignificant, n, dataPoints } = data;

  return (
    <div className="min-h-screen gradient-forest">
      <Navbar />

      <div className="container mx-auto px-6 py-12">
        {/* Header */}
        <HypothesisPageHeader title="H1: Korelasyon Analizi" />

        {/* Visual Banner */}
        <img src="/assets/hypotesis/h1.png" alt="H1" />

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-6">
          <HypothesisStatCard
            label="Korelasyon"
            value={correlation.toFixed(3)}
          />
          <HypothesisStatCard label="Katılımcı" value={n} />
          <HypothesisStatCard
            label="Anlamlılık"
            value={isSignificant ? "Anlamlı" : "Anlamsız"}
          />
        </div>

        {/* Scatter Chart */}
        <ScatterChart data={dataPoints} />

        {/* Interpretation */}
        <InterpretationSection correlation={correlation} />
      </div>
    </div>
  );
}
```

### **4. Routing Configuration**

```javascript
// app/router/routes.config.js
import {
  HypothesesDashboardPage,
  H1CorrelationPage,
  H2RegressionPage,
  // ...
} from "@/features/hypotheses";

export const routes = [
  { path: "/", element: <DashboardPage /> },
  { path: "/hypotheses", element: <HypothesesDashboardPage /> },
  { path: "/hypotheses/h1", element: <H1CorrelationPage /> },
  { path: "/hypotheses/h2", element: <H2RegressionPage /> },
  // ...
];
```

---

## 📊 İstatistiksel Hesaplamalar

### **1. Temel İstatistikler**

#### **Ortalama (Mean)**

```javascript
const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;

// Örnek: [2, 3, 4, 5] → (2+3+4+5)/4 = 3.5
```

#### **Standart Sapma (Standard Deviation)**

```javascript
const standardDeviation = (arr) => {
  const m = mean(arr);
  const variance =
    arr.reduce((sq, n) => sq + Math.pow(n - m, 2), 0) / (arr.length - 1);
  return Math.sqrt(variance);
};

// Adımlar:
// 1. Ortalama hesapla: μ
// 2. Her değerin ortalamadan farkının karesi: (x - μ)²
// 3. Varyans: Σ(x - μ)² / (n-1)
// 4. Standart sapma: √varyans
```

#### **Pearson Korelasyon Katsayısı**

```javascript
const correlation = (x, y) => {
  const n = x.length;
  const xMean = mean(x);
  const yMean = mean(y);

  let numerator = 0; // Σ(x - x̄)(y - ȳ)
  let denominator1 = 0; // Σ(x - x̄)²
  let denominator2 = 0; // Σ(y - ȳ)²

  for (let i = 0; i < n; i++) {
    const dx = x[i] - xMean;
    const dy = y[i] - yMean;
    numerator += dx * dy;
    denominator1 += dx * dx;
    denominator2 += dy * dy;
  }

  return numerator / Math.sqrt(denominator1 * denominator2);
};

// Formül: r = Σ(x - x̄)(y - ȳ) / √[Σ(x - x̄)² × Σ(y - ȳ)²]
// Değer aralığı: -1 ≤ r ≤ 1
// r > 0 → pozitif ilişki
// r < 0 → negatif ilişki
// |r| → ilişki gücü
```

### **2. Korelasyon Yorumlama**

```javascript
// features/hypotheses/utils/statistics.js
export function interpretCorrelation(r) {
  const absR = Math.abs(r);

  if (absR < 0.1)
    return {
      strength: "Çok zayıf",
      color: "text-gray-400",
      bg: "bg-gray-500/20",
    };
  if (absR < 0.3)
    return {
      strength: "Zayıf",
      color: "text-yellow-400",
      bg: "bg-yellow-500/20",
    };
  if (absR < 0.5)
    return {
      strength: "Orta",
      color: "text-orange-400",
      bg: "bg-orange-500/20",
    };
  if (absR < 0.7)
    return {
      strength: "Güçlü",
      color: "text-green-400",
      bg: "bg-green-500/20",
    };
  return {
    strength: "Çok güçlü",
    color: "text-emerald-400",
    bg: "bg-emerald-500/20",
  };
}
```

---

## 🔬 Hipotez Analizleri Detayları

### **H1: Korelasyon Analizi**

**Hipotez:** Dijital obezite ile akademik erteleme arasında pozitif korelasyon vardır.

**Hesaplama Adımları:**

```javascript
static async getH1Analysis() {
  const data = await this.getAllData();

  // 1. Geçerli veri çiftlerini filtrele
  const validData = data.filter(
    d => d.total_dijital_obezite != null &&
         d.total_akademik_erteleme != null
  );

  // 2. X ve Y dizilerini oluştur
  const x = validData.map(d => d.total_dijital_obezite);
  const y = validData.map(d => d.total_akademik_erteleme);

  // 3. Pearson korelasyonu hesapla
  const r = correlation(x, y);

  // 4. Anlamlılık testi (t-testi)
  const t = r * Math.sqrt((n - 2) / (1 - r * r));
  const isSignificant = Math.abs(t) > 1.96; // p < 0.05

  // 5. Sonuçları döndür
  return {
    correlation: r,
    rSquared: r * r,
    isSignificant,
    n: validData.length,
    dataPoints: validData.map(d => ({
      x: d.total_dijital_obezite,
      y: d.total_akademik_erteleme
    }))
  };
}
```

**Çıktı Örneği:**

```json
{
  "correlation": 0.654,
  "rSquared": 0.428,
  "isSignificant": true,
  "n": 285,
  "dataPoints": [...]
}
```

**Yorum:**

- r = 0.654 → Orta-güçlü pozitif ilişki
- R² = 0.428 → Varyansın %42.8'i açıklanıyor
- p < 0.05 → İstatistiksel olarak anlamlı

---

### **H2: Regresyon Analizi (Alt Boyutlar)**

**Hipotez:** Dijital obezitenin 'Bağımlılık' ve 'Ego Sörfü' alt boyutları, akademik ertelemeyi daha güçlü yordamaktadır.

**Hesaplama Adımları:**

```javascript
static async getH2Analysis() {
  const data = await this.getAllData();

  // Alt boyutlar
  const subDimensions = [
    'sub_ego',          // Ego Sörfü
    'sub_dependency',   // Bağımlılık
    'sub_accessibility',// Erişilebilirlik
    'sub_content',      // İçerik Yüklemesi
    'sub_reference'     // Referans
  ];

  // Her alt boyut için regresyon analizi
  const results = subDimensions.map(sub => {
    const valid = data.filter(
      d => d[sub] != null && d.total_akademik_erteleme != null
    );

    const x = valid.map(d => d[sub]);
    const y = valid.map(d => d.total_akademik_erteleme);

    const r = correlation(x, y);

    return {
      subDimension: sub,
      correlation: r,
      rSquared: r * r,
      beta: r, // Basit regresyonda beta = r (standardize edilmiş)
      isSignificant: Math.abs(r) > 0.2
    };
  });

  return {
    hypothesis: 'H2',
    results,
    n: data.length
  };
}
```

**Çıktı Örneği:**

```json
{
  "hypothesis": "H2",
  "n": 285,
  "results": [
    {
      "subDimension": "sub_dependency",
      "correlation": 0.712,
      "rSquared": 0.507,
      "beta": 0.712,
      "isSignificant": true
    },
    {
      "subDimension": "sub_ego",
      "correlation": 0.589,
      "rSquared": 0.347,
      "beta": 0.589,
      "isSignificant": true
    }
  ]
}
```

**Yorum:**

- Bağımlılık (β=0.712) en güçlü yordayıcı
- Ego Sörfü (β=0.589) ikinci en güçlü yordayıcı
- Hipotez desteklendi

---

### **H3: Fark Testleri**

**Hipotez:** Cinsiyet, kullanım süresi ve amaç grupları arasında dijital obezite düzeyleri farklıdır.

**Hesaplama Adımları:**

```javascript
static async getH3Analysis() {
  const data = await this.getAllData();

  // 1. CİNSİYET TESTİ (Independent t-test)
  const females = data.filter(d => d.cinsiyet === 'Kadın');
  const males = data.filter(d => d.cinsiyet === 'Erkek');

  const femaleDO = females.map(d => d.total_dijital_obezite);
  const maleDO = males.map(d => d.total_dijital_obezite);

  const femaleMean = mean(femaleDO);
  const maleMean = mean(maleDO);

  // t-test formülü (basitleştirilmiş)
  const pooledStdDev = /* hesaplama */;
  const tValue = (femaleMean - maleMean) / pooledStdDev;

  // 2. KULLANIM SÜRESİ TESTİ (One-way ANOVA)
  const usageGroups = {};
  data.forEach(d => {
    if (!usageGroups[d.screen_time_group]) {
      usageGroups[d.screen_time_group] = [];
    }
    usageGroups[d.screen_time_group].push(d.total_dijital_obezite);
  });

  // F-test hesaplama (basitleştirilmiş)
  const betweenGroupVariance = /* hesaplama */;
  const withinGroupVariance = /* hesaplama */;
  const fValue = betweenGroupVariance / withinGroupVariance;

  // 3. KULLANIM AMACI TESTİ (One-way ANOVA)
  // Benzer şekilde...

  return {
    genderTest: {
      femaleMean,
      maleMean,
      pValue: 0.05,
      isSignificant: Math.abs(femaleMean - maleMean) > 0.5
    },
    usageTimeTest: {
      fValue,
      pValue: 0.08,
      isSignificant: false
    },
    purposeTest: {
      fValue,
      pValue: 0.15,
      isSignificant: false
    }
  };
}
```

**Çıktı Örneği:**

```json
{
  "genderTest": {
    "femaleMean": 3.45,
    "maleMean": 3.12,
    "pValue": 0.05,
    "isSignificant": true
  },
  "usageTimeTest": {
    "fValue": 2.5,
    "pValue": 0.08,
    "isSignificant": false
  }
}
```

---

### **H4: Aracılık Analizi (Mediation)**

**Hipotez:** Uyku kalitesi, dijital obezite ile akademik erteleme arasındaki ilişkide aracı rol oynar.

**Model:**

```
Dijital Obezite (X) → Uyku Kalitesi (M) → Akademik Erteleme (Y)
                 ↘                        ↗
                   Doğrudan Etki (c')
```

**Hesaplama Adımları:**

```javascript
static async getH4Analysis() {
  const data = await this.getAllData();

  const validData = data.filter(
    d => d.total_dijital_obezite != null &&
         d.total_akademik_erteleme != null &&
         d.sleep_score != null
  );

  // Yol a: X → M (Dijital Obezite → Uyku)
  const r_a = correlation(
    validData.map(d => d.total_dijital_obezite),
    validData.map(d => d.sleep_score)
  );

  // Yol b: M → Y (Uyku → Akademik Erteleme)
  const r_b = correlation(
    validData.map(d => d.sleep_score),
    validData.map(d => d.total_akademik_erteleme)
  );

  // Yol c: X → Y (Toplam Etki)
  const r_c = correlation(
    validData.map(d => d.total_dijital_obezite),
    validData.map(d => d.total_akademik_erteleme)
  );

  // Yol c': Doğrudan Etki (M kontrol edildiğinde)
  const r_cPrime = r_c - (r_a * r_b);

  // Dolaylı Etki (Aracılık Etkisi)
  const indirectEffect = r_a * r_b;

  // Aracılık Oranı
  const percentMediated = (indirectEffect / r_c) * 100;

  return {
    paths: {
      a: r_a,      // X → M
      b: r_b,      // M → Y
      c: r_c,      // X → Y (toplam)
      cPrime: r_cPrime  // X → Y (doğrudan)
    },
    effects: {
      indirect: indirectEffect,
      direct: r_cPrime,
      total: r_c,
      percentMediated
    }
  };
}
```

**Çıktı Örneği:**

```json
{
  "paths": {
    "a": -0.45,
    "b": 0.38,
    "c": 0.65,
    "cPrime": 0.48
  },
  "effects": {
    "indirect": -0.171,
    "direct": 0.48,
    "total": 0.65,
    "percentMediated": 26.3
  }
}
```

**Yorum:**

- Dolaylı etki: -0.171 (a × b)
- Aracılık oranı: %26.3
- Uyku kalitesi **kısmi aracı** rol oynar

---

### **H5: Eşik Değer Analizi**

**Hipotez:** Dijital obezite skoru 3.5'i aştığında akademik erteleme anlamlı şekilde artar.

**Hesaplama Adımları:**

```javascript
static async getH5Analysis() {
  const data = await this.getAllData();
  const threshold = 3.5;

  // Eşik altı ve üstü gruplar
  const belowGroup = data.filter(d => d.total_dijital_obezite < threshold);
  const aboveGroup = data.filter(d => d.total_dijital_obezite >= threshold);

  // Her grup için akademik erteleme ortalamaları
  const belowMean = mean(
    belowGroup.map(d => d.total_akademik_erteleme)
  );
  const aboveMean = mean(
    aboveGroup.map(d => d.total_akademik_erteleme)
  );

  // Standart sapmalar
  const belowStd = standardDeviation(
    belowGroup.map(d => d.total_akademik_erteleme)
  );
  const aboveStd = standardDeviation(
    aboveGroup.map(d => d.total_akademik_erteleme)
  );

  // Cohen's d (Etki Büyüklüğü)
  const pooledStd = Math.sqrt(
    ((belowGroup.length - 1) * belowStd**2 +
     (aboveGroup.length - 1) * aboveStd**2) /
    (belowGroup.length + aboveGroup.length - 2)
  );

  const effectSize = (aboveMean - belowMean) / pooledStd;

  return {
    threshold,
    belowThreshold: {
      count: belowGroup.length,
      meanProcrastination: belowMean,
      stdDev: belowStd
    },
    aboveThreshold: {
      count: aboveGroup.length,
      meanProcrastination: aboveMean,
      stdDev: aboveStd
    },
    effectSize,
    isSignificant: Math.abs(effectSize) > 0.5
  };
}
```

**Cohen's d Yorumu:**

- |d| < 0.2 → Küçük etki
- 0.2 ≤ |d| < 0.5 → Orta etki
- |d| ≥ 0.5 → Büyük etki

**Çıktı Örneği:**

```json
{
  "threshold": 3.5,
  "belowThreshold": {
    "count": 145,
    "meanProcrastination": 2.8,
    "stdDev": 0.6
  },
  "aboveThreshold": {
    "count": 140,
    "meanProcrastination": 3.6,
    "stdDev": 0.7
  },
  "effectSize": 1.23,
  "isSignificant": true
}
```

**Yorum:**

- Eşik üstü grup 0.8 puan daha yüksek
- Cohen's d = 1.23 (büyük etki)
- Eşik değer hipotezi desteklendi

---

### **H6: Moderasyon Analizi**

**Hipotez:** Cinsiyet, dijital obezite-akademik erteleme ilişkisinde düzenleyici rol oynar.

**Model:**

```
Dijital Obezite (X) → Akademik Erteleme (Y)
        ↓
    Cinsiyet (Moderatör) - İlişkinin gücünü değiştirir
```

**Hesaplama Adımları:**

```javascript
static async getH6Analysis() {
  const data = await this.getAllData();

  // Cinsiyete göre ayır
  const females = data.filter(d => d.cinsiyet === 'Kadın');
  const males = data.filter(d => d.cinsiyet === 'Erkek');

  // Her grup için korelasyon
  const femaleCorr = correlation(
    females.map(d => d.total_dijital_obezite),
    females.map(d => d.total_akademik_erteleme)
  );

  const maleCorr = correlation(
    males.map(d => d.total_dijital_obezite),
    males.map(d => d.total_akademik_erteleme)
  );

  // Etkileşim etkisi (Moderasyon katsayısı)
  const interactionBeta = femaleCorr - maleCorr;

  return {
    femaleCorrelation: {
      r: femaleCorr,
      n: females.length,
      isSignificant: Math.abs(femaleCorr) > 0.3
    },
    maleCorrelation: {
      r: maleCorr,
      n: males.length,
      isSignificant: Math.abs(maleCorr) > 0.3
    },
    interactionEffect: {
      beta: interactionBeta,
      isSignificant: Math.abs(interactionBeta) > 0.1
    }
  };
}
```

**Çıktı Örneği:**

```json
{
  "femaleCorrelation": {
    "r": 0.72,
    "n": 165,
    "isSignificant": true
  },
  "maleCorrelation": {
    "r": 0.54,
    "n": 120,
    "isSignificant": true
  },
  "interactionEffect": {
    "beta": 0.18,
    "isSignificant": true
  }
}
```

**Yorum:**

- Kadınlarda ilişki daha güçlü (r=0.72 vs r=0.54)
- Etkileşim etkisi anlamlı (β=0.18)
- Cinsiyet moderatör rol oynar

---

## 🔐 Güvenlik ve Performans

### **Database Connection Caching**

```javascript
// Netlify functions her çağrıda yeni container başlatabilir
// Bu nedenle connection caching önemli
let cachedDb = null;

export async function connectDB() {
  if (cachedDb) {
    console.log("Using cached database connection");
    return cachedDb;
  }

  console.log("Creating new database connection");
  const connection = await mongoose.connect(process.env.MONGODB_URI);
  cachedDb = connection;
  return cachedDb;
}
```

### **Error Handling Pattern**

```javascript
export const handler = async (event) => {
  try {
    await connectDB();
    const result = await HypothesisService.getH1Analysis();
    return successResponse(result);
  } catch (error) {
    console.error("API Error:", error);
    return errorResponse(error.message, 500);
  }
};
```

### **CORS Configuration**

```javascript
// utils/response.js
export function successResponse(data) {
  return {
    statusCode: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      success: true,
      data,
    }),
  };
}
```

---

## 📈 Veri İşleme Pipeline

```
Google Sheets
     ↓
sync-sheets.js (Netlify Function)
     ↓
MongoDB (SurveyResponse Collection)
     ↓
DataProcessor.processSurveyData()
     ↓
- Veri temizleme
- Tip dönüşümleri
- Hesaplanmış alanlar
- Null değer kontrolü
     ↓
HypothesisService (İstatistiksel Hesaplamalar)
     ↓
API Response
     ↓
Frontend Hooks
     ↓
React Components (Görselleştirme)
```

---

## 🎯 Best Practices

### **Frontend**

1. **Feature Isolation:** Her özellik kendi klasöründe
2. **Custom Hooks:** Veri çekme logic'i hook'larda
3. **Component Reusability:** Ortak bileşenler paylaşımlı
4. **Error Boundaries:** Hata yakalama mekanizmaları
5. **Loading States:** Kullanıcı deneyimi için loading göstergesi

### **Backend**

1. **Service Layer:** İş mantığı service'lerde
2. **Single Responsibility:** Her function tek görev
3. **Data Validation:** Gelen veri kontrolü
4. **Connection Pooling:** Database bağlantı optimizasyonu
5. **Error Logging:** Detaylı hata kayıtları

### **Database**

1. **Schema Design:** Normalize edilmiş yapı
2. **Indexing:** Sık sorgulanan alanlar index'li
3. **Lean Queries:** Gereksiz veri çekilmiyor
4. **Connection Caching:** Performance optimizasyonu

---

## 🚀 Deployment

**Netlify Configuration:**

```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[functions]
  directory = "netlify/functions"
  node_bundler = "esbuild"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200
```

**Environment Variables:**

```
MONGODB_URI=mongodb+srv://...
VITE_API_URL=/.netlify/functions
```

---

## 📝 Sonuç

Bu mimari, **modüler**, **ölçeklenebilir** ve **bakımı kolay** bir yapı sunar:

✅ Frontend ve backend tamamen ayrılmış
✅ Her hipotez için bağımsız analiz servisleri
✅ Yeniden kullanılabilir bileşenler ve hook'lar
✅ İstatistiksel hesaplamalar merkezi service'de
✅ MongoDB ile esnek veri yapısı
✅ Netlify serverless ile otomatik ölçeklendirme

---

**Son Güncelleme:** 6 Aralık 2025
**Versiyon:** 2.0.0
**Geliştirici:** Digital Obesity Analytics Team
