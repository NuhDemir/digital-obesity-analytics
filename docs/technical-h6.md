# H6: Moderasyon Analizi (FoMO) - Teknik Dokümantasyon

**Yazar:** Senior Frontend Architect  
**Tarih:** 6 Aralık 2025  
**Durum:** Production Ready

## 1. Genel Bakış

H6 modülü, **"FoMO (Gelişmeleri Kaçırma Korkusu) düzeyinin, dijital obezite ile akademik erteleme arasındaki ilişkiyi güçlendirip güçlendirmediğini (Moderatör Etkisi)"** test eder.

Bu analiz için **Split-Sample Correlation** yöntemi kullanılır: Veri seti FoMO düzeyine göre ikiye bölünür ve her iki gruptaki korelasyon katsayıları karşılaştırılır.

## 2. Mimari Yapı

### 2.1. Bileşen Hiyerarşisi

```mermaid
graph TD
    Page[H6Page.jsx] --> Navbar
    Page --> DataHook[useData Hook]
    Page --> Moderator[H6Moderation.jsx]
    Moderator --> SplitLogic[Group Splitting]
    Moderator --> MathEngine[Correlation Comparison]
    Moderator --> UI[StrengthGauge & Insight]
```

## 3. Algoritmik Detaylar

### 3.1. Grup Bölme (Splitting)

Veri seti, `fomo_group` alanına göre iki ana kümeye ayrılır. Bu alan ETL sürecinde (backend) hesaplanmıştır.

- **Grup 1:** Düşük FoMO (Rahat Kullanıcılar)
- **Grup 2:** Yüksek FoMO (Kaygılı Kullanıcılar)

**Kod Mantığı (`src/components/hypothesis/H6Moderation.jsx`):**

```javascript
const lowFomoData = data.filter((d) => d.fomo_group === "Düşük FoMO (Rahat)");
const highFomoData = data.filter(
  (d) => d.fomo_group === "Yüksek FoMO (Kaygılı)"
);
```

### 3.2. Korelasyon Karşılaştırması (Fisher's Z Benzeri Mantık)

Her iki grup için ayrı ayrı Dijital Obezite - Akademik Erteleme korelasyonu ($r$) hesaplanır.

- $r_{low}$: Düşük FoMO grubundaki ilişki gücü.
- $r_{high}$: Yüksek FoMO grubundaki ilişki gücü.

**Moderasyon Kriteri:**
Eğer $r_{high} > r_{low}$ ve aradaki fark belirginse (diff > 0.1), FoMO'nun ilişkiyi güçlendirdiği (modere ettiği) sonucuna varılır.

```javascript
const diff = highFomo.r - lowFomo.r;
const isModerated = highFomo.r > lowFomo.r && diff > 0.1;
```

## 4. Görselleştirme

- **Strength Gauge (Güç Göstergesi):** Her iki grubun korelasyon katsayısını yüzde (%) cinsinden gösteren, doluluk oranı değişen barlar.
  - Düşük FoMO: Teal/Mavi tonları (Sakin)
  - Yüksek FoMO: Kırmızı/Turuncu tonları (Yoğun)
- **Split View:** Ekran ikiye bölünerek sol tarafta "Rahat Kullanıcılar", sağ tarafta "Kaygılı Kullanıcılar"ın istatistikleri karşılaştırmalı sunulur.

## 5. Teknik Kararlar

- **Neden Interaction Term Değil?** Klasik regresyonda moderasyon analizi için "Interaction Term" ($X \times M$) kullanılır. Ancak bunu görselleştirmek ve son kullanıcıya anlatmak zordur. Bu nedenle, daha anlaşılır olan **Grup Karşılaştırması** yöntemi seçilmiştir.
- **Duyarlılık:** Analiz, her grupta en az 10 veri noktası olmasını şart koşar (`n < 10` ise analiz çalışmaz), böylece yanıltıcı sonuçlar engellenir.

## 6. Sonuç Yorumlama

Eğer hipotez desteklenirse, şu mesaj verilir:
_"FoMO, dijital alışkanlıkların zararlarını artırıyor. Kaygılı bireylerde telefon kullanımı ertelemeyi, rahat kullanıcılara göre çok daha sert tetikliyor."_
