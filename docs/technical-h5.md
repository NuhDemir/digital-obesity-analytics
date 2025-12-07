# H5: Eşik Analizi (Threshold) - Teknik Dokümantasyon

**Yazar:** Senior Frontend Architect  
**Tarih:** 6 Aralık 2025  
**Durum:** Production Ready

## 1. Genel Bakış

H5 modülü, **"Ekran süresinin akademik erteleme üzerindeki etkisinin doğrusal olmadığını (non-linear) ve belirli bir saatten sonra (Kırılma Noktası) etkinin sertleştiğini"** test eder.

Amaç, öğrencilere "Günde X saatten fazlası tehlikeli" diyebilecek somut bir veri sunmaktır.

## 2. Mimari Yapı

### 2.1. Bileşen Hiyerarşisi

```mermaid
graph TD
    Page[H5Page.jsx] --> Navbar
    Page --> DataHook[useData Hook]
    Page --> Binning[Time Grouping Logic]
    Page --> Chart[ComposedChart (Bar + Line)]
```

## 3. Algoritmik Detaylar

### 3.1. Zaman Gruplaması (Time Binning)

Sürekli bir değişken olan `ekran_suresi_saat`, analiz için kategorik aralıklara dönüştürülür.

**Gruplar:**

1. **0-2 Saat:** Güvenli Bölge
2. **2-4 Saat:** Dikkat Bölgesi
3. **4-6 Saat:** Risk Bölgesi
4. **6+ Saat:** Tehlike Bölgesi

**Kod Mantığı (`src/pages/H5Page.jsx`):**

```javascript
const groups = {
  "0-2 Saat": [],
  "2-4 Saat": [],
  "4-6 Saat": [],
  "6+ Saat": [],
};

data.forEach((row) => {
  const time = row.ekran_suresi_saat;
  if (time < 2) groups["0-2 Saat"].push(row);
  else if (time < 4) groups["2-4 Saat"].push(row);
  else if (time < 6) groups["4-6 Saat"].push(row);
  else groups["6+ Saat"].push(row);
});
```

### 3.2. Kırılma Noktası Analizi

Her grubun ortalama Akademik Erteleme skoru hesaplanır ve bir çizgi grafiği ile trend izlenir.

- Eğer trend düz bir çizgi ise (Lineer) $\rightarrow$ Eşik etkisi yok.
- Eğer trend bir noktada aniden yükseliyorsa (Örn: 4-6 saat arasında) $\rightarrow$ **Eşik Etkisi Var.**

## 4. Görselleştirme

- **Composed Chart:** `recharts` kullanılarak Bar Chart (sütunlar) ve Line Chart (trend çizgisi) birleştirilmiştir.
  - **Bar:** Her gruptaki öğrenci sayısını veya ortalama DO skorunu gösterir.
  - **Line:** Ortalama Akademik Erteleme skorunu gösterir.
- **Renk Kodlaması:** Gruplar "Yeşil"den "Kırmızı"ya giden bir renk skalası (Traffic Light) ile görselleştirilir.

## 5. Teknik Kararlar

- **Outlier Yönetimi:** 12 saat üzeri gibi ekstrem ekran süreleri "6+ Saat" grubuna dahil edilerek analizin bozulması engellenmiştir.
- **Veri Yoğunluğu:** Her grupta istatistiksel olarak anlamlı sonuç üretecek kadar (n > 10) veri olup olmadığı kontrol edilir.

## 6. Kullanıcı Deneyimi (UX)

Bu sayfa, kullanıcıya "Sen hangi gruptasın?" sorusunu sorarak kişisel bir farkındalık yaratmayı hedefler. Grafikler teknik detaydan ziyade "Tehlike Sınırı"nı vurgular.
