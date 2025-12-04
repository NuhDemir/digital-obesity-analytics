/**
 * JASP uyumlu CSV'den MongoDB'ye veri import scripti
 * Kullanım: node server/scripts/importCSV.js
 */

import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../../.env") });

import SurveyResponse from "../models/SurveyResponse.js";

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

async function importCSV() {
  console.log("=".repeat(60));
  console.log("JASP CSV -> MongoDB Import Script");
  console.log("=".repeat(60));

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✓ MongoDB bağlantısı başarılı");
  } catch (error) {
    console.error("✗ MongoDB bağlantı hatası:", error.message);
    process.exit(1);
  }

  // JASP uyumlu CSV'yi oku
  const csvPath = path.join(__dirname, "../../public/survey_data_jasp.csv");

  if (!fs.existsSync(csvPath)) {
    console.error("✗ CSV dosyası bulunamadı. Önce convertCSV.js çalıştırın.");
    process.exit(1);
  }

  let csvContent = fs.readFileSync(csvPath, "utf-8");
  if (csvContent.charCodeAt(0) === 0xfeff) {
    csvContent = csvContent.slice(1);
  }

  const records = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    delimiter: ";",
    relax_quotes: true,
  });

  console.log(`✓ ${records.length} satır okundu`);

  await SurveyResponse.deleteMany({});
  console.log("✓ Mevcut veriler temizlendi");

  let importedCount = 0;
  const errors = [];

  for (let i = 0; i < records.length; i++) {
    const row = records[i];

    try {
      const cinsiyetNum = toNumber(row["Cinsiyet"]);
      let cinsiyetLabel = row["Cinsiyet_Label"];

      // Cinsiyet label düzeltme
      if (cinsiyetLabel === "Kadin") cinsiyetLabel = "Kadın";
      if (!cinsiyetLabel && cinsiyetNum === 1) cinsiyetLabel = "Kadın";
      if (!cinsiyetLabel && cinsiyetNum === 2) cinsiyetLabel = "Erkek";

      const doc = {
        dikkat_kontrolu_gecti: true,
        cinsiyet: cinsiyetNum,
        cinsiyet_label: cinsiyetLabel,
        yas: toNumber(row["Yas"]),
        sinif: toNumber(row["Sinif"]),
        gno: toNumber(row["GNO"]),
        ekran_suresi_saat: toNumber(row["Ekran_Suresi"]),
      };

      // Dijital Obezite maddeleri
      for (let j = 1; j <= 33; j++) {
        const val = toNumber(row[`DO_${j}`]);
        if (val !== null) doc[`do_${j}`] = val;
      }
      doc.total_dijital_obezite = toNumber(row["DO_Toplam"]);

      // Akademik Erteleme maddeleri
      for (let j = 1; j <= 19; j++) {
        const val = toNumber(row[`AE_${j}`]);
        if (val !== null) doc[`ae_${j}`] = val;
      }
      doc.total_akademik_erteleme = toNumber(row["AE_Toplam"]);
      doc.ae_ortalama = toNumber(row["AE_Ortalama"]);
      doc.do_ortalama = toNumber(row["DO_Ortalama"]);

      // Uyku verileri
      doc.uyku_yatis = row["Uyku_Yatis"] || null;
      doc.uyku_dalma_suresi = toNumber(row["Uyku_Dalma_Suresi"]);
      doc.uyku_kalkis = row["Uyku_Kalkis"] || null;
      doc.uyku_suresi = toNumber(row["Uyku_Suresi"]);
      doc.uyku_kalitesi = toNumber(row["Uyku_Kalitesi"]);

      if (!doc.cinsiyet || !doc.cinsiyet_label) {
        errors.push(`Satır ${i + 2}: Cinsiyet bilgisi eksik`);
        continue;
      }

      // Debug: İlk kayıt için detay göster
      if (i === 0) {
        console.log("\nİlk kayıt verisi:");
        console.log(JSON.stringify(doc, null, 2).substring(0, 500) + "...");
      }

      const response = new SurveyResponse(doc);
      await response.save();
      importedCount++;
    } catch (error) {
      errors.push(`Satır ${i + 2}: ${error.message}`);
    }
  }

  console.log("\n" + "=".repeat(60));
  console.log("IMPORT SONUÇLARI");
  console.log("=".repeat(60));
  console.log(`✓ Başarıyla import edilen: ${importedCount}`);
  console.log(`✗ Hatalı satırlar: ${errors.length}`);

  if (errors.length > 0) {
    console.log("\nİlk 20 hata:");
    errors.slice(0, 20).forEach((e) => console.log(`  - ${e}`));
  }

  if (importedCount > 0) {
    const stats = await SurveyResponse.getStatistics();
    console.log("\n" + "=".repeat(60));
    console.log("VERİ İSTATİSTİKLERİ");
    console.log("=".repeat(60));
    console.log(`Toplam yanıt: ${stats.overall?.totalResponses || 0}`);
    console.log(
      `Ortalama Dijital Obezite: ${
        stats.overall?.avgDigitalObesity?.toFixed(2) || "N/A"
      }`
    );
    console.log(
      `Ortalama Akademik Erteleme: ${
        stats.overall?.avgProcrastination?.toFixed(2) || "N/A"
      }`
    );
    console.log(
      `Ortalama Ekran Süresi: ${
        stats.overall?.avgScreenTime?.toFixed(2) || "N/A"
      } saat`
    );

    console.log("\nCinsiyete Göre:");
    if (stats.byGender) {
      stats.byGender.forEach((g) => {
        console.log(
          `  ${g._id}: ${g.count} kişi, DO: ${
            g.avgDigitalObesity?.toFixed(2) || "N/A"
          }, AE: ${g.avgProcrastination?.toFixed(2) || "N/A"}`
        );
      });
    }
  }

  await mongoose.disconnect();
  console.log("\n✓ MongoDB bağlantısı kapatıldı");
}

importCSV().catch(console.error);
