# H3: Grup Karşılaştırmaları (ANOVA) - Teknik Dokümantasyon

**Yazar:** Senior Frontend Architect  
**Tarih:** 6 Aralık 2025  
**Durum:** Production Ready

## 1. Genel Bakış

H3 modülü, **"Dijital obezite düzeylerine göre (Düşük, Orta, Yüksek) öğrencilerin akademik başarı puanları (GPA) arasında anlamlı bir fark olup olmadığını"** test eder.

İstatistiksel olarak bu işlem **One-Way ANOVA (Tek Yönlü Varyans Analizi)** gerektirir. Modül, grupları otomatik oluşturur, F-testi uygular ve sonuçları görselleştirir.

## 2. Mimari Yapı

### 2.1. Bileşen Hiyerarşisi

```mermaid
graph TD
    Page[H3Page.jsx] --> Navbar
    Page --> DataHook[useData Hook]
    Page --> GroupingLogic[categorizeDigitalObesity]
    Page --> StatsEngine[calculateOneWayANOVA]
    Page --> Chart[BarChart with ErrorBars]
```

## 3. Algoritmik Detaylar

### 3.1. Gruplandırma Mantığı (Binning)

Öğrenciler, Dijital Obezite skorlarına göre 3 gruba ayrılır. Bu ayrım için **Ortalama ± Standart Sapma** yöntemi kullanılır.

**Algoritma:**

1. Tüm veri setinin DO ortalaması ($\mu$) ve standart sapması ($\sigma$) hesaplanır.
2. Her öğrenci için:
   - Skor < $\mu - \sigma$ $\rightarrow$ **Düşük (Low)**
   - Skor > $\mu + \sigma$ $\rightarrow$ **Yüksek (High)**
   - Diğerleri $\rightarrow$ **Orta (Medium)**

**Kod İmplementasyonu (`src/pages/H3Page.jsx`):**

```javascript
function categorizeDigitalObesity(score, mean, std) {
  if (score < mean - std) return "low";
  if (score > mean + std) return "high";
  return "medium";
}
```

### 3.2. One-Way ANOVA Hesaplaması

Gruplar arası farkın anlamlılığını test etmek için F-değeri hesaplanır.

**Adımlar:**

1. **SS_between (Gruplar Arası Kareler Toplamı):** Grupların ortalamalarının genel ortalamadan sapması.
2. **SS_within (Gruplar İçi Kareler Toplamı):** Bireylerin kendi grup ortalamalarından sapması.
3. **MS (Mean Squares):** SS değerlerinin serbestlik derecelerine (df) bölünmesi.
4. **F-Ratio:** $F = MS_{between} / MS_{within}$

**Kod Özeti:**

```javascript
function calculateOneWayANOVA(groups) {
  // ... SS_between ve SS_within hesaplamaları ...
  const msBetween = ssBetween / dfBetween;
  const msWithin = ssWithin / dfWithin;
  const fValue = msBetween / msWithin;

  // P-değeri (Basitleştirilmiş lookup veya approximation)
  const isSignificant = fValue > criticalFValue; // Örn: 3.00

  return { fValue, isSignificant };
}
```

## 4. Görselleştirme

- **Bar Chart:** Her grubun ortalama GPA değerini gösterir.
- **Error Bars:** Her çubuğun üzerinde **Standart Hata (Standard Error)** çizgileri gösterilerek güven aralığı görselleştirilir. Bu, farkın anlamlı olup olmadığını görsel olarak sezdirir.
- **Renk Kodlaması:**
  - Düşük DO: Yeşil (Güvenli)
  - Orta DO: Turuncu
  - Yüksek DO: Kırmızı (Riskli)

## 5. Teknik Kararlar

- **Dinamik Gruplandırma:** Gruplar statik eşik değerleri (örn: 2.5, 4.0) yerine veri setinin dağılımına (Mean ± SD) göre dinamik oluşturulur. Bu, veri seti değiştikçe analizin geçerliliğini korumasını sağlar.
- **Hata Yönetimi:** Yeterli veri olmayan gruplar (örn: Yüksek grubunda hiç öğrenci yoksa) analizden çıkarılır ve UI'da uyarı gösterilir.

## 6. Gelecek Geliştirmeler

- Şu anki `H3DifferenceTests.jsx` bileşeni bir placeholder durumundadır. Asıl mantık `H3Page.jsx` içinde implemente edilmiştir. İleride bu mantık bileşen içine taşınarak modülerlik artırılabilir.
