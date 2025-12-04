# 🧠 Digital Obesity Analytics

**Dijital Obezite ve Akademik Erteleme İlişkisi Araştırması — Dashboard**

Bu proje, Google Forms'tan toplanan araştırma verilerini temizlemek, analiz etmek ve görselleştirmek için hazırlanmış bir React + Vite dashboard'udur. Netlify üzerinde kolayca yayınlanabilir.

---

## 📁 Dosya Yapısı

```
digital-obesity-analytics/
├── public/
│   └── data.csv              # Google Forms CSV çıktısı
├── src/
│   ├── components/
│   │   ├── PieChart.js       # Kategorik dağılım grafikleri
│   │   └── Heatmap.js        # Likert ısı haritası
│   ├── utils/
│   │   └── dataCleaner.js    # 🔥 ANA MODÜL: Veri temizleme & ters kodlama
│   ├── App.jsx               # Dashboard ana bileşeni
│   ├── main.jsx              # React giriş noktası
│   └── styles.css            # Stil dosyası
├── index.html
├── vite.config.js
├── netlify.toml              # Netlify yapılandırması
├── package.json
└── README.md
```

---

## 🔥 dataCleaner.js — En Önemli Dosya

`src/utils/dataCleaner.js` modülü şu işlemleri otomatik yapar:

### 1. Likert Metin → Sayı Dönüşümü

```
"Kesinlikle Katılmıyorum" → 1
"Katılmıyorum"           → 2
"Kararsızım"             → 3
"Katılıyorum"            → 4
"Kesinlikle Katılıyorum" → 5
```

### 2. Dikkat Kontrolü (Attention Check)

- `"Lütfen bu madde için 'Katılıyorum' seçeneğini işaretleyiniz."` sorusunu bulur
- **"Katılıyorum" (4) dışında cevap verenler otomatik filtrelenir**
- Bu sütun final veriden çıkarılır

### 3. Ters Kodlama (Reverse Coding)

Aşağıdaki maddeler için `YeniDeğer = 6 - EskiDeğer` formülü uygulanır:

**Dijital Obezite Ters Maddeleri:**

- "Dijital medya...kişiyi günlük hayattan uzaklaştırmadan kullanılmalıdır."
- "...vakit geçirmediğimde mutlu hissederim."
- "İnternete erişemezsem...huzursuz hissetmem."
- "Dijital cihazların şarjı bittiğinde endişelenmem."
- "Boş vaktimi...geçirmekten hoşlanmam."
- "...giderek daha az içerik tüketiyorum."

**Akademik Erteleme Ters Maddesi:**

- "Akademik görevlere ne kadar zaman ayıracağımı önceden planlarım."

### 4. PSQI Uyku Kalitesi

```
"Çok iyi"      → 1
"Oldukça iyi"  → 2
"Oldukça kötü" → 3
"Çok kötü"     → 4
```

(Yüksek skor = Kötü uyku kalitesi)

### 5. Kısa Değişken Adları

Uzun soru metinleri JASP/SPSS için uygun kodlara dönüştürülür:

- `dijital_obezite_1` ... `dijital_obezite_24`
- `erteleme_1` ... `erteleme_12`
- `psqi_*`, `demografik_*`

### 6. Toplam Skorlar

- `total_dijital_obezite_score` — Tüm dijital obezite maddelerinin toplamı
- `total_erteleme_score` — Tüm erteleme maddelerinin toplamı

---

## 🚀 Kurulum & Çalıştırma

### Gereksinimler

- Node.js 18+
- npm veya yarn

### Kurulum

```bash
npm install
```

### Geliştirme Sunucusu

```bash
npm run dev
```

Tarayıcıda: `http://localhost:5173`

### Production Build

```bash
npm run build
```

---

## ☁️ Netlify Deploy

### Yöntem 1: Git Entegrasyonu

1. GitHub'a push edin
2. Netlify → "Add new site" → "Import an existing project"
3. Repository'yi bağlayın
4. Build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Deploy!

### Yöntem 2: Manuel Upload

```bash
npm run build
```

`dist/` klasörünü Netlify'e sürükle-bırak yapın.

---

## 📊 Veri Kullanımı

1. Google Forms'tan yanıtları CSV olarak indirin
2. `public/data.csv` olarak kaydedin (veya mevcut dosyayı değiştirin)
3. Dashboard otomatik olarak veriyi yükleyecek ve temizleyecektir

**Not:** Mevcut dosyanız farklı isimde ise (`Dijital Alışkanlıklar...csv` gibi), `App.jsx` içinde `fetch` URL'ini güncelleyin veya dosyayı `data.csv` olarak yeniden adlandırın.

---

## 📈 Grafikler

- **Pie Chart:** Kategorik değişkenlere göre skor dağılımı (cinsiyet vb.)
- **Heatmap:** Likert yanıtlarının ısı haritası görselleştirmesi
- **Özet Tablo:** Ortalama, min, max istatistikleri

---

## 🔧 Özelleştirme

### Yeni Soru Eklemek

`dataCleaner.js` içindeki `QUESTION_TO_SHORT_CODE` objesine yeni eşleştirme ekleyin.

### Farklı Ölçek (örn. 7'li Likert)

`LIKERT_MAP` ve `reverseCode()` fonksiyonunu güncelleyin.

### Yeni Grafik Eklemek

`src/components/` altına yeni bileşen ekleyin ve `App.jsx`'e import edin.

---

## 📝 Lisans

MIT

---

## 👥 Katkıda Bulunanlar

- Araştırma Ekibi
