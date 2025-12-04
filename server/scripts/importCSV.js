/**
 * CSV'den MongoDB'ye veri import scripti
 * Kullanım: node server/scripts/importCSV.js
 */

import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

// ES Module için __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// .env dosyasını yükle
dotenv.config({ path: path.join(__dirname, "../../.env") });

// Model import
import SurveyResponse from "../models/SurveyResponse.js";

// ============================================================================
// COLUMN MAPPING - CSV Header -> MongoDB Field
// ============================================================================
const COLUMN_MAPPING = {
  Cinsiyet: "cinsiyet",
  Yaş: "yas",
  Sınıf: "sinif",
  "Genel Not Ortalaması(AGNO)": "gno",
};

// Dijital Obezite soruları (sıralı mapping)
const DO_QUESTIONS = [
  "Sosyal medyada paylaşımım olumlu bir yorum veya beğeni aldığında kendimi daha iyi hissederim.",
  "Sosyal medyadaki kendi paylaşımlarımı beğenirim.",
  "Sosyal medyada paylaşımlarım beğenildiğinde bu öz saygımı artırır.",
  "Sosyal medyada paylaştığım fotoğrafların aldığı beğenileri takip etmekten hoşlanırım.",
  "Arama motorlarında kendi adımı aratırım.",
  "Bir iş üzerinde çalışmayı bıraktığımda dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmekten hoşlanırım.",
  "Sosyal medyada paylaştığım fotoğraflara bakmaktan kendimi alamam.",
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) bulunduğumda kendimi iyi hissederim.",
  "Günlük hayatımı olumsuz etkilemesine rağmen sosyal medyada birkaç saat harcarım.",
  "Uyanır uyanmaz sosyal medyayı kontrol ederim.",
  "Başka insanların sosyal medyada neler yaptığını merak ederim.",
  "Dijital medyayı (sosyal medya, e-ticaret siteleri, web siteleri vb.) kullanmak için can atarım.",
  "Sosyal medya paylaşım yapmak için güzel bir anı sabırsızlıkla beklerim.",
  "Diğer insanların sosyal medya paylaşımlarını sık sık kontrol ederim.",
  "Sosyal medyada fotoğraf paylaşmaktan zevk alırım.",
  "Sosyal medyadaki hesaplarıma giriş yapma konusunda baskı hissederim.",
  "Sosyal medyadaki hesaplarıma erişemediğimde huzursuz hissederim.",
  "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.) aracılığıyla diğer insanlarla iletişim kurmadan bir gün bile geçiremem.",
  "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.) kullanırken canlanırım.",
  "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.), kişiyi günlük hayattan uzaklaştırmadan kullanılmalıdır.",
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmediğimde mutlu hissederim.",
  "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirme konusunda endişeliyim.",
  "İnternete bağlanamazsam (yavaş bağlantı, kesinti, vb.) boş hissederim.",
  "İnternete erişemediğimde (yavaş bağlantı, kesinti, vb.) canım sıkılır.",
  "İnternete erişemezsem (yavaş bağlantı, kesinti vb.) huzursuz hissetmem.",
  "Çoğu zaman sosyal medya aracılığıyla kendimi başkalarıyla karşılaştırırım.",
  "İnternet erişimi mümkün değilse (yavaş bağlantı, kesinti vb.) başka bir şeye odaklanamam.",
  "Dijital medyaya (sosyal medya, e-ticaret siteleri, web siteleri vb.) erişemediğimde kendimi kötü hissederim.",
  "Dijital medyaya (sosyal medya, e-ticaret siteleri, web siteleri vb.) erişim mümkün değilse günün çoğunu internete erişmenin yollarını bulmaya çalışarak geçiririm.",
];

// Akademik Erteleme soruları (sıralı mapping)
const AE_QUESTIONS = [
  "Çalışma alışkanlıklarımı bir türlü geliştiremem.",
  "Ödev ve ders çalışma gibi yapılması gereken görevlerimi son dakikaya bırakırım.",
  "Derse çalışırken dikkatim çok kolay dağılır.",
  "Bütün aksaklıklara rağmen bir şekilde dönem sonunda herşeyi yetiştirebilirim.",
  "Gerekirse bütün gece uyumadan ders çalışabilirim.",
  "Çok çalışmam gereken bir dönemde bile aklım hep başka şeylere kayar.",
  "Yapmam gereken pek çok şeyi ertelediğim için stres altında kalırım.",
  "Sınavlara düzenli olarak hazırlanmak yerine son güne bırakırım.",
  "Yoğun ve düzenli bir şekilde çalışmak yerine dönem sonunda sınava yetiştiremeyeceğimi hissederim.",
  "Bir konuyu çalışmaya başladığımda önümdeki işi zamanında bitiremeyeceğimi hissederim.",
  "Dönem başında alınan kararlar ve yapılan planlar dönem sonuna doğru suya düşer.",
  "Düzenli bir ders çalışma programı yapıp buna uymak benim için imkânsızdır.",
];

// Ters kodlanacak maddeler (0-indexed)
const REVERSE_CODED_DO = [19, 20, 24]; // do_20, do_21, do_25
const REVERSE_CODED_AE = [3, 4]; // ae_4, ae_5

// Dikkat kontrolü pattern
const ATTENTION_CHECK_PATTERN =
  'Lütfen bu madde için "4" seçeneğini işaretleyiniz';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const str = String(value).trim();
  if (
    str === "" ||
    /^(NA|N\/A|null|undefined|-|yok|Bilmiyorum|Ortalamam yok)$/i.test(str)
  ) {
    return null;
  }
  const normalized = str.replace(",", ".");
  const num = parseFloat(normalized);
  return isNaN(num) ? null : num;
}

function reverseCode(value) {
  if (value === null) return null;
  return 6 - value;
}

function parseScreenTime(value) {
  if (!value) return null;
  // Format: "6:05:00 ÖÖ" veya "10:30:00 ÖS" gibi
  const match = String(value).match(/(\d+):(\d+)/);
  if (match) {
    const hours = parseInt(match[1]);
    const minutes = parseInt(match[2]);
    return hours + minutes / 60;
  }
  return toNumber(value);
}

function getGenderLabel(value) {
  const num = Number(value);
  if (num === 1) return "Kadın";
  if (num === 2) return "Erkek";
  return null;
}

function findQuestionIndex(header, questions) {
  const cleanHeader = header
    .replace(/^[^[]*\[/, "")
    .replace(/\]$/, "")
    .trim();
  return questions.findIndex(
    (q) => cleanHeader.includes(q) || q.includes(cleanHeader)
  );
}

// ============================================================================
// MAIN IMPORT FUNCTION
// ============================================================================

async function importCSV() {
  console.log("=".repeat(60));
  console.log("CSV -> MongoDB Import Script");
  console.log("=".repeat(60));

  // MongoDB'ye bağlan
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✓ MongoDB bağlantısı başarılı");
  } catch (error) {
    console.error("✗ MongoDB bağlantı hatası:", error.message);
    process.exit(1);
  }

  // CSV dosyasını oku
  const csvPath = path.join(
    __dirname,
    "../../public/Dijital Alışkanlıklar ve Akademik Yaşam Araştırması  (Yanıtlar).csv"
  );

  if (!fs.existsSync(csvPath)) {
    console.error("✗ CSV dosyası bulunamadı:", csvPath);
    process.exit(1);
  }

  console.log("✓ CSV dosyası bulundu");

  const csvContent = fs.readFileSync(csvPath, "utf-8");
  const records = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    delimiter: ";",
    trim: true,
  });

  console.log(`✓ ${records.length} satır okundu`);

  // Mevcut verileri temizle (opsiyonel)
  await SurveyResponse.deleteMany({});
  console.log("✓ Mevcut veriler temizlendi");

  // Header'ları analiz et
  const headers = Object.keys(records[0]);
  console.log(`✓ ${headers.length} sütun bulundu`);

  // Ekran süresi sütununu bul
  const screenTimeHeader = headers.find(
    (h) =>
      h.includes("Ekran Süresi") ||
      h.includes("Dijital Denge") ||
      h.includes("Son 7 günün")
  );

  // Dikkat kontrolü sütununu bul
  const attentionCheckHeader = headers.find((h) =>
    h.includes(ATTENTION_CHECK_PATTERN)
  );

  let importedCount = 0;
  let filteredCount = 0;
  const errors = [];

  for (let i = 0; i < records.length; i++) {
    const row = records[i];

    try {
      // Dikkat kontrolü
      if (attentionCheckHeader) {
        const attentionValue = toNumber(row[attentionCheckHeader]);
        if (attentionValue !== 4) {
          filteredCount++;
          continue;
        }
      }

      const doc = {
        dikkat_kontrolu_gecti: true,
      };

      // Demografik bilgiler
      doc.cinsiyet = toNumber(row["Cinsiyet"]);
      doc.cinsiyet_label = getGenderLabel(doc.cinsiyet);
      doc.yas = toNumber(row["Yaş"]);
      doc.sinif = toNumber(row["Sınıf"]);
      doc.gno = toNumber(row["Genel Not Ortalaması(AGNO)"]);

      // Ekran süresi
      if (screenTimeHeader) {
        doc.ekran_suresi_saat = parseScreenTime(row[screenTimeHeader]);
      }

      // Dijital Obezite maddeleri
      let doTotal = 0;
      let doCount = 0;

      for (const header of headers) {
        if (header.includes("Dijital Obezite Ölçeği")) {
          // Dikkat kontrolü sorusunu atla
          if (header.includes(ATTENTION_CHECK_PATTERN)) continue;

          const idx = findQuestionIndex(header, DO_QUESTIONS);
          if (idx >= 0) {
            let value = toNumber(row[header]);

            // Ters kodlama
            if (REVERSE_CODED_DO.includes(idx)) {
              value = reverseCode(value);
            }

            const fieldName = `do_${idx + 1}`;
            doc[fieldName] = value;

            if (value !== null) {
              doTotal += value;
              doCount++;
            }
          }
        }
      }

      // Akademik Erteleme maddeleri
      let aeTotal = 0;
      let aeCount = 0;

      for (const header of headers) {
        if (
          header.includes("Sorumsuzluk Ölçeği") ||
          header.includes("Akademik")
        ) {
          const idx = findQuestionIndex(header, AE_QUESTIONS);
          if (idx >= 0) {
            let value = toNumber(row[header]);

            // Ters kodlama
            if (REVERSE_CODED_AE.includes(idx)) {
              value = reverseCode(value);
            }

            const fieldName = `ae_${idx + 1}`;
            doc[fieldName] = value;

            if (value !== null) {
              aeTotal += value;
              aeCount++;
            }
          }
        }
      }

      // Toplam skorları hesapla
      doc.total_dijital_obezite = doCount > 0 ? doTotal : null;
      doc.total_akademik_erteleme = aeCount > 0 ? aeTotal : null;

      // Cinsiyet yoksa atla
      if (!doc.cinsiyet || !doc.cinsiyet_label) {
        errors.push(`Satır ${i + 2}: Cinsiyet bilgisi eksik`);
        continue;
      }

      // MongoDB'ye kaydet
      await SurveyResponse.create(doc);
      importedCount++;
    } catch (error) {
      errors.push(`Satır ${i + 2}: ${error.message}`);
    }
  }

  console.log("\n" + "=".repeat(60));
  console.log("IMPORT SONUÇLARI");
  console.log("=".repeat(60));
  console.log(`✓ Başarıyla import edilen: ${importedCount}`);
  console.log(`✗ Dikkat kontrolü filtresi: ${filteredCount}`);
  console.log(`✗ Hatalı satırlar: ${errors.length}`);

  if (errors.length > 0 && errors.length <= 10) {
    console.log("\nHatalar:");
    errors.forEach((e) => console.log(`  - ${e}`));
  }

  // İstatistikleri göster
  const stats = await SurveyResponse.getStatistics();
  console.log("\n" + "=".repeat(60));
  console.log("VERİ İSTATİSTİKLERİ");
  console.log("=".repeat(60));
  console.log(`Toplam yanıt: ${stats.overall.totalResponses}`);
  console.log(
    `Ortalama Dijital Obezite: ${stats.overall.avgDigitalObesity?.toFixed(2)}`
  );
  console.log(
    `Ortalama Akademik Erteleme: ${stats.overall.avgProcrastination?.toFixed(
      2
    )}`
  );
  console.log(
    `Ortalama Ekran Süresi: ${stats.overall.avgScreenTime?.toFixed(2)} saat`
  );

  console.log("\nCinsiyete Göre:");
  stats.byGender.forEach((g) => {
    console.log(
      `  ${g._id}: ${g.count} kişi, DO: ${g.avgDigitalObesity?.toFixed(
        2
      )}, AE: ${g.avgProcrastination?.toFixed(2)}`
    );
  });

  await mongoose.disconnect();
  console.log("\n✓ MongoDB bağlantısı kapatıldı");
}

// Script'i çalıştır
importCSV().catch(console.error);
