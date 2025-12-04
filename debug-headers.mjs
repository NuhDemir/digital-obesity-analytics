// Debug script - Google Sheets header analizi
const SHEETS_URL =
  "https://docs.google.com/spreadsheets/d/1OGyYbXNc3nWkFdL-p2ePfOZWGH_GNXl_E0EYKAKOa-E/gviz/tq?tqx=out:csv&sheet=Form%20Yan%C4%B1tlar%C4%B1%201";

async function debug() {
  const res = await fetch(SHEETS_URL);
  const text = await res.text();
  const firstLine = text.split("\n")[0];

  console.log("=== HEADER ANALİZİ ===\n");
  console.log("Toplam karakter:", firstLine.length);
  console.log("\n'Obezite' var mı:", firstLine.includes("Obezite"));
  console.log("'Ölçeği' var mı:", firstLine.includes("Ölçeği"));
  console.log(
    "'Dijital Obezite' var mı:",
    firstLine.includes("Dijital Obezite")
  );

  // Headerları ayır
  const headers = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < firstLine.length; i++) {
    const char = firstLine[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      headers.push(current.trim().replace(/^"|"$/g, ""));
      current = "";
    } else {
      current += char;
    }
  }
  headers.push(current.trim().replace(/^"|"$/g, ""));

  console.log("\nToplam sütun:", headers.length);
  console.log("\n=== İLK 15 HEADER ===");
  headers.slice(0, 15).forEach((h, i) => {
    console.log(`${i}: ${h.substring(0, 80)}...`);
  });

  console.log("\n=== DİJİTAL OBEZİTE İÇEREN HEADERLAR ===");
  headers.forEach((h, i) => {
    if (
      h.toLowerCase().includes("dijital") ||
      h.toLowerCase().includes("obezite")
    ) {
      console.log(`${i}: ${h.substring(0, 100)}`);
    }
  });

  console.log("\n=== SORUMSUZLUK İÇEREN HEADERLAR ===");
  headers.forEach((h, i) => {
    if (
      h.toLowerCase().includes("sorumsuzluk") ||
      h.toLowerCase().includes("erteleme")
    ) {
      console.log(`${i}: ${h.substring(0, 100)}`);
    }
  });
}

debug().catch(console.error);
