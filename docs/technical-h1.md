# H1: Korelasyon Analizi - Teknik Dokümantasyon

**Yazar:** Senior Frontend Architect  
**Tarih:** 6 Aralık 2025  
**Durum:** Production Ready

## 1. Genel Bakış

H1 modülü, **"Üniversite öğrencilerinin dijital obezite düzeyleri ile akademik erteleme davranışları arasında istatistiksel olarak anlamlı, pozitif yönlü bir ilişki vardır"** hipotezini test etmek için tasarlanmıştır.

Bu modül, sunucu taraflı ağır istatistik kütüphaneleri (SPSS, R, Python Pandas) yerine, istemci tarafında (Client-Side) çalışan optimize edilmiş bir **Math Engine** kullanır. Bu yaklaşım, anlık etkileşim ve düşük gecikme süresi sağlar.

## 2. Mimari Yapı

### 2.1. Bileşen Hiyerarşisi

```mermaid
graph TD
    Page[H1Page.jsx] --> Navbar
    Page --> DataHook[useData Hook]
    Page --> MathEngine[calculatePearsonCorrelation]
    Page --> Chart[H1Correlation.jsx]
    Chart --> Recharts[ScatterChart]
    Chart --> Stats[Correlation Stats]
```

### 2.2. Veri Akışı

1. **Data Fetching:** `useData` hook'u MongoDB'den ham JSON verisini çeker.
2. **Filtering:** `total_dijital_obezite` ve `total_akademik_erteleme` değeri `null` olan kayıtlar filtrelenir.
3. **Computation:** `useMemo` hook'u içinde Pearson Korelasyon katsayısı hesaplanır.
4. **Rendering:** Hesaplanan istatistikler ve temizlenen veri `Recharts` kütüphanesi ile görselleştirilir.

## 3. Algoritmik Detaylar (The Math Engine)

### 3.1. Pearson Korelasyon Katsayısı ($r$)

Korelasyon hesaplaması, tarayıcı performansını düşürmemek için O(n) karmaşıklığında tek bir döngüde (single pass) çalışacak şekilde optimize edilmiştir.

**Formül:**
$$r = \frac{\sum(x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum(x_i - \bar{x})^2 \sum(y_i - \bar{y})^2}}$$

**Kod İmplementasyonu (`src/components/hypothesis/H1Correlation.jsx`):**

```javascript
function calculatePearsonCorrelation(data, xKey, yKey) {
  // 1. Veri Hazırlığı ve Temizlik
  const xValues = data.map((d) => d[xKey]);
  const yValues = data.map((d) => d[yKey]);

  // 2. Ortalamaların Hesaplanması (Mean)
  const xMean = xValues.reduce((a, b) => a + b, 0) / n;
  const yMean = yValues.reduce((a, b) => a + b, 0) / n;

  // 3. Kovaryans ve Varyans Hesaplaması (Single Pass Loop)
  for (let i = 0; i < n; i++) {
    const xDiff = xValues[i] - xMean;
    const yDiff = yValues[i] - yMean;
    numerator += xDiff * yDiff; // Kovaryans payı
    sumXSquared += xDiff * xDiff; // X Varyans paydası
    sumYSquared += yDiff * yDiff; // Y Varyans paydası
  }

  // 4. Sonuç
  return numerator / Math.sqrt(sumXSquared * sumYSquared);
}
```

### 3.2. İstatistiksel Anlamlılık (p-value)

JavaScript'te standart bir istatistik kütüphanesi olmadığı için, Student's t-dağılımı üzerinden p-değeri **yaklaşık hesaplama (approximation)** yöntemiyle bulunur.

1. **t-skoru hesaplanır:** $t = r \sqrt{\frac{n-2}{1-r^2}}$
2. **Serbestlik derecesi (df):** $n - 2$
3. **p-değeri:** Eğer $df > 30$ ise (bizim örneklemimizde $n \approx 380$), Normal Dağılım (Z-score) yaklaşımı kullanılır.

## 4. Görselleştirme (Scatter Plot)

Veri görselleştirme için `recharts` kütüphanesinin `ScatterChart` bileşeni kullanılmıştır.

- **X Ekseni:** Dijital Obezite Skoru (1-5 arası)
- **Y Ekseni:** Akademik Erteleme Skoru (1-5 arası)
- **Trend Çizgisi:** Basit Lineer Regresyon ($y = mx + b$) ile hesaplanan en iyi uyum çizgisi grafiğe eklenir.

## 5. Performans Optimizasyonları

- **Memoization:** `useMemo` kullanılarak, veri değişmediği sürece korelasyon hesaplamasının tekrar çalışması engellenmiştir.
- **Lazy Loading:** Sayfa bileşenleri React Router seviyesinde lazy load edilir.
- **Data Cleaning:** Null check ve tip dönüşümleri (Number casting) hesaplama öncesinde yapılarak runtime hataları önlenmiştir.

## 6. Kritik Notlar

- **Veri Kaynağı:** Hesaplamalar `total_dijital_obezite` ve `total_akademik_erteleme` alanları üzerinden yapılır. Bu alanlar ETL sürecinde (backend) hesaplanıp DB'ye yazılmıştır.
- **Yorumlama:** Korelasyon katsayısı ($r$) mutlak değerine göre "Zayıf", "Orta", "Güçlü" olarak sınıflandırılır ve UI'da renk kodları ile gösterilir.
