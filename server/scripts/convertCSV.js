/**
 * CSV sütun adlarını JASP uyumlu hale getiren script
 * Kullanım: node server/scripts/convertCSV.js
 */

import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Yeni sütun adları mapping
const COLUMN_MAPPING = {
  // Demografik
  Cinsiyet: "Cinsiyet",
  Yaş: "Yas",
  Sınıf: "Sinif",
  "Genel Not Ortalaması(AGNO)": "GNO",
};

// Ekran süresi sütunu için pattern
const SCREEN_TIME_PATTERN = /Ekran Süresi|Dijital Denge|Son 7 gün/;

function convertCSV() {
  console.log("=".repeat(60));
  console.log("CSV Sütun Dönüştürücü - JASP Uyumlu");
  console.log("=".repeat(60));

  const inputPath = path.join(
    __dirname,
    "../../public/Dijital Alışkanlıklar ve Akademik Yaşam Araştırması  (Yanıtlar).csv"
  );

  const outputPath = path.join(__dirname, "../../public/survey_data_jasp.csv");

  // CSV'yi oku
  let csvContent = fs.readFileSync(inputPath, "utf-8");

  // BOM karakterini temizle
  if (csvContent.charCodeAt(0) === 0xfeff) {
    csvContent = csvContent.slice(1);
  }

  const records = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    delimiter: ";",
    relax_quotes: true,
    relax_column_count: true,
  });

  console.log(`✓ ${records.length} satır okundu`);

  const oldHeaders = Object.keys(records[0]);
  const newHeaders = [];
  const headerMap = {};

  let doIndex = 1;
  let aeIndex = 1;
  let skipColumns = []; // Atlanacak sütunlar

  for (const header of oldHeaders) {
    let newHeader = null;

    // Demografik sütunlar
    if (COLUMN_MAPPING[header]) {
      newHeader = COLUMN_MAPPING[header];
    }
    // Ekran süresi
    else if (SCREEN_TIME_PATTERN.test(header)) {
      newHeader = "Ekran_Suresi";
    }
    // Dijital Obezite soruları
    else if (header.includes("Dijital Obezite Ölçeği")) {
      // Dikkat kontrolü sorusunu atla
      if (header.includes('"4"') || header.includes('""4""')) {
        newHeader = "Dikkat_Kontrolu";
      } else {
        newHeader = `DO_${doIndex}`;
        doIndex++;
      }
    }
    // Akademik Erteleme (Sorumsuzluk) soruları
    else if (header.includes("Sorumsuzluk Ölçeği")) {
      newHeader = `AE_${aeIndex}`;
      aeIndex++;
    }
    // Uyku soruları
    else if (header.includes("Geçen ay") && header.includes("yattınız")) {
      newHeader = "Uyku_Yatis";
    } else if (header.includes("uykuya dalmanız")) {
      newHeader = "Uyku_Dalma_Suresi";
    } else if (header.includes("kalktınız")) {
      newHeader = "Uyku_Kalkis";
    } else if (header.includes("kaç saat gerçekten uyudunuz")) {
      newHeader = "Uyku_Suresi";
    } else if (header.includes("uyku kalitenizi")) {
      newHeader = "Uyku_Kalitesi";
    }
    // E-posta ve boş sütunları atla
    else if (header.includes("E-posta") || header.trim() === "") {
      skipColumns.push(header);
      continue;
    } else {
      // Diğer sütunları temizle
      newHeader = header
        .replace(/[^a-zA-Z0-9ğüşıöçĞÜŞİÖÇ\s]/g, "")
        .trim()
        .replace(/\s+/g, "_")
        .substring(0, 30);
    }

    if (newHeader) {
      newHeaders.push(newHeader);
      headerMap[header] = newHeader;
    }
  }

  console.log(`✓ ${newHeaders.length} sütun dönüştürüldü`);
  console.log(`  - Dijital Obezite maddeleri: ${doIndex - 1}`);
  console.log(`  - Akademik Erteleme maddeleri: ${aeIndex - 1}`);
  console.log(`  - Atlanan sütunlar: ${skipColumns.length}`);

  // Yeni veriyi oluştur
  const newData = records.map((row, idx) => {
    const newRow = {};

    for (const [oldHeader, newHeader] of Object.entries(headerMap)) {
      let value = row[oldHeader];

      // Ekran süresini saate çevir
      if (newHeader === "Ekran_Suresi" && value) {
        const match = String(value).match(/(\d+):(\d+)/);
        if (match) {
          const hours = parseInt(match[1]);
          const minutes = parseInt(match[2]);
          value = Math.round((hours + minutes / 60) * 100) / 100;
        }
      }

      // GNO'yu düzelt (virgülü noktaya çevir)
      if (newHeader === "GNO" && value) {
        value = String(value).replace(",", ".");
      }

      // Uyku kalitesini sayısallaştır (1-4 arası)
      // Çok kötü = 1, Oldukça kötü = 2, Oldukça iyi = 3, Çok iyi = 4
      if (newHeader === "Uyku_Kalitesi" && value) {
        const uyku_map = {
          "Çok kötü": 1,
          "Oldukça kötü": 2,
          "Oldukça iyi": 3,
          "Çok iyi": 4,
        };
        const strVal = String(value).trim();
        value = uyku_map[strVal] ?? value;
      }

      // Cinsiyet label ekle
      if (newHeader === "Cinsiyet") {
        newRow["Cinsiyet_Label"] =
          value === "1" ? "Kadin" : value === "2" ? "Erkek" : "";
      }

      newRow[newHeader] = value;
    }

    return newRow;
  });

  // Dikkat kontrolü filtrelemesi uygula ve toplam skorları hesapla
  const filteredData = newData
    .filter((row) => {
      // Dikkat kontrolü: 4 olmalı
      const dikkat = parseInt(row["Dikkat_Kontrolu"]);
      return dikkat === 4;
    })
    .map((row) => {
      // Dijital Obezite toplam skoru hesapla
      let doTotal = 0;
      let doCount = 0;
      for (let i = 1; i < doIndex; i++) {
        const val = parseInt(row[`DO_${i}`]);
        if (!isNaN(val) && val >= 1 && val <= 5) {
          doTotal += val;
          doCount++;
        }
      }
      row["DO_Toplam"] = doCount > 0 ? doTotal : "";
      row["DO_Ortalama"] = doCount > 0 ? (doTotal / doCount).toFixed(2) : "";

      // Akademik Erteleme toplam skoru hesapla
      let aeTotal = 0;
      let aeCount = 0;
      for (let i = 1; i < aeIndex; i++) {
        const val = parseInt(row[`AE_${i}`]);
        if (!isNaN(val) && val >= 1 && val <= 5) {
          aeTotal += val;
          aeCount++;
        }
      }
      row["AE_Toplam"] = aeCount > 0 ? aeTotal : "";
      row["AE_Ortalama"] = aeCount > 0 ? (aeTotal / aeCount).toFixed(2) : "";

      // Dikkat kontrolü sütununu sil
      delete row["Dikkat_Kontrolu"];

      return row;
    });

  console.log(
    `✓ Dikkat kontrolü sonrası: ${filteredData.length} geçerli yanıt`
  );

  // Final header listesi oluştur
  const finalHeaders = Object.keys(filteredData[0]);

  // CSV olarak yaz
  const outputLines = [];
  outputLines.push(finalHeaders.join(";"));

  for (const row of filteredData) {
    const values = finalHeaders.map((h) => {
      const val = row[h];
      // Değerde noktalı virgül varsa tırnak içine al
      if (String(val).includes(";")) {
        return `"${val}"`;
      }
      return val ?? "";
    });
    outputLines.push(values.join(";"));
  }

  fs.writeFileSync(outputPath, "\ufeff" + outputLines.join("\n"), "utf-8");

  console.log(`\n✓ Yeni CSV dosyası oluşturuldu: survey_data_jasp.csv`);
  console.log(`  Konum: ${outputPath}`);

  // Sütun listesini göster
  console.log("\n" + "=".repeat(60));
  console.log("SÜTUN LİSTESİ (JASP için)");
  console.log("=".repeat(60));

  const categories = {
    Demografik: finalHeaders.filter((h) =>
      [
        "Cinsiyet",
        "Cinsiyet_Label",
        "Yas",
        "Sinif",
        "GNO",
        "Ekran_Suresi",
      ].includes(h)
    ),
    "Dijital Obezite (DO)": finalHeaders.filter((h) => h.startsWith("DO_")),
    "Akademik Erteleme (AE)": finalHeaders.filter((h) => h.startsWith("AE_")),
    Uyku: finalHeaders.filter((h) => h.startsWith("Uyku_")),
  };

  for (const [cat, cols] of Object.entries(categories)) {
    if (cols.length > 0) {
      console.log(`\n${cat}:`);
      console.log(`  ${cols.join(", ")}`);
    }
  }
}

convertCSV();
