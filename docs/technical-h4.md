# H4: Aracılık Analizi (Mediation) - Teknik Dokümantasyon

**Yazar:** Senior Frontend Architect  
**Tarih:** 6 Aralık 2025  
**Durum:** Production Ready

## 1. Genel Bakış

H4 modülü, **"Uyku kalitesinin, dijital obezite ile akademik erteleme arasındaki ilişkide aracı (mediator) rol oynayıp oynamadığını"** test eder.

Bu analiz, Baron & Kenny (1986) yöntemine dayalı bir **Path Analizi** simülasyonudur.

## 2. Mimari Yapı

### 2.1. Model Yapısı

```mermaid
graph LR
    X[Dijital Obezite] -- Path C (Direkt) --> Y[Akademik Erteleme]
    X -- Path A --> M[Uyku Kalitesi]
    M -- Path B --> Y
```

### 2.2. Bileşen Hiyerarşisi

```mermaid
graph TD
    Page[H4Page.jsx] --> Navbar
    Page --> DataHook[useData Hook]
    Page --> Mediator[H4Mediation.jsx]
    Mediator --> MathEngine[Correlation Engine]
    Mediator --> AI_Insight[Rule-Based Inference]
```

## 3. Algoritmik Detaylar

### 3.1. Path Hesaplamaları

Aracılık analizi için 3 temel korelasyon (yol) hesaplanır:

1. **Path A ($X \rightarrow M$):** Dijital Obezite ile Uyku Kalitesi arasındaki ilişki.
2. **Path B ($M \rightarrow Y$):** Uyku Kalitesi ile Akademik Erteleme arasındaki ilişki.
3. **Path C ($X \rightarrow Y$):** Dijital Obezite ile Akademik Erteleme arasındaki direkt ilişki.

**Kod İmplementasyonu (`src/components/hypothesis/H4Mediation.jsx`):**

```javascript
const pathA = calculateCorrelation(
  data,
  "total_dijital_obezite",
  "sleep_score"
);
const pathB = calculateCorrelation(
  data,
  "sleep_score",
  "total_akademik_erteleme"
);
const pathC = calculateCorrelation(
  data,
  "total_dijital_obezite",
  "total_akademik_erteleme"
);
```

### 3.2. Karar Mantığı (Inference Engine)

Sistemin "Hipotez Destekleniyor" veya "Desteklenmiyor" kararı vermesi için kural tabanlı bir mantık kullanılır.

**Kural:**
Aracılık etkisinden söz edebilmek için, aracı değişkenin (Uyku) hem bağımsız değişkenle (DO) hem de bağımlı değişkenle (AE) anlamlı bir ilişkisi olmalıdır.

```javascript
// Eşik Değer: r > 0.25 (Literatürde kabul gören orta düzey etki)
const isMediationSupported = pathA.r > 0.25 && pathB.r > 0.25;

if (isMediationSupported) {
  return "✅ Hipotez Destekleniyor: Uyku önemli bir köprüdür.";
} else {
  return "❌ Aracılık Etkisi Zayıf: Zincir tamamlanamadı.";
}
```

## 4. Görselleştirme

- **AI Insight Card:** Analiz sonucunu metin olarak özetleyen, başarı durumuna göre Yeşil/Kırmızı renklenen dinamik kart.
- **Scatter Plots:** `H4Page.jsx` içerisinde her bir yol (Path A, Path B) için ayrı ayrı dağılım grafikleri çizilir. Bu grafikler, ilişkilerin yönünü ve gücünü görsel olarak doğrulamayı sağlar.

## 5. Teknik Kararlar

- **Basitleştirilmiş Model:** Tam bir "Sobel Testi" veya "Bootstrapping" işlemi tarayıcıda karmaşık olacağı için, korelasyon katsayılarının büyüklüğüne dayalı bir **Kısmi Aracılık (Partial Mediation)** yaklaşımı benimsenmiştir.
- **Veri Alanları:** Uyku kalitesi için `sleep_score` (PSQI skoru veya benzeri türetilmiş alan) kullanılır.

## 6. Kritik Notlar

- Bu modül nedensellik (causality) kanıtlamaz, sadece ilişkisel örüntüleri (correlation patterns) gösterir. Kullanıcıya sunulan metinlerde "neden olur" yerine "ilişkilidir" veya "yordar" dili kullanılır.
