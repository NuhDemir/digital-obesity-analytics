# H2: Çoklu Regresyon ve Yordayıcı Analiz - Teknik Dokümantasyon

**Yazar:** Senior Frontend Architect  
**Tarih:** 6 Aralık 2025  
**Durum:** Production Ready

## 1. Genel Bakış

H2 modülü, **"Dijital obezitenin alt boyutlarının (Ego Sörfü, Bağımlılık, vb.) akademik erteleme üzerindeki yordayıcı etkisini"** analiz eder.

Bu modül, kullanıcıya karmaşık regresyon tabloları sunmak yerine, **"Top 5 Tehdit Listesi"** konseptiyle oyunlaştırılmış (gamified) bir UX sunar. Arka planda her bir alt boyutun erteleme üzerindeki etkisi hesaplanır ve sıralanır.

## 2. Mimari Yapı

### 2.1. Bileşen Hiyerarşisi

```mermaid
graph TD
    Page[H2Page.jsx] --> Navbar
    Page --> DataHook[useData Hook]
    Page --> Logic[Sub-Dimension Calculation]
    Page --> Chart[H2Regression.jsx]
    Chart --> RankingEngine[Threat Ranking Logic]
    Chart --> UI[ThreatBadge & CustomTooltip]
```

## 3. Algoritmik Detaylar

### 3.1. Alt Boyut Hesaplaması

Veri tabanında ham madde puanları (`do_1`, `do_2`...) bulunur. Alt boyut skorları istemci tarafında dinamik olarak hesaplanır.

**Alt Boyutlar ve Madde Aralıkları:**

- **Ego Sörfü:** 1-6
- **Bağımlılık:** 7-14
- **Erişilebilirlik:** 15-19
- **İçerik Yüklemesi:** 20-26
- **Referans:** 27-33

**Kod Mantığı (`src/components/hypothesis/H2Regression.jsx`):**

```javascript
function calculateSubDimensionScore(row, start, end) {
  const values = [];
  for (let i = start; i <= end; i++) {
    // Dinamik key erişimi: do_1, do_2...
    const value = row[`do_${i}`];
    if (isValid(value)) values.push(value);
  }
  // Ortalama skor döndür
  return values.reduce((a, b) => a + b, 0) / values.length;
}
```

### 3.2. Etki Gücü (Impact Score) Hesaplaması

Her bir alt boyutun akademik erteleme üzerindeki etkisi, **Pearson Korelasyon Katsayısı** kullanılarak hesaplanır ve 100 üzerinden normalize edilir.

1. Her öğrenci için 5 farklı alt boyut skoru hesaplanır.
2. Her alt boyut dizisi ile `total_akademik_erteleme` dizisi arasındaki korelasyon ($r$) bulunur.
3. **Sıralama:** Korelasyon katsayısı en yüksek olan alt boyut "1 Numaralı Tehdit" olarak belirlenir.

**Sıralama Mantığı:**

```javascript
const results = SUB_DIMENSIONS.map((dim) => {
  // Alt boyut skorlarını hesapla
  const xValues = data.map((row) =>
    calculateSubDimensionScore(row, dim.start, dim.end)
  );
  const yValues = data.map((row) => row.total_akademik_erteleme);

  // Korelasyonu bul
  const { r } = calculatePearsonCorrelation(xValues, yValues);

  return {
    ...dim,
    impactScore: (r * 100).toFixed(0), // % formatına çevir
    rValue: r,
  };
}).sort((a, b) => b.rValue - a.rValue); // Büyükten küçüğe sırala
```

## 4. Görselleştirme ve UX

- **Bar Chart:** Her alt boyutun etki gücünü gösteren dikey çubuk grafiği.
- **Renk Kodlaması:** Her alt boyut için özel bir renk (`accent-gold`, `accent-teal` vb.) tanımlanmıştır.
- **Threat Badge:** Sıralamada 1. olan öğeye "🔥 #1 TEHDİT" etiketi, ilk 3'e "Yüksek" etiketi otomatik eklenir.
- **Insight:** Her alt boyut için önceden tanımlanmış "İçgörü" ve "Tavsiye" metinleri, kullanıcının sonucuna göre dinamik gösterilir.

## 5. Teknik Kararlar

- **Neden Client-Side Hesaplama?** Alt boyut tanımları (hangi maddenin hangi boyuta girdiği) UI tarafında config olarak tutulmaktadır (`SUB_DIMENSIONS` sabiti). Bu sayede backend değişikliği yapmadan alt boyut yapısını değiştirmek mümkündür.
- **Performans:** 5 farklı korelasyon hesaplaması yapılmasına rağmen, veri seti boyutu (~400 satır) tarayıcı için ihmal edilebilir düzeydedir. Hesaplamalar `useMemo` ile önbelleğe alınır.

## 6. Geliştirme Notları

- `H2Page.jsx` içerisinde ayrıca genel bir regresyon analizi (tüm DO vs AE) yapan kod blokları da mevcuttur ancak asıl odak noktası `H2Regression.jsx` bileşenindeki alt boyut sıralamasıdır.
