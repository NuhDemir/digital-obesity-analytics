# Digital Obesity Analytics - Proje Dokümantasyonu

## 📋 Proje Özeti

**Proje Adı:** Digital Obesity Analytics  
**Versiyon:** 0.1.0  
**Lisans:** MIT  
**Repository:** [github.com/NuhDemir/digital-obesity-analytics](https://github.com/NuhDemir/digital-obesity-analytics)

### Araştırma Konusu

"Dijital Obezite ve Akademik Erteleme Davranışı Arasındaki İlişki" başlıklı akademik araştırma için geliştirilmiş veri analizi ve görselleştirme dashboard'u.

### Araştırma Hipotezleri

- **H1:** Dijital obezite ile akademik erteleme arasında pozitif korelasyon
- **H2:** Dijital obezite akademik ertelemeyi yordamaktadır (Regresyon)
- **H3:** Cinsiyete göre dijital obezite/erteleme farklılıkları (T-Test)
- **H4:** Ekran süresinin aracılık etkisi (Mediation)
- **H5:** Kritik ekran süresi eşik değeri (Threshold)
- **H6:** FoMO'nun moderatör etkisi (Moderation)

---

## 🏗️ Proje Mimarisi

### Teknoloji Stack'i

| Katman         | Teknoloji          | Versiyon     |
| -------------- | ------------------ | ------------ |
| **Frontend**   | React              | 18.2.0       |
| **Build Tool** | Vite               | 5.2.0        |
| **Styling**    | Tailwind CSS       | 3.4.0        |
| **Charts**     | Recharts, Chart.js | 3.5.1, 4.4.0 |
| **Icons**      | Lucide React       | 0.555.0      |
| **Backend**    | Netlify Functions  | Serverless   |
| **Database**   | MongoDB Atlas      | Cloud        |
| **ORM**        | Mongoose           | 9.0.0        |
| **Deployment** | Netlify            | CI/CD        |

### Mimari Diyagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │   App.jsx   │──│   Hooks     │──│      Components         │ │
│  │  (Router)   │  │ useData     │  │ ├── layout/             │ │
│  │             │  │ useTheme    │  │ ├── sections/           │ │
│  │             │  │ useStats    │  │ ├── hypothesis/         │ │
│  └─────────────┘  └─────────────┘  │ ├── charts/             │ │
│                                     │ ├── cards/              │ │
│                                     │ └── ui/                 │ │
│                                     └─────────────────────────┘ │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP API (/api/*)
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    NETLIFY FUNCTIONS                             │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐   │
│  │ responses  │ │   stats    │ │gender-stats│ │correlation │   │
│  └────────────┘ └────────────┘ └────────────┘ └────────────┘   │
│  ┌────────────┐ ┌────────────┐                                  │
│  │distribution│ │   health   │  ←── utils/ (db.js, response.js)│
│  └────────────┘ └────────────┘                                  │
└────────────────────────────┬────────────────────────────────────┘
                             │ MongoDB Driver
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                     MONGODB ATLAS                                │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Collection: survey_responses                            │   │
│  │  ├── Demografik: cinsiyet, yas, sinif, gno               │   │
│  │  ├── Dijital Obezite: do_1 - do_33 (33 madde)           │   │
│  │  ├── Akademik Erteleme: ae_1 - ae_19 (19 madde)         │   │
│  │  ├── Uyku: yatis, dalma, kalkis, sure, kalite           │   │
│  │  └── Hesaplanmış: total_dijital_obezite, total_akademik │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 Dosya Yapısı

```
digital-obesity-analytics/
│
├── 📄 package.json              # Proje bağımlılıkları ve scriptler
├── 📄 netlify.toml              # Netlify deployment konfigürasyonu
├── 📄 vite.config.js            # Vite build konfigürasyonu
├── 📄 tailwind.config.js        # Tailwind CSS konfigürasyonu
├── 📄 postcss.config.js         # PostCSS konfigürasyonu
├── 📄 index.html                # HTML entry point
├── 📄 .env                      # Environment variables (gitignore)
├── 📄 .env.example              # Environment template
│
├── 📁 public/                   # Statik dosyalar
│   ├── 📄 survey_data_jasp.csv          # JASP uyumlu temizlenmiş veri
│   └── 📄 Dijital Alışkanlıklar...csv   # Ham Google Forms verisi
│
├── 📁 src/                      # Frontend kaynak kodları
│   ├── 📄 main.jsx              # React entry point
│   ├── 📄 App.jsx               # Ana uygulama bileşeni
│   ├── 📄 index.css             # Global stiller
│   ├── 📄 styles.css            # Ek stiller
│   │
│   ├── 📁 components/           # React bileşenleri
│   │   ├── 📄 index.js          # Barrel export
│   │   │
│   │   ├── 📁 layout/           # Sayfa düzeni bileşenleri
│   │   │   ├── 📄 Header.jsx
│   │   │   ├── 📄 Footer.jsx
│   │   │   ├── 📄 LoadingSpinner.jsx
│   │   │   └── 📄 index.js
│   │   │
│   │   ├── 📁 sections/         # Sayfa bölümleri
│   │   │   ├── 📄 StatsSection.jsx
│   │   │   ├── 📄 ChartsSection.jsx
│   │   │   ├── 📄 HeatmapSection.jsx
│   │   │   ├── 📄 SummaryTable.jsx
│   │   │   ├── 📄 DataQualityBanner.jsx
│   │   │   └── 📄 index.js
│   │   │
│   │   ├── 📁 hypothesis/       # Hipotez test bileşenleri
│   │   │   ├── 📄 H1Correlation.jsx
│   │   │   ├── 📄 H2Regression.jsx
│   │   │   ├── 📄 H3DifferenceTests.jsx
│   │   │   ├── 📄 H4Mediation.jsx
│   │   │   ├── 📄 H5Threshold.jsx
│   │   │   ├── 📄 H6Moderation.jsx
│   │   │   ├── 📄 HypothesisPage.jsx
│   │   │   ├── 📄 HypothesisDashboard.jsx
│   │   │   ├── 📄 HypothesisPlaceholder.jsx
│   │   │   └── 📄 index.js
│   │   │
│   │   ├── 📁 charts/           # Grafik bileşenleri
│   │   │   ├── 📄 Heatmap.jsx
│   │   │   ├── 📄 PieChart.jsx
│   │   │   └── 📄 index.js
│   │   │
│   │   ├── 📁 cards/            # Kart bileşenleri
│   │   │   ├── 📄 StatCard.jsx
│   │   │   └── 📄 index.js
│   │   │
│   │   └── 📁 ui/               # Temel UI bileşenleri
│   │       ├── 📄 button.jsx
│   │       ├── 📄 card.jsx
│   │       └── 📄 badge.jsx
│   │
│   ├── 📁 hooks/                # Custom React hooks
│   │   ├── 📄 useData.js        # Veri çekme hook'u
│   │   ├── 📄 useTheme.js       # Dark/Light mode
│   │   ├── 📄 useStatistics.js  # İstatistik hesaplama
│   │   └── 📄 index.js
│   │
│   ├── 📁 utils/                # Yardımcı fonksiyonlar
│   │   └── 📄 dataCleaner.js    # CSV temizleme ve dönüştürme
│   │
│   ├── 📁 constants/            # Sabit değerler
│   │   └── 📄 index.js
│   │
│   └── 📁 lib/                  # Kütüphane yardımcıları
│       └── 📄 utils.js          # cn() fonksiyonu (Tailwind merge)
│
├── 📁 netlify/                  # Netlify serverless functions
│   └── 📁 functions/
│       ├── 📄 responses.js      # Tüm yanıtları getir
│       ├── 📄 stats.js          # Genel istatistikler
│       ├── 📄 gender-stats.js   # Cinsiyete göre istatistikler
│       ├── 📄 correlation.js    # Korelasyon hesaplama
│       ├── 📄 distribution.js   # Dağılım verileri
│       ├── 📄 health.js         # API sağlık kontrolü
│       │
│       └── 📁 utils/            # Function yardımcıları
│           ├── 📄 db.js         # MongoDB bağlantı yönetimi
│           ├── 📄 response.js   # HTTP response helpers
│           └── 📄 SurveyResponse.js  # Mongoose model
│
├── 📁 server/                   # Local development server
│   ├── 📄 index.js              # Express server entry
│   │
│   ├── 📁 config/               # Server konfigürasyonu
│   │   └── 📄 db.js
│   │
│   ├── 📁 models/               # Mongoose modelleri
│   │   └── 📄 SurveyResponse.js
│   │
│   ├── 📁 routes/               # API route'ları
│   │   └── 📄 responses.js
│   │
│   └── 📁 scripts/              # Veri işleme scriptleri
│       ├── 📄 convertCSV.js     # CSV → JASP format dönüştürücü
│       └── 📄 importCSV.js      # CSV → MongoDB import
│
└── 📁 docs/                     # Dokümantasyon
    └── 📄 project-summary.md    # Bu dosya
```

---

## 🎯 Bileşen Detayları

### Frontend Bileşenleri

#### `src/App.jsx`

Ana uygulama bileşeni. Sayfa yönlendirmesi ve state yönetimi.

```javascript
// Özellikler:
- currentPage state (dashboard | hypothesis)
- currentHypothesis state (h1-h6)
- Theme toggle (dark/light mode)
- Data fetching via useData hook
```

#### `src/components/layout/Header.jsx`

Navigasyon ve üst menü bileşeni.

```javascript
// Özellikler:
- Ana navigasyon (Dashboard / Hipotez Testleri)
- Hipotez alt navigasyonu (H1-H6 sekmeleri)
- Dark/Light mode toggle
- Responsive tasarım (mobil/desktop)
- Sticky header
```

#### `src/components/hypothesis/H1Correlation.jsx`

Korelasyon analizi görselleştirmesi.

```javascript
// Özellikler:
- Pearson korelasyon katsayısı (r) hesaplama
- Scatter Plot (Recharts)
- İstatistiksel anlamlılık (p-değeri, t-değeri)
- R² (Belirtme katsayısı)
- Hipotez sonuç yorumlama
- Trend çizgisi (regresyon)
```

#### `src/components/hypothesis/HypothesisPage.jsx`

Hipotez sayfası container bileşeni.

```javascript
// Özellikler:
- Aktif hipoteze göre bileşen render
- Dinamik başlık ve açıklama
- Component mapping (h1-h6)
```

#### `src/hooks/useData.js`

Veri yükleme hook'u.

```javascript
// Özellikler:
- MongoDB API'den veri çekme
- CSV fallback (API erişilemezse)
- Loading/Error state yönetimi
- Refetch fonksiyonu
- Data source tracking (api/csv)
```

#### `src/utils/dataCleaner.js`

CSV veri temizleme ve dönüştürme modülü.

```javascript
// Özellikler:
- Dikkat kontrolü (attention check) filtreleme
- Ters kodlama (reverse coding)
- PSQI uyku kalitesi haritalama
- JASP uyumlu değişken adları
- Toplam skor hesaplama
- Cinsiyet kodlaması (1=Kadın, 2=Erkek)
```

---

### Backend (Netlify Functions)

#### `netlify/functions/responses.js`

Tüm anket yanıtlarını döndürür.

```javascript
GET /api/responses
Response: { success: true, count: 140, data: [...] }
```

#### `netlify/functions/stats.js`

Genel istatistikleri hesaplar.

```javascript
GET /api/stats
Response: {
  success: true,
  data: {
    totalResponses,
    avgDigitalObesity,
    avgProcrastination,
    avgScreenTime,
    genderDistribution
  }
}
```

#### `netlify/functions/gender-stats.js`

Cinsiyete göre istatistikler.

```javascript
GET /api/gender-stats
Response: {
  success: true,
  data: {
    male: { count, avgDO, avgAE },
    female: { count, avgDO, avgAE }
  }
}
```

#### `netlify/functions/correlation.js`

Korelasyon hesaplama endpoint'i.

```javascript
GET /api/correlation
Response: {
  success: true,
  data: {
    r: 0.45,
    pValue: 0.001,
    n: 140
  }
}
```

#### `netlify/functions/utils/db.js`

MongoDB bağlantı yönetimi.

```javascript
// Özellikler:
- Connection caching (serverless optimization)
- Auto-reconnect
- Environment variable support
```

#### `netlify/functions/utils/SurveyResponse.js`

Mongoose model tanımı.

```javascript
// Schema alanları:
- cinsiyet (Number: 1=Kadın, 2=Erkek)
- cinsiyet_label (String)
- yas (Number: 16-100)
- sinif (Number: 1-6)
- gno (Number: 0-4)
- ekran_suresi_saat (Number: 0-24)
- do_1 - do_33 (Number: 1-5, Likert)
- ae_1 - ae_19 (Number: 1-5, Likert)
- uyku_yatis, uyku_kalkis (String)
- uyku_dalma_suresi, uyku_suresi (Number)
- uyku_kalitesi (Number: 1-4)
- total_dijital_obezite (Number)
- total_akademik_erteleme (Number)
```

---

### Veri İşleme Scriptleri

#### `server/scripts/convertCSV.js`

Ham CSV'yi JASP uyumlu formata dönüştürür.

```bash
node server/scripts/convertCSV.js

# Giriş: public/Dijital Alışkanlıklar...csv
# Çıkış: public/survey_data_jasp.csv

# Özellikler:
- BOM (UTF-8) kaldırma
- Dikkat kontrolü filtreleme (163 → 140 kayıt)
- Kolon adı dönüşümü (DO_1, AE_1, ...)
- Uyku kalitesi sayısallaştırma (1-4)
- Toplam skor hesaplama
```

#### `server/scripts/importCSV.js`

JASP CSV'yi MongoDB'ye aktarır.

```bash
node server/scripts/importCSV.js

# Özellikler:
- CSV parse (semicolon delimiter)
- Mongoose validation
- Batch import
- Progress reporting
- Error handling
```

---

## 📊 Veri Yapısı

### Anket Ölçekleri

| Ölçek                | Madde Sayısı | Puan Aralığı | Toplam Aralık |
| -------------------- | ------------ | ------------ | ------------- |
| Dijital Obezite      | 33           | 1-5 (Likert) | 33-165        |
| Akademik Erteleme    | 19           | 1-5 (Likert) | 19-95         |
| Uyku Kalitesi (PSQI) | 5            | 1-4          | 5-20          |

### Demografik Değişkenler

| Değişken     | Tür       | Değer Aralığı    |
| ------------ | --------- | ---------------- |
| Cinsiyet     | Kategorik | 1=Kadın, 2=Erkek |
| Yaş          | Sürekli   | 16-100           |
| Sınıf        | Ordinal   | 1-6              |
| GNO          | Sürekli   | 0.00-4.00        |
| Ekran Süresi | Sürekli   | 0-24 saat        |

### Ters Kodlanan Maddeler

**Dijital Obezite:** 20, 21, 25, 26, 29, 32
**Akademik Erteleme:** "Akademik görevlere ne kadar zaman ayıracağımı önceden planlarım."

---

## 🚀 Deployment

### Netlify Konfigürasyonu

```toml
[build]
  publish = "dist"
  command = "npm run build"
  functions = "netlify/functions"

[dev]
  port = 8888
  targetPort = 5173
```

### Environment Variables

```env
MONGODB_URI=mongodb+srv://...
NODE_ENV=production
```

### API Yönlendirmeleri

| Frontend Path     | Netlify Function                 |
| ----------------- | -------------------------------- |
| /api/responses    | /.netlify/functions/responses    |
| /api/stats        | /.netlify/functions/stats        |
| /api/gender-stats | /.netlify/functions/gender-stats |
| /api/correlation  | /.netlify/functions/correlation  |
| /api/distribution | /.netlify/functions/distribution |
| /api/health       | /.netlify/functions/health       |

---

## 🛠️ Geliştirme Komutları

```bash
# Frontend development
npm run dev

# Netlify dev (functions dahil)
npm run dev:netlify

# Production build
npm run build

# CSV dönüştürme
node server/scripts/convertCSV.js

# MongoDB import
npm run import
# veya
node server/scripts/importCSV.js
```

---

## 📈 İstatistiksel Metodlar

### H1: Pearson Korelasyon

- **Formül:** r = Σ((xi - x̄)(yi - ȳ)) / √(Σ(xi - x̄)² × Σ(yi - ȳ)²)
- **Yorumlama (Cohen, 1988):**
  - |r| < 0.2: Çok zayıf
  - 0.2 ≤ |r| < 0.4: Zayıf
  - 0.4 ≤ |r| < 0.7: Orta
  - |r| ≥ 0.7: Güçlü

### H2: Basit Doğrusal Regresyon

- **Model:** Y = β₀ + β₁X + ε
- **Çıktılar:** β, R², F, p-değeri

### H3: Bağımsız Örneklem T-Testi

- **Etki büyüklüğü:** Cohen's d
- **Varsayımlar:** Normallik, varyans homojenliği

### H4: Baron & Kenny Aracılık Modeli

- **Adımlar:** c, a, b, c' yolları
- **Sobel testi** dolaylı etki için

### H5: ROC Analizi

- **Cut-off point** belirleme
- AUC (Area Under Curve)

### H6: Hiyerarşik Regresyon

- **Etkileşim terimi:** X × M
- **Koşullu etkiler** analizi

---

## 🎨 UI/UX Özellikleri

- **Responsive tasarım** (mobile-first)
- **Dark/Light mode** desteği
- **Accessible** (WCAG uyumlu)
- **Loading states** ve skeleton screens
- **Error handling** ve fallback UI
- **Smooth transitions** ve animasyonlar

---

## 📝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing`)
5. Pull Request açın

---

## 📄 Lisans

MIT License - Detaylar için [LICENSE](../LICENSE) dosyasına bakın.

---

## 👥 Geliştirici

**Nuh Demir**  
4. Sınıf - Araştırma Yöntemleri Dersi  
GitHub: [@NuhDemir](https://github.com/NuhDemir)

---

_Son güncelleme: 4 Aralık 2025_
