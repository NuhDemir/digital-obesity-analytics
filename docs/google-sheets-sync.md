# Google Sheets → MongoDB Senkronizasyon Rehberi

Bu doküman, Google Sheets'teki anket verilerinin MongoDB'ye otomatik olarak senkronize edilmesi için gerekli adımları açıklar.

## 📋 Genel Bakış

3 farklı senkronizasyon yöntemi mevcuttur:

| Yöntem | Otomatik | Kullanım |
|--------|----------|----------|
| Manuel Script | ❌ | `node server/scripts/syncGoogleSheets.js` |
| Netlify Webhook | ✅ | `/.netlify/functions/sync-sheets` |
| Google Apps Script | ✅ | Her form yanıtında tetiklenir |

---

## 🔧 Yöntem 1: Manuel Sync Script

### Kurulum

1. `.env` dosyasında MongoDB URI'nin tanımlı olduğundan emin olun:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
```

2. Script'i çalıştırın:
```bash
node server/scripts/syncGoogleSheets.js
```

### Çıktı
```
============================================================
🔄 GOOGLE SHEETS → MONGODB SYNC
============================================================
📅 Tarih: 04.12.2024, 15:30:00

✓ MongoDB bağlantısı başarılı
📊 Google Sheets'ten veri çekiliyor...
   ✓ 45 sütun bulundu
   ✓ 143 satır veri bulundu
📊 Mevcut MongoDB kayıt sayısı: 140
📊 Google Sheets kayıt sayısı: 143

============================================================
📈 SENKRONIZASYON SONUCU
============================================================
✓ Yeni eklenen: 3
✓ Güncellenen: 0
✗ Hatalı: 0
📊 Toplam kayıt: 143

✓ Senkronizasyon tamamlandı!
```

### Periyodik Çalıştırma (Windows Task Scheduler)

1. Task Scheduler'ı açın
2. "Create Basic Task" seçin
3. Tetikleyici: Daily / Hourly
4. Action: Start a program
5. Program: `node`
6. Arguments: `server/scripts/syncGoogleSheets.js`
7. Start in: `D:\4.sınıf\Araştırma Yöntemleri\Dashboard\digital-obesity-analytics`

---

## 🌐 Yöntem 2: Netlify Webhook

### Endpoint
```
https://YOUR-SITE.netlify.app/.netlify/functions/sync-sheets
```

### Güvenlik (Opsiyonel)
`.env` veya Netlify dashboard'da `SYNC_SECRET` tanımlayın:
```env
SYNC_SECRET=your-secret-key-here
```

Ardından endpoint'i şu şekilde çağırın:
```
/.netlify/functions/sync-sheets?secret=your-secret-key-here
```

### Test
```bash
curl -X POST https://YOUR-SITE.netlify.app/.netlify/functions/sync-sheets
```

### Response
```json
{
  "success": true,
  "message": "Senkronizasyon tamamlandı",
  "stats": {
    "sheetsRecords": 143,
    "newRecords": 3,
    "updatedRecords": 0,
    "errors": 0,
    "totalInDB": 143
  },
  "timestamp": "2024-12-04T12:30:00.000Z"
}
```

---

## ⚡ Yöntem 3: Google Apps Script (Otomatik Tetikleme)

Bu yöntem, her yeni form yanıtı geldiğinde otomatik olarak MongoDB'yi günceller.

### Adım 1: Google Sheets'i Açın
1. [Spreadsheet'inizi](https://docs.google.com/spreadsheets/d/1OGyYbXNc3nWkFdL-p2ePfOZWGH_GNXl_E0EYKAKOa-E/edit) açın
2. Menüden **Extensions → Apps Script** seçin

### Adım 2: Apps Script Kodu
Açılan editöre aşağıdaki kodu yapıştırın:

```javascript
/**
 * Google Sheets → MongoDB Webhook Trigger
 * Her yeni form yanıtında Netlify function'ı tetikler
 */

// Netlify function URL'nizi buraya yazın
const WEBHOOK_URL = 'https://YOUR-SITE.netlify.app/.netlify/functions/sync-sheets';

// Opsiyonel: Güvenlik anahtarı
const SYNC_SECRET = 'your-secret-key-here';

/**
 * Form yanıtı geldiğinde tetiklenir
 */
function onFormSubmit(e) {
  try {
    const url = SYNC_SECRET 
      ? `${WEBHOOK_URL}?secret=${SYNC_SECRET}` 
      : WEBHOOK_URL;
    
    const options = {
      method: 'POST',
      muteHttpExceptions: true,
      headers: {
        'Content-Type': 'application/json'
      }
    };
    
    const response = UrlFetchApp.fetch(url, options);
    const result = JSON.parse(response.getContentText());
    
    console.log('Sync result:', result);
    
    if (!result.success) {
      // Hata durumunda e-posta gönder (opsiyonel)
      // MailApp.sendEmail('your@email.com', 'Sync Error', result.error);
    }
  } catch (error) {
    console.error('Webhook error:', error);
  }
}

/**
 * Manuel tetikleme için
 */
function manualSync() {
  onFormSubmit(null);
}

/**
 * Trigger'ı otomatik kurar
 */
function setupTrigger() {
  // Mevcut trigger'ları temizle
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => {
    if (trigger.getHandlerFunction() === 'onFormSubmit') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
  
  // Yeni trigger oluştur
  ScriptApp.newTrigger('onFormSubmit')
    .forSpreadsheet(SpreadsheetApp.getActive())
    .onFormSubmit()
    .create();
  
  console.log('✓ Trigger başarıyla kuruldu!');
}
```

### Adım 3: Trigger'ı Kur
1. `setupTrigger` fonksiyonunu seçin
2. ▶️ Run butonuna tıklayın
3. İzin isteğini onaylayın

### Adım 4: Test
1. Google Form'a bir test yanıtı gönderin
2. Apps Script'te **Executions** sekmesini kontrol edin
3. MongoDB'deki veriyi doğrulayın

---

## 🔒 Google Sheets Paylaşım Ayarları

Sync script'in çalışması için spreadsheet'in **public** olarak paylaşılması gerekir:

1. Spreadsheet'i açın
2. **Share** butonuna tıklayın
3. **General access** → **Anyone with the link** seçin
4. Role: **Viewer** yeterli
5. **Done** tıklayın

---

## 🐛 Sorun Giderme

### "Spreadsheet erişim hatası"
- Spreadsheet'in public paylaşıldığından emin olun
- `SPREADSHEET_ID` değişkeninin doğru olduğunu kontrol edin

### "SHEET_NAME bulunamadı"
- Google Sheets'teki sayfa adını kontrol edin (genelde "Form Yanıtları 1")
- Türkçe karakterler sorun çıkarabilir, İngilizce isim deneyin

### "MongoDB bağlantı hatası"
- `MONGODB_URI` environment variable'ının tanımlı olduğundan emin olun
- IP whitelist ayarlarını kontrol edin (0.0.0.0/0 for Netlify)

### "Veri eşleşmiyor"
- Google Forms soru başlıkları değişmiş olabilir
- `syncGoogleSheets.js` içindeki `COLUMN_MAPPING` objesini güncelleyin

---

## 📊 Veri Akışı Diyagramı

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Google Forms   │────▶│  Google Sheets  │────▶│    MongoDB      │
│   (Kullanıcı)   │     │  (Spreadsheet)  │     │   (Database)    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                              │                        │
                              │  CSV Export            │
                              ▼                        ▼
                        ┌─────────────────┐     ┌─────────────────┐
                        │  Sync Script    │     │   React App     │
                        │  (Node.js)      │     │  (Dashboard)    │
                        └─────────────────┘     └─────────────────┘
```

---

## ✅ Kontrol Listesi

- [ ] Google Sheets public olarak paylaşıldı
- [ ] `SPREADSHEET_ID` doğru tanımlandı
- [ ] `SHEET_NAME` doğru sayfa adını içeriyor
- [ ] `MONGODB_URI` environment variable tanımlı
- [ ] MongoDB IP whitelist ayarlandı
- [ ] (Opsiyonel) Apps Script trigger kuruldu
- [ ] (Opsiyonel) `SYNC_SECRET` güvenlik anahtarı tanımlandı
