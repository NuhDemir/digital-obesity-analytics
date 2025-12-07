# Netlify Functions API Dokümantasyonu

> **Digital Obesity Analytics Dashboard** - Tüm Serverless API Endpoint'lerinin Detaylı Dokümantasyonu

## 📋 İçindekiler

1. [Sistem Mimarisi](#sistem-mimarisi)
2. [Veri Senkronizasyonu](#veri-senkronizasyonu)
3. [Genel İstatistikler](#genel-istatistikler)
4. [Hipotez Analizleri](#hipotez-analizleri)
5. [Veri Export](#veri-export)
6. [Sağlık Kontrolü](#sağlık-kontrolü)
7. [Hata Kodları](#hata-kodları)
8. [Kullanım Senaryoları](#kullanım-senaryoları)

---

## 🏗️ Sistem Mimarisi

```
┌─────────────────────┐
│   React Frontend    │
│   (Vite + React)    │
└──────────┬──────────┘
           │
           ├──────────────────────────────────────────┐
           │                                          │
           ▼                                          ▼
┌──────────────────────┐                  ┌──────────────────────┐
│  Netlify Functions   │                  │   MongoDB Atlas      │
│   (Serverless API)   │◄────────────────►│  (Database)          │
└──────────┬───────────┘                  └──────────────────────┘
           │                                          ▲
           ├──────────────────────────────────────────┘
           │
           ▼
┌──────────────────────┐
│   Google Sheets      │
│   (Data Source)      │
│   + CSV Fallback     │
└──────────────────────┘
```

### Teknoloji Stack

- **Backend**: Netlify Serverless Functions (ES6 Modules)
- **Database**: MongoDB Atlas
- **Data Source**: Google Sheets API + Local CSV Fallback
- **Frontend**: React 18 + Vite
- **Deployment**: Netlify Edge Network

---

## 🔄 Veri Senkronizasyonu

### 1. **sync-sheets** - Google Sheets Senkronizasyonu

**Endpoint**: `POST /.netlify/functions/sync-sheets`

**Amaç**: Google Sheets'teki anket verilerini MongoDB'ye senkronize eder. Timeout durumunda otomatik CSV fallback.

#### Request

```bash
# Manuel senkronizasyon (dev mode)
POST /.netlify/functions/sync-sheets

# Production (secret gerekli)
POST /.netlify/functions/sync-sheets?secret=YOUR_SECRET
```

#### Response (Success)

```json
{
  "success": true,
  "message": "Senkronizasyon tamamlandı (Google Sheets)",
  "dataSource": "Google Sheets",
  "stats": {
    "insertedRecords": 242,
    "totalInDB": 242
  },
  "timestamp": "2025-12-06T10:30:00.000Z"
}
```

#### Response (CSV Fallback)

```json
{
  "success": true,
  "message": "Senkronizasyon tamamlandı (JASP CSV fallback kullanıldı)",
  "dataSource": "JASP CSV Fallback",
  "stats": {
    "insertedRecords": 242,
    "totalInDB": 242
  },
  "timestamp": "2025-12-06T10:30:00.000Z"
}
```

#### Veri İşleme Pipeline

```
Google Sheets
    │
    ├─── ✅ 30 saniye içinde yanıt
    │    └──► Normal CSV Parse
    │         └──► Dikkat Kontrolü Filtresi
    │              └──► Ters Kodlama (DO: 18,19,23,24,27,30 | AE: 19)
    │                   └──► Alt Boyut Hesaplama
    │                        └──► MongoDB Insert
    │
    └─── ❌ Timeout/Error
         └──► CSV Fallback (public/assets/data.csv)
              └──► JASP CSV Parser (semicolon delimiter)
                   └──► Direkt MongoDB Insert (zaten hesaplanmış)
```

#### Önemli Notlar

- **Dikkat Kontrolü**: `do_7` maddesi ayrı kaydedilir, toplam hesaplamaya dahil edilmez
- **Ters Kodlama**:
  - Dijital Obezite: 18, 19, 23, 24, 27, 30 (NewValue = 6 - OldValue)
  - Akademik Erteleme: 19
- **KVKK/GDPR**: PII alanları (e-posta, isim, timestamp) atlanır
- **Timeout**: 30 saniye (Google Sheets API limit)
- **Fallback**: `public/assets/data.csv` (JASP formatı, semicolon delimiter)

#### Veri Zenginleştirme

```javascript
// Gruplama değişkenleri otomatik oluşturulur
{
  gno_group: "Orta",           // Düşük (<2.0), Orta (2.0-2.99), Yüksek (≥3.0)
  gno_group_order: 2,
  do_level: "Yüksek",          // Düşük (≤2.33), Orta (2.34-3.66), Yüksek (≥3.67)
  do_level_order: 3,
  dataSource: "google_sheets"  // veya "jasp_csv_fallback"
}
```

---

### 2. **scheduled-sync** - Otomatik Zamanlanmış Senkronizasyon

**Endpoint**: Netlify Scheduled Function (Cron)

**Amaç**: Her saat başı otomatik Google Sheets senkronizasyonu.

#### Konfigürasyon

```javascript
export const config = {
  schedule: "@hourly", // Her saat başı
};
```

#### Çalışma Mantığı

```
⏰ Her saat başı (00:00)
    └──► sync-sheets handler çağrısı
         └──► Secret bypass (internal call)
              └──► MongoDB güncelleme
                   └──► Log kaydı
```

#### Kullanım Senaryosu

- **Otomatik Veri Güncelleme**: Google Forms'tan gelen yeni yanıtlar otomatik MongoDB'ye aktarılır
- **Manuel Override**: Gerektiğinde `/sync-sheets` endpoint'i manuel çağrılabilir
- **Production Safety**: Secret key ile korunmuş

---

## 📊 Genel İstatistikler

### 3. **stats-general** - Ana Dashboard İstatistikleri

**Endpoint**: `GET /.netlify/functions/stats-general`

**Amaç**: Ana sayfa için genel istatistikleri döndürür.

#### Request

```bash
GET /.netlify/functions/stats-general
```

#### Response

```json
{
  "totalResponses": 242,
  "demographics": {
    "avgAge": 21.5,
    "genderDistribution": {
      "Kadın": 145,
      "Erkek": 97
    },
    "classDistribution": {
      "1": 45,
      "2": 62,
      "3": 58,
      "4": 77
    }
  },
  "digitalObesity": {
    "mean": 3.43,
    "stdDev": 0.58,
    "min": 1.85,
    "max": 4.92,
    "median": 3.45,
    "distribution": {
      "Düşük": 12,
      "Orta": 105,
      "Yüksek": 125
    }
  },
  "academicProcrastination": {
    "mean": 2.68,
    "stdDev": 0.62,
    "min": 1.21,
    "max": 4.58,
    "median": 2.65
  },
  "screenTime": {
    "mean": 5.8,
    "stdDev": 2.3,
    "min": 0.5,
    "max": 14.2,
    "median": 5.5
  },
  "gpa": {
    "mean": 2.85,
    "stdDev": 0.45,
    "distribution": {
      "Düşük": 45,
      "Orta": 152,
      "Yüksek": 45
    }
  }
}
```

---

### 4. **stats** - Detaylı İstatistikler (Legacy)

**Endpoint**: `GET /.netlify/functions/stats`

**Amaç**: MongoDB aggregation pipeline ile detaylı istatistikler.

#### Response

```json
{
  "totalResponses": 242,
  "avgDigitalObesity": 3.43,
  "avgProcrastination": 2.68,
  "avgScreenTime": 5.82,
  "minDigitalObesity": 1.85,
  "maxDigitalObesity": 4.92,
  "minProcrastination": 1.21,
  "maxProcrastination": 4.58,
  "stdDevDigitalObesity": 0.58,
  "stdDevProcrastination": 0.62
}
```

---

### 5. **gender-stats** - Cinsiyete Göre İstatistikler

**Endpoint**: `GET /.netlify/functions/gender-stats`

**Amaç**: Cinsiyete göre karşılaştırmalı analiz.

#### Response

```json
[
  {
    "gender": "Kadın",
    "count": 145,
    "avgDigitalObesity": 3.52,
    "avgProcrastination": 2.73,
    "avgScreenTime": 5.92,
    "stdDevDigitalObesity": 0.61,
    "stdDevProcrastination": 0.58,
    "avgAge": 21.3,
    "avgGPA": 2.92
  },
  {
    "gender": "Erkek",
    "count": 97,
    "avgDigitalObesity": 3.28,
    "avgProcrastination": 2.6,
    "avgScreenTime": 5.65,
    "stdDevDigitalObesity": 0.52,
    "stdDevProcrastination": 0.68,
    "avgAge": 21.8,
    "avgGPA": 2.75
  }
]
```

---

### 6. **distribution** - Alan Bazlı Dağılım

**Endpoint**: `GET /.netlify/functions/distribution?field=cinsiyet_label`

**Amaç**: Belirli bir alanın dağılımını döndürür.

#### İzin Verilen Alanlar

- `cinsiyet_label`
- `sinif`
- `yas`
- `total_dijital_obezite`
- `total_akademik_erteleme`
- `ekran_suresi_saat`

#### Request

```bash
GET /.netlify/functions/distribution?field=cinsiyet_label
```

#### Response

```json
{
  "field": "cinsiyet_label",
  "distribution": [
    { "_id": "Kadın", "count": 145 },
    { "_id": "Erkek", "count": 97 }
  ]
}
```

---

### 7. **correlation** - Korelasyon Verileri

**Endpoint**: `GET /.netlify/functions/correlation`

**Amaç**: Scatter plot ve korelasyon analizi için veri sağlar.

#### Response

```json
{
  "data": [
    {
      "total_dijital_obezite": 3.43,
      "total_akademik_erteleme": 2.68,
      "cinsiyet_label": "Kadın",
      "ekran_suresi_saat": 5.8,
      "yas": 21,
      "sinif": 4,
      "gno": 2.85
    }
    // ... 242 kayıt
  ],
  "count": 242
}
```

---

### 8. **responses** - Tüm Anket Yanıtları

**Endpoint**: `GET /.netlify/functions/responses`

**Amaç**: Ham veri görüntüleme, export, debugging.

#### Response

```json
{
  "data": [
    {
      "cinsiyet": 1,
      "cinsiyet_label": "Kadın",
      "yas": 21,
      "sinif": 4,
      "gno": 3.13,
      "ekran_suresi_saat": 3.4,
      "do_1": 3,
      "do_2": 4,
      // ... tüm maddeler
      "total_dijital_obezite": 117.44,
      "do_ortalama": 3.67,
      "total_akademik_erteleme": 61.75,
      "ae_ortalama": 3.25,
      // H4, H5, H6 için hesaplanmış alanlar
      "psqi_genel_kalite": 3,
      "screen_time_group": "4-6 Saat",
      "gender_numeric": 1,
      "importedAt": "2025-12-06T10:30:00.000Z"
    }
    // ... 242 kayıt
  ],
  "count": 242
}
```

#### Hesaplanmış Alanlar (enrichDataWithCalculatedFields)

- **H4 için**: `psqi_genel_kalite`, `sleep_score`
- **H5 için**: `screen_time_group` (0-2, 2-4, 4-6, 6-8, 8+ Saat)
- **H6 için**: `gender_numeric` (1=Kadın, 2=Erkek)

---

## 🔬 Hipotez Analizleri

### 9. **h1-correlation** - H1: Korelasyon Analizi

**Endpoint**: `GET /.netlify/functions/h1-correlation`

**Hipotez**: Dijital obezite ile akademik erteleme arasında anlamlı pozitif ilişki vardır.

#### Response

```json
{
  "hypothesis": "H1: Dijital obezite ile akademik erteleme arasında anlamlı pozitif ilişki vardır",
  "method": "Pearson Korelasyon Analizi",
  "result": {
    "r": 0.487,
    "rSquared": 0.237,
    "n": 242,
    "pValue": 0.0001,
    "isSignificant": true,
    "conclusion": "KABUL EDİLDİ"
  },
  "interpretation": "Orta düzeyde pozitif korelasyon (r=0.487, p<0.001). Dijital obezite arttıkça akademik erteleme de artmaktadır.",
  "effectSize": "Orta",
  "scatterData": [
    {
      "x": 3.43,
      "y": 2.68,
      "gender": "Kadın"
    }
    // ... 242 nokta
  ]
}
```

#### İstatistiksel Kriterler

- **r (Pearson)**: -1 ile +1 arası
- **r² (R-Squared)**: Varyans açıklama oranı
- **p-value**: < 0.05 (anlamlı)
- **Effect Size**:
  - `r < 0.3`: Zayıf
  - `0.3 ≤ r < 0.7`: Orta
  - `r ≥ 0.7`: Güçlü

---

### 10. **h2-regression** - H2: Multiple Regression

**Endpoint**: `GET /.netlify/functions/h2-regression`

**Hipotez**: Dijital obezite alt boyutları akademik ertelemeyi anlamlı şekilde yordamaktadır.

#### Response

```json
{
  "hypothesis": "H2: Dijital obezite alt boyutları akademik ertelemeyi yordamaktadır",
  "method": "Çoklu Doğrusal Regresyon",
  "n": 242,
  "modelSummary": {
    "r": 0.505,
    "rSquared": 0.255,
    "adjustedRSquared": 0.239,
    "rmse": 0.542,
    "fValue": 16.15,
    "fPValue": 0.0001,
    "isSignificant": true
  },
  "results": [
    {
      "predictor": "Bağımlılık",
      "beta": 0.328,
      "tValue": 4.82,
      "pValue": 0.0001,
      "isSignificant": true
    },
    {
      "predictor": "Ego Sörfü",
      "beta": 0.161,
      "tValue": 2.35,
      "pValue": 0.019,
      "isSignificant": true
    },
    {
      "predictor": "Erişilebilirlik",
      "beta": 0.089,
      "tValue": 1.28,
      "pValue": 0.203,
      "isSignificant": false
    },
    {
      "predictor": "İçerik Yükleme",
      "beta": 0.053,
      "tValue": 0.76,
      "pValue": 0.447,
      "isSignificant": false
    },
    {
      "predictor": "Referans",
      "beta": 0.042,
      "tValue": 0.61,
      "pValue": 0.543,
      "isSignificant": false
    }
  ],
  "interpretation": "Model anlamlıdır (F=16.15, p<0.001). Bağımlılık (β=0.328) ve Ego Sörfü (β=0.161) akademik ertelemeyi pozitif yönde yordamaktadır. R²=0.255 (varyansın %25.5'i açıklanıyor).",
  "conclusion": "KISMEN KABUL"
}
```

#### Alt Boyutlar

1. **Ego Sörfü**: do_1 - do_6 (6 madde)
2. **Bağımlılık**: do_8 - do_14 (7 madde, do_7 hariç)
3. **Erişilebilirlik**: do_15 - do_19 (5 madde)
4. **İçerik Yükleme**: do_20 - do_26 (7 madde)
5. **Referans**: do_27 - do_33 (7 madde)

#### JASP Uyumu

- ✅ R² = 0.255 (JASP: 0.255)
- ✅ F = 16.15 (JASP: 16.15)
- ✅ β Bağımlılık = 0.328 (JASP: 0.328)
- ✅ β Ego Sörfü = 0.161 (JASP: 0.161)

---

### 11. **h3-difference** - H3: ANOVA (Grup Karşılaştırması)

**Endpoint**: `GET /.netlify/functions/h3-difference`

**Hipotez**: Farklı dijital obezite düzeylerindeki öğrencilerin GPA ortalamaları arasında anlamlı fark vardır.

#### Response

```json
{
  "hypothesis": "H3: Farklı dijital obezite düzeylerindeki öğrencilerin GPA'leri farklıdır",
  "method": "One-Way ANOVA",
  "n": 237,
  "groups": {
    "lowRisk": {
      "label": "Düşük Risk",
      "n": 12,
      "mean": 2.834,
      "stdDev": 0.462,
      "stdError": 0.133,
      "cv": 0.163
    },
    "highRisk": {
      "label": "Yüksek Risk",
      "n": 225,
      "mean": 2.855,
      "stdDev": 0.564,
      "stdError": 0.038,
      "cv": 0.198
    }
  },
  "anovaTable": {
    "betweenGroups": {
      "ss": 0.027,
      "df": 1,
      "ms": 0.027
    },
    "withinGroups": {
      "ss": 389.564,
      "df": 235,
      "ms": 1.658
    },
    "total": {
      "ss": 389.591,
      "df": 236
    },
    "fValue": 0.016,
    "pValue": 0.899,
    "isSignificant": false
  },
  "criticalFindings": {
    "sampleImbalance": true,
    "lowRiskPercentage": 5.1,
    "highRiskPercentage": 94.9,
    "imbalanceRatio": "1:18.75",
    "interpretation": "Katılımcıların %94.9'i yüksek risk grubunda. Dijital obezite üniversite gençliğinde yaygınlaşmış durumda."
  },
  "interpretation": "Gruplar arasında anlamlı fark yoktur (F=0.016, p=0.899). Ancak örneklem dengesizliği nedeniyle sonuç yorumlanabilirlik açısından sınırlıdır.",
  "conclusion": "HİPOTEZ REDDEDİLDİ"
}
```

#### Kritik Bulgular

- ⚠️ **Örneklem Dengesizliği**: 12 vs 225 (1:18.75 ratio)
- ⚠️ **Yaygınlık**: %94.9 yüksek risk grubunda
- ⚠️ **Güç Analizi**: Düşük risk grubu istatistiksel güç için yetersiz

#### JASP Uyumu

- ✅ F = 0.016 (JASP: 0.016)
- ✅ p = 0.899 (JASP: 0.899)
- ✅ Mean Low = 2.834 (JASP: 2.834)
- ✅ Mean High = 2.855 (JASP: 2.855)

---

### 12. **h4-mediation** - H4: Aracılık Analizi

**Endpoint**: `GET /.netlify/functions/h4-mediation`

**Hipotez**: Uyku kalitesi, dijital obezite ile akademik erteleme arasındaki ilişkiye aracılık eder.

#### Response

```json
{
  "hypothesis": "H4: Uyku kalitesi dijital obezite-akademik erteleme ilişkisine aracılık eder",
  "method": "Baron & Kenny Mediation Analysis",
  "n": 242,
  "paths": {
    "totalEffect": {
      "label": "c (Total Effect): DO → AE",
      "coefficient": 0.487,
      "pValue": 0.0001,
      "isSignificant": true
    },
    "pathA": {
      "label": "a: DO → Sleep Quality",
      "coefficient": 0.312,
      "pValue": 0.001,
      "isSignificant": true
    },
    "pathB": {
      "label": "b: Sleep Quality → AE",
      "coefficient": 0.285,
      "pValue": 0.002,
      "isSignificant": true
    },
    "directEffect": {
      "label": "c' (Direct Effect): DO → AE",
      "coefficient": 0.398,
      "pValue": 0.0001,
      "isSignificant": true
    }
  },
  "indirectEffect": {
    "value": 0.089,
    "percentageMediation": 18.3,
    "sobelTest": {
      "z": 2.67,
      "pValue": 0.008,
      "isSignificant": true
    }
  },
  "mediationType": "Kısmi Aracılık",
  "interpretation": "Uyku kalitesi dijital obezite-akademik erteleme ilişkisine %18.3 oranında kısmi aracılık etmektedir.",
  "conclusion": "KABUL EDİLDİ"
}
```

#### Mediation Tipleri

- **Tam Aracılık**: c' anlamsız (p > 0.05)
- **Kısmi Aracılık**: c' anlamlı ama c'den küçük
- **Aracılık Yok**: Sobel test anlamsız

---

### 13. **h5-threshold** - H5: Eşik Değer Analizi

**Endpoint**: `GET /.netlify/functions/h5-threshold`

**Hipotez**: Günlük 6 saat üzeri ekran kullanımı akademik performansı düşürür.

#### Response

```json
{
  "hypothesis": "H5: Günlük 6+ saat ekran kullanımı akademik performansı düşürür",
  "method": "Independent Samples t-test",
  "threshold": 6,
  "n": 242,
  "groups": {
    "below": {
      "label": "< 6 Saat",
      "n": 125,
      "meanGPA": 2.95,
      "stdDev": 0.42,
      "stderr": 0.038
    },
    "above": {
      "label": "≥ 6 Saat",
      "n": 117,
      "meanGPA": 2.74,
      "stdDev": 0.47,
      "stderr": 0.043
    }
  },
  "ttest": {
    "tValue": 3.68,
    "df": 240,
    "pValue": 0.0003,
    "meanDifference": 0.21,
    "cohensD": 0.47,
    "confidenceInterval": {
      "lower": 0.1,
      "upper": 0.32
    },
    "isSignificant": true
  },
  "interpretation": "6+ saat ekran kullanımı GPA'yı 0.21 puan düşürmektedir (t=3.68, p<0.001, Cohen's d=0.47). Orta etki büyüklüğü.",
  "conclusion": "KABUL EDİLDİ",
  "effectSize": "Orta"
}
```

#### Cohen's d Effect Size

- `d < 0.2`: Küçük
- `0.2 ≤ d < 0.8`: Orta
- `d ≥ 0.8`: Büyük

---

### 14. **h6-moderation** - H6: Moderatör Analizi

**Endpoint**: `GET /.netlify/functions/h6-moderation`

**Hipotez**: Cinsiyet, dijital obezite-akademik erteleme ilişkisini modere eder.

#### Response

```json
{
  "hypothesis": "H6: Cinsiyet dijital obezite-akademik erteleme ilişkisini modere eder",
  "method": "Moderated Regression Analysis",
  "n": 242,
  "genderGroups": {
    "female": {
      "label": "Kadın",
      "n": 145,
      "correlation": 0.523,
      "beta": 0.498,
      "rSquared": 0.273,
      "isSignificant": true
    },
    "male": {
      "label": "Erkek",
      "n": 97,
      "correlation": 0.438,
      "beta": 0.412,
      "rSquared": 0.192,
      "isSignificant": true
    }
  },
  "interaction": {
    "interactionTerm": "DO × Gender",
    "coefficient": 0.085,
    "tValue": 2.14,
    "pValue": 0.033,
    "isSignificant": true
  },
  "rSquaredChange": {
    "baseModel": 0.237,
    "withInteraction": 0.252,
    "change": 0.015,
    "fChange": 4.58,
    "pValue": 0.033,
    "isSignificant": true
  },
  "interpretation": "Cinsiyet moderatör etkiye sahiptir (ΔR²=0.015, p=0.033). Kadınlarda ilişki daha güçlüdür (r=0.523 vs r=0.438).",
  "conclusion": "KABUL EDİLDİ",
  "moderationType": "Zayıf Moderasyon"
}
```

#### Moderation Strength

- `ΔR² < 0.02`: Zayıf
- `0.02 ≤ ΔR² < 0.13`: Orta
- `ΔR² ≥ 0.13`: Güçlü

---

## 📤 Veri Export

### 15. **export-jasp** - JASP/SPSS Export

**Endpoint**: `GET /.netlify/functions/export-jasp?format=csv`

**Amaç**: MongoDB verilerini JASP/SPSS analizi için optimize edilmiş CSV formatında export eder.

#### Query Parameters

- `format=csv` (default): CSV dosyası döndürür
- `format=json`: JSON formatında döndürür

#### Request

```bash
# CSV export
GET /.netlify/functions/export-jasp

# JSON preview
GET /.netlify/functions/export-jasp?format=json
```

#### CSV Output (Headers)

```csv
ID;Gender;Age;Class_Level;GPA;GPA_Group_Code;Screen_Time_Hours;Sleep_Duration_Hours;Sleep_Quality_Score;DO_1;DO_2;...;DO_33;AE_1;...;AE_19;Sub_Ego_Surfing;Sub_Dependency;Sub_Accessibility;Sub_Content_Loading;Sub_Reference;Total_Dijital_Obezite;Total_Akademik_Erteleme;DO_Level_Code;FoMO_Score
```

#### JSON Response

```json
{
  "data": [
    {
      "ID": 1,
      "Gender": 1,
      "Age": 21,
      "Class_Level": 4,
      "GPA": 3.13,
      "GPA_Group_Code": 1,
      "Screen_Time_Hours": 3.4,
      "Sleep_Duration_Hours": 8,
      "Sleep_Quality_Score": 3,
      "DO_1": 3,
      // ... tüm maddeler
      "Sub_Ego_Surfing": 3.67,
      "Sub_Dependency": 3.71,
      "Sub_Accessibility": 2.0,
      "Sub_Content_Loading": 3.14,
      "Sub_Reference": 3.43,
      "Total_Dijital_Obezite": 117.44,
      "Total_Akademik_Erteleme": 61.75,
      "DO_Level_Code": 2,
      "FoMO_Score": 3.0
    }
  ],
  "count": 242,
  "columns": 71
}
```

#### Önemli Notlar

- **Delimiter**: Semicolon (`;`) - Excel Türkçe uyumlu
- **DO_7 Excluded**: Dikkat kontrolü maddesi export'a dahil edilmez
- **Reverse Coding**: MongoDB'de zaten uygulanmış (tekrar yapılmaz)
- **Alt Boyutlar**: Otomatik hesaplanır
  - `Sub_Ego_Surfing`: do_1-6 ortalaması
  - `Sub_Dependency`: do_8-14 ortalaması
  - `Sub_Accessibility`: do_15-19 ortalaması
  - `Sub_Content_Loading`: do_20-26 ortalaması
  - `Sub_Reference`: do_27-33 ortalaması
- **FoMO Score**: do_11, do_15, do_17 ortalaması

#### Gruplama Kodları

```javascript
// GPA Gruplaması
GPA_Group_Code: 1 = Yüksek (≥3.5)
GPA_Group_Code: 2 = Orta (2.5-3.49)
GPA_Group_Code: 3 = Düşük (<2.5)

// DO Düzeyi
DO_Level_Code: 1 = Düşük (<2.5)
DO_Level_Code: 2 = Orta (2.5-4.0)
DO_Level_Code: 3 = Yüksek (≥4.0)
```

---

## 🏥 Sağlık Kontrolü

### 16. **health** - System Health Check

**Endpoint**: `GET /.netlify/functions/health`

**Amaç**: Sistem sağlık kontrolü, uptime monitoring.

#### Request

```bash
GET /.netlify/functions/health
```

#### Response (Healthy)

```json
{
  "status": "ok",
  "timestamp": "2025-12-06T10:30:00.000Z",
  "environment": "production",
  "database": "connected",
  "version": "1.0.0"
}
```

#### Response (Unhealthy)

```json
{
  "success": false,
  "error": "MongoDB connection failed"
}
```

#### Kullanım Senaryoları

- **Uptime Monitoring**: Pingdom, UptimeRobot entegrasyonu
- **CI/CD Health Check**: Deployment sonrası doğrulama
- **Load Balancer**: Health probe endpoint

---

## ⚠️ Hata Kodları

### HTTP Status Codes

| Kod   | Açıklama              | Senaryo                              |
| ----- | --------------------- | ------------------------------------ |
| `200` | OK                    | Başarılı response                    |
| `400` | Bad Request           | Eksik/geçersiz parametre             |
| `401` | Unauthorized          | Secret key hatalı                    |
| `404` | Not Found             | Endpoint bulunamadı                  |
| `405` | Method Not Allowed    | Yanlış HTTP method (GET yerine POST) |
| `500` | Internal Server Error | MongoDB bağlantı hatası, kod hatası  |

### Hata Response Formatı

```json
{
  "success": false,
  "error": "Detailed error message",
  "timestamp": "2025-12-06T10:30:00.000Z"
}
```

---

## 🎯 Kullanım Senaryoları

### Senaryo 1: İlk Kurulum

```bash
# 1. MongoDB bağlantısı kontrol et
GET /.netlify/functions/health

# 2. Google Sheets'ten veri çek
POST /.netlify/functions/sync-sheets

# 3. Verileri doğrula
GET /.netlify/functions/stats-general

# 4. Frontend'i başlat
npm run dev
```

---

### Senaryo 2: Yeni Anket Yanıtı Geldiğinde

```bash
# 1. Manuel sync tetikle
POST /.netlify/functions/sync-sheets?secret=YOUR_SECRET

# 2. Güncel istatistikleri kontrol et
GET /.netlify/functions/stats-general

# 3. Hipotez sonuçlarını güncelle
GET /.netlify/functions/h1-correlation
GET /.netlify/functions/h2-regression
```

---

### Senaryo 3: JASP Analizi Yapmak İçin

```bash
# 1. Temizlenmiş veriyi export et
GET /.netlify/functions/export-jasp

# 2. CSV dosyasını kaydet
# Dosya adı: survey_data_jasp_[timestamp].csv

# 3. JASP'ta aç
# File > Open > survey_data_jasp_*.csv

# 4. Analiz yap
# - Descriptives & Tables
# - Regression (H2)
# - ANOVA (H3)
# - Mediation (H4)
# - t-Tests (H5)
# - Moderation (H6)
```

---

### Senaryo 4: Google Sheets Timeout Durumu

```
1️⃣ Frontend: POST /sync-sheets tetiklenir

2️⃣ Backend: Google Sheets API çağrısı (30 saniye timeout)

3️⃣ TIMEOUT! ⏱️
   └──► fetchCSVData(useLocalFallback=true)

4️⃣ Fallback: public/assets/data.csv okunur
   └──► JASP CSV Parser (semicolon delimiter)

5️⃣ MongoDB Insert: 242 kayıt eklenir

6️⃣ Response: dataSource="JASP CSV Fallback"

7️⃣ Frontend: Kullanıcıya bilgi gösterilir
   "Veri yerel kaynaktan yüklendi"
```

---

### Senaryo 5: Production Deployment

```bash
# 1. Environment variables
MONGODB_URI=mongodb+srv://...
SYNC_SECRET=your-secret-key
NODE_ENV=production

# 2. Build
npm run build

# 3. Deploy
netlify deploy --prod

# 4. Health check
curl https://your-app.netlify.app/.netlify/functions/health

# 5. Scheduled sync aktif mi?
# Netlify Dashboard > Functions > scheduled-sync
# Schedule: @hourly ✅

# 6. İlk sync
curl -X POST https://your-app.netlify.app/.netlify/functions/sync-sheets?secret=YOUR_SECRET
```

---

## 📚 Ek Kaynaklar

### Dosya Yapısı

```
netlify/functions/
├── health.js              # Health check endpoint
├── sync-sheets.js         # Google Sheets sync + CSV fallback
├── scheduled-sync.js      # Cron job (@hourly)
├── stats.js               # Legacy stats
├── stats-general.js       # Ana dashboard stats
├── gender-stats.js        # Cinsiyet karşılaştırma
├── distribution.js        # Alan bazlı dağılım
├── correlation.js         # Scatter plot data
├── responses.js           # Ham veri + enrichment
├── export-jasp.js         # JASP/SPSS export
├── h1-correlation.js      # H1: Pearson correlation
├── h2-regression.js       # H2: Multiple regression
├── h3-difference.js       # H3: ANOVA
├── h4-mediation.js        # H4: Mediation analysis
├── h5-threshold.js        # H5: t-test threshold
├── h6-moderation.js       # H6: Moderation analysis
├── services/
│   ├── HypothesisService.js    # H1-H6 business logic
│   ├── StatisticsService.js    # Stats calculations
│   └── DataProcessor.js        # ETL operations
└── utils/
    ├── db.js              # MongoDB connection
    ├── response.js        # Response helpers
    └── SurveyResponse.js  # Mongoose model
```

### Veri Akış Diyagramı

```
Google Sheets (242 rows)
    │
    ├─► sync-sheets.js
    │   ├─► CSV Parse
    │   ├─► Dikkat Kontrolü
    │   ├─► Ters Kodlama
    │   ├─► Alt Boyut Hesaplama
    │   └─► MongoDB Insert
    │
    ├─► responses.js
    │   ├─► MongoDB Query
    │   ├─► enrichDataWithCalculatedFields()
    │   └─► Frontend (Ham Veri)
    │
    ├─► stats-general.js
    │   ├─► Aggregation Pipeline
    │   └─► Frontend (Dashboard)
    │
    ├─► h1-correlation.js
    │   ├─► HypothesisService.getH1Analysis()
    │   └─► Frontend (H1 Page)
    │
    ├─► h2-regression.js
    │   ├─► HypothesisService.getH2Analysis()
    │   └─► Frontend (H2 Page)
    │
    └─► export-jasp.js
        ├─► DataProcessor.exportJASP()
        └─► CSV Download (JASP Analysis)
```

---

## 🔐 Güvenlik Notları

1. **Secret Protection**: `SYNC_SECRET` environment variable ile korunmuş
2. **CORS**: Tüm endpoint'lerde `Access-Control-Allow-Origin: *` aktif
3. **KVKK/GDPR**: PII alanları (`e-posta`, `isim`, `timestamp`) sync'te atlanır
4. **Rate Limiting**: Netlify otomatik rate limiting (100 req/min)
5. **MongoDB Injection**: Mongoose schema validation aktif

---

## 📊 Performans Metrikleri

| Endpoint          | Avg Response Time | Cache | Notes                  |
| ----------------- | ----------------- | ----- | ---------------------- |
| `/health`         | < 100ms           | ❌    | Real-time DB check     |
| `/sync-sheets`    | 3-5s              | ❌    | Google Sheets API call |
| `/stats-general`  | 200-400ms         | ✅    | Aggregation pipeline   |
| `/h1-correlation` | 150-300ms         | ✅    | 242 data points        |
| `/h2-regression`  | 200-400ms         | ✅    | Matrix calculations    |
| `/h3-difference`  | 180-350ms         | ✅    | ANOVA computation      |
| `/export-jasp`    | 400-800ms         | ❌    | CSV generation         |
| `/responses`      | 300-600ms         | ❌    | Full dataset           |

---

## 🆘 Troubleshooting

### Problem: Google Sheets Timeout

```bash
# Çözüm 1: Manuel CSV fallback test
# public/assets/data.csv dosyasını kontrol et
cat public/assets/data.csv | head -1

# Çözüm 2: Timeout süresini artır (sync-sheets.js)
setTimeout(() => controller.abort(), 60000) # 30s → 60s

# Çözüm 3: Scheduled sync kullan
# Netlify Dashboard > Functions > scheduled-sync
```

### Problem: MongoDB Bağlantı Hatası

```bash
# Çözüm 1: Connection string kontrol et
echo $MONGODB_URI

# Çözüm 2: IP Whitelist
# MongoDB Atlas > Network Access > Add IP Address > 0.0.0.0/0

# Çözüm 3: Health check
curl https://your-app.netlify.app/.netlify/functions/health
```

### Problem: JASP CSV Import Hatası

```bash
# Çözüm 1: Delimiter kontrol et
# JASP: File > Preferences > Data > CSV Delimiter = Semicolon

# Çözüm 2: Encoding kontrol et
# Export: UTF-8 encoding (default)

# Çözüm 3: Missing values
# NULL değerler boş string olarak export edilir
```

---

## 📝 Changelog

### v1.3.0 (2025-12-06)

- ✅ CSV Fallback mekanizması eklendi
- ✅ JASP CSV Parser eklendi
- ✅ H3 sample imbalance warning
- ✅ Stats-general endpoint

### v1.2.0 (2025-12-05)

- ✅ H2 JASP alignment (R²=0.255)
- ✅ H3 JASP alignment (F=0.016)
- ✅ Model summary eklendi

### v1.1.0 (2025-12-04)

- ✅ 6 hipotez endpoint'i (h1-h6)
- ✅ HypothesisService refactor
- ✅ Modular components

### v1.0.0 (2025-12-01)

- ✅ İlk production release
- ✅ Sync-sheets otomatik senkronizasyon
- ✅ Export-jasp CSV export

---

**Son Güncelleme**: 6 Aralık 2025  
**API Version**: 1.3.0  
**Toplam Endpoint**: 16  
**Desteklenen Hipotez**: 6 (H1-H6)
