import { cleanData, parseAndCleanCSV } from "../src/utils/dataCleaner.js";
import fs from "fs";
import path from "path";

const csvPath = path.resolve(
  "public/assets/Dijital Alışkanlıklar ve Akademik Yaşam Araştırması  (Yanıtlar) - Form Yanıtları 1.csv"
);

try {
  const csvContent = fs.readFileSync(csvPath, "utf8");
  console.log("CSV read successfully. Length:", csvContent.length);

  const cleaned = parseAndCleanCSV(csvContent);
  console.log("Cleaned data length:", cleaned.length);

  if (cleaned.length > 0) {
    const first = cleaned[0];
    console.log("First row sample:");
    console.log("sub_dependency:", first.sub_dependency);
    console.log("sub_ego:", first.sub_ego);
    console.log("total_akademik_erteleme:", first.total_akademik_erteleme);

    // Check for nulls
    const validCount = cleaned.filter(
      (d) => d.sub_dependency != null && d.total_akademik_erteleme != null
    ).length;
    console.log(
      "Rows with valid dependency and procrastination scores:",
      validCount
    );
  } else {
    console.log("No data cleaned.");
  }
} catch (err) {
  console.error("Error reading or processing CSV:", err);
}
