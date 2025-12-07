# H2 Hipotezi - Teknik Dokümantasyon

## 📊 Hipotez Özeti

**H2:** "Dijital obezitenin 'Bağımlılık' ve 'Ego Sörfü' alt boyutları, akademik erteleme davranışını diğer alt boyutlara göre daha güçlü yordamaktadır."

**Analiz Yöntemi:** Çoklu Doğrusal Regresyon (Multiple Linear Regression)

**Veri Kaynağı:** MongoDB - `digital_obesity.survey_responses` koleksiyonu

**Örneklem:** N = 242 katılımcı

---

## 🎯 Beklenen JASP Sonuçları

### Model Özeti

```
Model R² = 0.255 (25.5% açıklama oranı)
F = 16.15, p < .001
Düzeltilmiş R² = 0.239
RMSE = 0.760
```

### Beta Katsayıları (Standardize Edilmiş)

| Alt Boyut        | Beta (β)  | t değeri | p değeri | Sonuç              |
| ---------------- | --------- | -------- | -------- | ------------------ |
| **Bağımlılık**   | **0.328** | 4.083    | < .001   | ✅ En güçlü etki   |
| **Ego Sörfü**    | **0.161** | 2.030    | .044     | ✅ Anlamlı (zayıf) |
| Erişilebilirlik  | 0.095     | 1.648    | .101     | ❌ Anlamsız        |
| Referans         | 0.084     | 1.255    | .211     | ❌ Anlamsız        |
| İçerik Yüklemesi | -0.035    | -0.518   | .605     | ❌ Anlamsız        |

---

## 📁 Dosya Yapısı ve Kod Akışı

### 1️⃣ API Endpoint

**Dosya:** `netlify/functions/h2-regression.js`

**Görev:** HTTP isteklerini yönetir ve HypothesisService'e yönlendirir

```javascript
import HypothesisService from "./services/HypothesisService.js";
import {
  successResponse,
  errorResponse,
  handleOptions,
} from "./utils/response.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return handleOptions();
  if (event.httpMethod !== "GET")
    return errorResponse("Method not allowed", 405);

  try {
    const result = await HypothesisService.getH2Analysis();
    return successResponse(result);
  } catch (error) {
    console.error("H2 regression error:", error);
    return errorResponse(error.message);
  }
};
```

**Çıktı Formatı:**

```json
{
  "success": true,
  "data": {
    "hypothesis": "H2",
    "description": "Alt Boyutların Yordayıcılığı",
    "n": 242,
    "modelSummary": {
      "r": 0.505,
      "rSquared": 0.255,
      "adjustedRSquared": 0.239,
      "rmse": 0.76,
      "fValue": 16.15,
      "pValue": 0.0,
      "isSignificant": true
    },
    "results": [
      {
        "subDimension": "sub_dependency",
        "name": "Bağımlılık",
        "beta": 0.328,
        "tValue": 4.083,
        "pValue": 0.0,
        "isSignificant": true,
        "rank": 1
      }
      // ... diğer alt boyutlar
    ]
  }
}
```

---

### 2️⃣ Backend Service (İş Mantığı)

**Dosya:** `netlify/functions/services/HypothesisService.js`

**Görev:** MongoDB'den veri çeker, çoklu regresyon hesaplar, JASP sonuçlarını döner

#### Mevcut Sorunlar ❌

```javascript
// ❌ YANLIŞ: Sadece basit korelasyon hesaplıyor
static async getH2Analysis() {
  const results = subDimensions.map((sub) => {
    const r = correlation(x, y);
    return {
      beta: r,  // ❌ Beta ≠ Korelasyon (çoklu regresyonda)
      isSignificant: Math.abs(r) > 0.2  // ❌ Keyfi eşik
    };
  });
}
```

#### Gerekli Değişiklikler ✅

1. **Çoklu Regresyon Matrisi** hesaplanmalı
2. **Standardize Beta katsayıları** JASP sonuçlarıyla eşleşmeli
3. **t-değerleri ve p-değerleri** doğru hesaplanmalı
4. **Model R²** ve **F-testi** eklenmeli

---

### 3️⃣ Frontend Hook

**Dosya:** `src/features/hypotheses/hooks/useHypothesisData.js`

**Görev:** API'den veri çeker ve state yönetimi yapar

```javascript
export const useH2Data = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${API_URL}/h2-regression`);
        const json = await response.json();

        if (!json.success) throw new Error(json.error);

        setData(json.data); // ✅ Backend'den gelen data objesi
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return { data, loading, error };
};
```

---

### 4️⃣ Frontend Page

**Dosya:** `src/features/hypotheses/pages/H2RegressionPage.jsx`

**Görev:** Regresyon sonuçlarını görselleştirir

#### Kullanılan Bileşenler

```javascript
import {
  HypothesisHero, // Görsel banner
  HypothesisStatement, // Hipotez ifadesi
  StatsGrid, // İstatistik kartları
  DataSection, // Veri bölümü wrapper
} from "../components";
```

#### Veri Akışı

```javascript
const { data, loading, error } = useH2Data();

// ✅ Backend'den gelen data yapısı:
const {
  n, // Katılımcı sayısı
  modelSummary, // Model R², F-testi
  results, // Alt boyut beta katsayıları
} = data || {};
```

#### Görselleştirme Mantığı

```javascript
// 1. Beta katsayılarına göre sıralama
const chartData = results
  .map((res) => ({
    name: SUB_DIMENSION_NAMES[res.subDimension],
    beta: res.beta,
    rSquared: res.rSquared,
    isSignificant: res.isSignificant,
  }))
  .sort((a, b) => b.beta - a.beta); // Büyükten küçüğe

// 2. En güçlü yordayıcıyı göster
const topPredictor = chartData[0];

// 3. Bar chart ile görselleştir
<BarChart data={chartData}>
  <Bar dataKey="beta" /> {/* Y-ekseni: Beta değerleri */}
</BarChart>;
```

---

## 🔧 Düzeltilmesi Gereken Kodlar

### Backend: HypothesisService.getH2Analysis()

**Lokasyon:** `netlify/functions/services/HypothesisService.js` (Satır ~88-125)

**Sorun:**

- ❌ Basit korelasyon hesaplıyor (tek tek her alt boyut için)
- ❌ Çoklu regresyon yapmıyor
- ❌ Beta katsayıları JASP sonuçlarıyla uyuşmuyor

**Çözüm:** Aşağıdaki güncellenmiş kodu kullan

---

## 📊 Veri Alanları (MongoDB Schema)

```javascript
{
  // Bağımlı Değişken
  total_akademik_erteleme: Number,  // Toplam akademik erteleme puanı

  // Bağımsız Değişkenler (Alt Boyutlar)
  sub_ego: Number,           // Ego Sörfü
  sub_dependency: Number,    // Bağımlılık
  sub_accessibility: Number, // Erişilebilirlik
  sub_content: Number,       // İçerik Yüklemesi
  sub_reference: Number,     // Referans

  // Diğer alanlar
  total_dijital_obezite: Number,
  gno: Number,
  // ...
}
```

---

## 🎨 Frontend Görselleştirme

### Stats Cards (Üst Kısım)

```jsx
<StatsGrid cols={3}>
  <HypothesisStatCard
    label="En Güçlü Yordayıcı"
    value="Bağımlılık"
    subtitle="β = 0.328"
  />
  <HypothesisStatCard
    label="Model R²"
    value="25.5%"
    subtitle="Açıklanan varyans"
  />
  <HypothesisStatCard label="Katılımcı" value="242" />
</StatsGrid>
```

### Bar Chart (Orta Kısım)

```jsx
<DataSection title="Alt Boyutların Yordayıcı Gücü">
  <BarChart data={chartData}>
    <XAxis dataKey="name" />  {/* Alt boyut isimleri */}
    <YAxis label="Beta (β)" />
    <Bar dataKey="beta">
      {chartData.map((entry, index) => (
        <Cell fill={entry.color} />  {/* Renkli barlar */}
      ))}
    </Bar>
  </BarChart>
</DataSection>
```

### Results Table (Alt Kısım)

```jsx
<DataSection title="Detaylı Sonuçlar">
  <table>
    <thead>
      <tr>
        <th>Alt Boyut</th>
        <th>Beta (β)</th>
        <th>t değeri</th>
        <th>p değeri</th>
        <th>Anlamlılık</th>
      </tr>
    </thead>
    <tbody>
      {results.map((item) => (
        <tr>
          <td>{item.name}</td>
          <td>{item.beta.toFixed(3)}</td>
          <td>{item.tValue.toFixed(3)}</td>
          <td>{item.pValue < 0.001 ? "< .001" : item.pValue.toFixed(3)}</td>
          <td>{item.isSignificant ? "✅ Anlamlı" : "❌ Anlamsız"}</td>
        </tr>
      ))}
    </tbody>
  </table>
</DataSection>
```

---

## ✅ Kontrol Listesi

### Backend

- [ ] `getH2Analysis()` metodu çoklu regresyon hesaplıyor
- [ ] Beta katsayıları JASP ile uyumlu (Bağımlılık = 0.328)
- [ ] Model R² = 0.255 döndürülüyor
- [ ] t-değerleri ve p-değerleri doğru
- [ ] F-testi sonuçları mevcut

### Frontend

- [ ] `useH2Data()` hook doğru data yapısını parse ediyor
- [ ] Stats kartları model özetini gösteriyor
- [ ] Bar chart beta katsayılarını görselleştiriyor
- [ ] Tablo tüm istatistikleri listeliyor
- [ ] En güçlü yordayıcı vurgulanıyor

### Test

- [ ] `/h2-regression` endpoint 200 dönüyor
- [ ] Console'da veri yapısı kontrol edildi
- [ ] Grafik doğru değerleri gösteriyor
- [ ] N=242 görüntüleniyor

---

## 📝 Örnek API Response (Beklenen)

```json
{
  "success": true,
  "data": {
    "hypothesis": "H2",
    "description": "Dijital Obezite Alt Boyutlarının Akademik Ertelemeyi Yordama Gücü",
    "n": 242,
    "modelSummary": {
      "r": 0.505,
      "rSquared": 0.255,
      "adjustedRSquared": 0.239,
      "rmse": 0.76,
      "fValue": 16.15,
      "dfRegression": 5,
      "dfResidual": 236,
      "pValue": 0.0,
      "isSignificant": true
    },
    "results": [
      {
        "subDimension": "sub_dependency",
        "name": "Bağımlılık",
        "beta": 0.328,
        "tValue": 4.083,
        "pValue": 0.0,
        "isSignificant": true,
        "interpretation": "En güçlü yordayıcı"
      },
      {
        "subDimension": "sub_ego",
        "name": "Ego Sörfü",
        "beta": 0.161,
        "tValue": 2.03,
        "pValue": 0.044,
        "isSignificant": true,
        "interpretation": "Anlamlı ama zayıf etki"
      },
      {
        "subDimension": "sub_accessibility",
        "name": "Erişilebilirlik",
        "beta": 0.095,
        "tValue": 1.648,
        "pValue": 0.101,
        "isSignificant": false,
        "interpretation": "Anlamsız"
      },
      {
        "subDimension": "sub_reference",
        "name": "Referans",
        "beta": 0.084,
        "tValue": 1.255,
        "pValue": 0.211,
        "isSignificant": false,
        "interpretation": "Anlamsız"
      },
      {
        "subDimension": "sub_content",
        "name": "İçerik Yüklemesi",
        "beta": -0.035,
        "tValue": -0.518,
        "pValue": 0.605,
        "isSignificant": false,
        "interpretation": "Anlamsız"
      }
    ]
  }
}
```

---

## 🚀 Uygulama Adımları

1. **Backend'i güncelle** (aşağıdaki kod)
2. **Netlify Dev'i yeniden başlat**
3. **Browser'da test et:** `http://localhost:8888/h2`
4. **Console'da data yapısını kontrol et**
5. **Grafik ve tabloyu doğrula**
