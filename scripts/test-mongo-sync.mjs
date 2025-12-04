/**
 * Test Script: Yerel CSV'den MongoDB'ye Senkronizasyon
 *
 * Bu script yerel CSV dosyasını okuyarak MongoDB'ye kayıt yapar.
 * Doğru header yapısını kullanır ve multiline CSV desteği sağlar.
 */

import { MongoClient } from "mongodb";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// .env dosyasını yükle
dotenv.config({ path: path.join(__dirname, "../.env") });

// MongoDB bağlantı bilgisi
const MONGODB_URI = process.env.MONGODB_URI;

// ============================================================================
// PII ALANLARI - Atlanacaklar (GDPR/KVKK)
// ============================================================================
const PII_PATTERNS = [
  /zaman damgası/i,
  /timestamp/i,
  /ad\s*soyad/i,
  /e-posta/i,
  /email/i,
  /gönüllü olarak katıldığımı/i,
  /onay/i,
  /kabul ediyorum/i,
];

function isPIIColumn(header) {
  return PII_PATTERNS.some((pattern) => pattern.test(header));
}

// ============================================================================
// LİKERT METİN -> SAYI DÖNÜŞÜMÜ
// ============================================================================
const LIKERT_TEXT_MAP = {
  "kesinlikle katılmıyorum": 1,
  katılmıyorum: 2,
  kararsızım: 3,
  katılıyorum: 4,
  "kesinlikle katılıyorum": 5,
};

function parseLikertText(value) {
  if (!value) return null;
  const str = String(value).trim();

  // Zaten sayı mı?
  const num = parseInt(str);
  if (!isNaN(num) && num >= 1 && num <= 5) return num;

  // Metin ise dönüştür
  const normalized = str.toLowerCase().trim();
  for (const [text, val] of Object.entries(LIKERT_TEXT_MAP)) {
    if (normalized.includes(text) || normalized === text) {
      return val;
    }
  }
  return null;
}

// ============================================================================
// TERS KODLAMA - Olumlu/Olumsuz madde dengeleme
// ============================================================================
// Dijital Obezite ters maddeler (1-indexed)
// 18: "günlük hayattan uzaklaştırmadan kullanılmalıdır"
// 19: "vakit geçirmediğimde mutlu hissederim"
// 23: "erişemezsem huzursuz hissetmem"
// 24: "şarjı bittiğinde endişelenmem"
// 27: "boş vaktimi... geçirmekten hoşlanmam"
// 30: "giderek daha az içerik tüketiyorum"
const DO_REVERSE_ITEMS = [18, 19, 23, 24, 27, 30];

// Akademik Erteleme ters madde (1-indexed)
// 19: "önceden planlarım"
const AE_REVERSE_ITEMS = [19];

function applyReverseCoding(value) {
  if (value === null || value === undefined) return null;
  return 6 - value; // 5->1, 4->2, 3->3, 2->4, 1->5
}

// ============================================================================
// CSV PARSE FONKSİYONU - Multiline ve Quoted değerler için
// ============================================================================
function parseCSV(csvText) {
  const rows = [];
  let currentRow = [];
  let currentCell = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        currentCell += '"';
        i++;
      } else {
        // Toggle quote mode
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      currentRow.push(currentCell.trim());
      currentCell = "";
    } else if (
      (char === "\n" || (char === "\r" && nextChar === "\n")) &&
      !inQuotes
    ) {
      // End of row
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell !== "")) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = "";
      if (char === "\r") i++; // Skip \n after \r
    } else if (char !== "\r") {
      currentCell += char;
    }
  }

  // Son satır
  if (currentCell || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((cell) => cell !== "")) {
      rows.push(currentRow);
    }
  }

  return rows;
}

// ============================================================================
// YARDIMCI FONKSİYONLAR
// ============================================================================
function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const str = String(value).trim();
  if (str === "" || /^(NA|N\/A|null|undefined|-|yok|Bilmiyorum)$/i.test(str)) {
    return null;
  }
  const normalized = str.replace(",", ".");
  const num = parseFloat(normalized);
  return isNaN(num) ? null : num;
}

function parseEkranSuresi(value) {
  if (!value) return null;
  const str = String(value).trim();
  const match = str.match(/(\d+):(\d+)/);
  if (match) {
    const hours = parseInt(match[1]);
    const minutes = parseInt(match[2]);
    return Math.round((hours + minutes / 60) * 100) / 100;
  }
  return toNumber(str);
}

function parseCinsiyet(value) {
  const str = String(value).trim();
  if (str === "1") return { num: 1, label: "Kadın" };
  if (str === "2") return { num: 2, label: "Erkek" };
  if (
    str.toLowerCase().includes("kadın") ||
    str.toLowerCase().includes("kadin")
  ) {
    return { num: 1, label: "Kadın" };
  }
  if (str.toLowerCase().includes("erkek")) {
    return { num: 2, label: "Erkek" };
  }
  return { num: null, label: null };
}

function parseSinif(value) {
  const str = String(value).trim();
  const num = parseInt(str);
  if (!isNaN(num) && num >= 1 && num <= 6) return num;
  return null;
}

// PSQI Uyku Kalitesi - Yüksek = Kötü
function parseUykuKalitesi(value) {
  if (!value) return null;
  const str = String(value).trim().toLowerCase();

  const mapping = {
    "çok iyi": 1,
    "cok iyi": 1,
    "oldukça iyi": 2,
    "oldukca iyi": 2,
    "oldukça kötü": 3,
    "oldukca kotu": 3,
    "çok kötü": 4,
    "cok kotu": 4,
  };

  for (const [key, val] of Object.entries(mapping)) {
    if (str.includes(key)) return val;
  }
  return toNumber(value);
}

// ============================================================================
// HEADER ANALİZİ - Kolon tipini belirle
// ============================================================================
function detectColumnType(header, index) {
  if (!header) return { type: "unknown", field: null };
  const h = header.trim();

  // PII kontrolü
  if (isPIIColumn(h)) {
    return { type: "skip", field: null };
  }

  // Demografik alanlar
  if (h === "Cinsiyet") {
    return { type: "demographic", field: "Cinsiyet" };
  }
  if (h === "Yaş") {
    return { type: "demographic", field: "Yas" };
  }
  if (h === "Sınıf") {
    return { type: "demographic", field: "Sinif" };
  }
  if (h.includes("Genel Not Ortalaması") || h.includes("AGNO")) {
    return { type: "demographic", field: "GNO" };
  }

  // Ekran süresi
  if (
    h.includes("Ekran Süresi") ||
    h.includes("Dijital Denge") ||
    h.includes("Son 7 gün")
  ) {
    return { type: "screen_time", field: "Ekran_Suresi" };
  }

  // Dijital Obezite Ölçeği
  if (h.includes("Dijital Obezite Ölçeği")) {
    // Dikkat kontrolü sorusu
    if (h.includes("Katılıyorum") && h.includes("işaretleyiniz")) {
      return { type: "attention_check", field: "Dikkat_Kontrolu" };
    }
    return { type: "digital_obesity", field: null };
  }

  // Sorumsuzluk (Akademik Erteleme) Ölçeği
  if (h.includes("Sorumsuzluk Ölçeği")) {
    return { type: "academic_procrastination", field: null };
  }

  // Uyku soruları
  if (h.includes("ne zaman yattınız")) {
    return { type: "sleep", field: "Uyku_Yatis" };
  }
  if (h.includes("uykuya dalmanız")) {
    return { type: "sleep", field: "Uyku_Dalma_Suresi" };
  }
  if (h.includes("ne zaman kalktınız")) {
    return { type: "sleep", field: "Uyku_Kalkis" };
  }
  if (h.includes("kaç saat gerçekten uyudunuz")) {
    return { type: "sleep", field: "Uyku_Suresi" };
  }
  if (h.includes("uyku kalitenizi")) {
    return { type: "sleep", field: "Uyku_Kalitesi" };
  }

  return { type: "unknown", field: null };
}

// ============================================================================
// ANA FONKSİYON
// ============================================================================
async function syncToMongoDB() {
  console.log("🚀 MongoDB Sync Test Başlıyor...\n");

  // MongoDB URI kontrolü
  if (!MONGODB_URI) {
    console.error("❌ MONGODB_URI bulunamadı! .env dosyasını kontrol edin.");
    return;
  }

  // CSV dosyasını oku
  const csvPath = path.join(
    __dirname,
    "../public/assets/Dijital Alışkanlıklar ve Akademik Yaşam Araştırması  (Yanıtlar) - Form Yanıtları 1.csv"
  );

  if (!fs.existsSync(csvPath)) {
    console.error("❌ CSV dosyası bulunamadı:", csvPath);
    return;
  }

  const csvText = fs.readFileSync(csvPath, "utf8");
  const rows = parseCSV(csvText);

  console.log(`📄 Toplam satır: ${rows.length}`);

  if (rows.length < 2) {
    console.error("❌ Yeterli veri yok!");
    return;
  }

  // Header analizi
  const headerRow = rows[0];
  console.log(`📊 Toplam kolon: ${headerRow.length}\n`);

  const columnInfo = [];
  let doIndex = 1;
  let aeIndex = 1;

  console.log("📋 Kolon Analizi:");
  console.log("─".repeat(80));

  for (let i = 0; i < headerRow.length; i++) {
    const header = headerRow[i];
    const detected = detectColumnType(header, i);

    if (detected.type === "digital_obesity") {
      detected.field = `DO_${doIndex}`;
      detected.itemIndex = doIndex;
      doIndex++;
    } else if (detected.type === "academic_procrastination") {
      detected.field = `AE_${aeIndex}`;
      detected.itemIndex = aeIndex;
      aeIndex++;
    }

    columnInfo.push(detected);

    // Önemli alanları göster
    if (detected.type !== "unknown" && detected.type !== "skip") {
      const shortHeader =
        header.length > 60 ? header.substring(0, 57) + "..." : header;
      console.log(
        `  [${i}] ${detected.type}: ${detected.field} <- "${shortHeader}"`
      );
    }
  }

  const doCount = doIndex - 1;
  const aeCount = aeIndex - 1;

  console.log("─".repeat(80));
  console.log(`\n📈 Özet:`);
  console.log(`   • Dijital Obezite maddeleri: ${doCount}`);
  console.log(`   • Akademik Erteleme maddeleri: ${aeCount}`);
  console.log(
    `   • Dikkat kontrolü: ${
      columnInfo.some((c) => c.type === "attention_check") ? "✅ Var" : "❌ Yok"
    }`
  );

  // Dikkat kontrolü yoksa devam etme
  if (doCount === 0) {
    console.error(
      "\n❌ Dijital Obezite maddeleri bulunamadı! CSV formatını kontrol edin."
    );
    console.log("\nİlk 5 header:");
    headerRow
      .slice(0, 5)
      .forEach((h, i) => console.log(`  ${i}: ${h.substring(0, 80)}`));
    return;
  }

  // MongoDB'ye bağlan
  console.log("\n🔗 MongoDB'ye bağlanılıyor...");
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log("✅ MongoDB bağlantısı başarılı");

    const db = client.db("digital_obesity");
    const collection = db.collection("surveyresponses");

    // Mevcut kayıtları sil
    const deleteResult = await collection.deleteMany({});
    console.log(`🗑️  ${deleteResult.deletedCount} eski kayıt silindi`);

    // Verileri işle
    let insertedCount = 0;
    let skippedAttention = 0;
    let skippedInvalid = 0;

    console.log("\n📤 Veriler işleniyor...\n");

    for (let i = 1; i < rows.length; i++) {
      const values = rows[i];
      const record = {};

      // Önce tüm değerleri kaydet
      for (let j = 0; j < columnInfo.length; j++) {
        const col = columnInfo[j];
        if (col.type !== "skip" && col.field) {
          record[col.field] = values[j] || "";
        }
      }

      // Dikkat kontrolü - "Katılıyorum" (4) olmalı
      const dikkatKontrolRaw = record["Dikkat_Kontrolu"];
      const dikkatKontrol = parseLikertText(dikkatKontrolRaw);

      if (dikkatKontrol !== 4) {
        skippedAttention++;
        if (skippedAttention <= 3) {
          // İlk 3'ü göster
          console.log(
            `   ⚠️  Satır ${i}: Dikkat kontrolü başarısız (${dikkatKontrolRaw} -> ${dikkatKontrol})`
          );
        }
        continue;
      }

      // Cinsiyet kontrolü
      const cinsiyet = parseCinsiyet(record["Cinsiyet"]);
      if (!cinsiyet.num) {
        skippedInvalid++;
        continue;
      }

      // MongoDB dokümanı oluştur
      const doc = {
        cinsiyet: cinsiyet.num,
        cinsiyet_label: cinsiyet.label,
        yas: toNumber(record["Yas"]),
        sinif: parseSinif(record["Sinif"]),
        gno: toNumber(record["GNO"]),
        ekran_suresi_saat: parseEkranSuresi(record["Ekran_Suresi"]),
      };

      // Dijital Obezite maddeleri - Ters kodlama dahil
      let doTotal = 0;
      let doValidCount = 0;

      for (let k = 1; k <= doCount; k++) {
        // Dikkat kontrolü maddesini atla (7. madde)
        if (k === 7) continue;

        let val = parseLikertText(record[`DO_${k}`]);
        if (val !== null) {
          // Ters kodlama kontrolü
          if (DO_REVERSE_ITEMS.includes(k)) {
            val = applyReverseCoding(val);
          }
          doc[`do_${k}`] = val;
          doTotal += val;
          doValidCount++;
        }
      }

      if (doValidCount > 0) {
        doc.total_dijital_obezite = doTotal;
        doc.do_ortalama = Math.round((doTotal / doValidCount) * 100) / 100;
      }

      // Akademik Erteleme maddeleri - Ters kodlama dahil
      let aeTotal = 0;
      let aeValidCount = 0;

      for (let k = 1; k <= aeCount; k++) {
        let val = parseLikertText(record[`AE_${k}`]);
        if (val !== null) {
          // Ters kodlama kontrolü
          if (AE_REVERSE_ITEMS.includes(k)) {
            val = applyReverseCoding(val);
          }
          doc[`ae_${k}`] = val;
          aeTotal += val;
          aeValidCount++;
        }
      }

      if (aeValidCount > 0) {
        doc.total_akademik_erteleme = aeTotal;
        doc.ae_ortalama = Math.round((aeTotal / aeValidCount) * 100) / 100;
      }

      // Uyku verileri
      if (record["Uyku_Yatis"]) {
        doc.uyku_yatis = record["Uyku_Yatis"];
      }
      if (record["Uyku_Dalma_Suresi"]) {
        doc.uyku_dalma_suresi = toNumber(record["Uyku_Dalma_Suresi"]);
      }
      if (record["Uyku_Kalkis"]) {
        doc.uyku_kalkis = record["Uyku_Kalkis"];
      }
      if (record["Uyku_Suresi"]) {
        doc.uyku_suresi = toNumber(record["Uyku_Suresi"]);
      }
      if (record["Uyku_Kalitesi"]) {
        doc.uyku_kalitesi = parseUykuKalitesi(record["Uyku_Kalitesi"]);
      }

      // Dikkat kontrolü geçti flag'i
      doc.dikkat_kontrolu_gecti = true;

      // Tarih damgaları
      doc.importedAt = new Date();
      doc.createdAt = new Date();
      doc.updatedAt = new Date();

      await collection.insertOne(doc);
      insertedCount++;

      // İlerleme göster
      if (insertedCount % 50 === 0) {
        console.log(`   ✅ ${insertedCount} kayıt eklendi...`);
      }
    }

    // Sonuçları göster
    const totalCount = await collection.countDocuments();

    console.log("\n" + "═".repeat(60));
    console.log("📊 SONUÇ:");
    console.log("═".repeat(60));
    console.log(`   • CSV'deki toplam satır: ${rows.length - 1}`);
    console.log(`   • Dikkat kontrolü başarısız: ${skippedAttention}`);
    console.log(`   • Geçersiz veri: ${skippedInvalid}`);
    console.log(`   • MongoDB'ye eklenen: ${insertedCount}`);
    console.log(`   • Veritabanındaki toplam: ${totalCount}`);
    console.log("═".repeat(60));

    // Örnek kayıt göster
    if (insertedCount > 0) {
      console.log("\n📝 Örnek Kayıt:");
      const sample = await collection.findOne({});
      console.log(JSON.stringify(sample, null, 2));
    }
  } catch (error) {
    console.error("❌ Hata:", error.message);
    throw error;
  } finally {
    await client.close();
    console.log("\n🔌 MongoDB bağlantısı kapatıldı");
  }
}

// Script'i çalıştır
syncToMongoDB().catch(console.error);
