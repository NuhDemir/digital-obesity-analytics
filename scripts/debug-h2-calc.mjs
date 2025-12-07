import { cleanData } from "../src/utils/dataCleaner.js";
import fs from "fs";
import Papa from "papaparse";
import path from "path";

const csvPath = path.join(
  process.cwd(),
  "public/assets/Dijital Alışkanlıklar ve Akademik Yaşam Araştırması  (Yanıtlar) - Form Yanıtları 1.csv"
);

console.log("Reading CSV from:", csvPath);
const csvContent = fs.readFileSync(csvPath, "utf8");

const parsed = Papa.parse(csvContent, {
  header: true,
  skipEmptyLines: true,
  delimiter: ",", // Comma delimiter
  transformHeader: (h) => h.trim(),
});
const data = cleanData(parsed.data);

console.log("Data length:", data.length);

function calculateStandardizedBeta(xValues, yValues) {
  const n = xValues.length;
  if (n < 3) return 0;

  const xMean = xValues.reduce((a, b) => a + b, 0) / n;
  const yMean = yValues.reduce((a, b) => a + b, 0) / n;

  const xStd = Math.sqrt(
    xValues.reduce((a, b) => a + Math.pow(b - xMean, 2), 0) / n
  );
  const yStd = Math.sqrt(
    yValues.reduce((a, b) => a + Math.pow(b - yMean, 2), 0) / n
  );

  if (xStd === 0 || yStd === 0) return 0;

  let sumXY = 0;
  for (let i = 0; i < n; i++) {
    sumXY += ((xValues[i] - xMean) / xStd) * ((yValues[i] - yMean) / yStd);
  }

  return sumXY / n;
}

const subDimensions = [
  { key: "sub_dependency", field: "sub_dependency" },
  { key: "sub_ego", field: "sub_ego" },
  { key: "sub_accessibility", field: "sub_accessibility" },
  { key: "sub_content", field: "sub_content" },
  { key: "sub_reference", field: "sub_reference" },
];

subDimensions.forEach((dim) => {
  const validData = data.filter(
    (d) => d[dim.field] != null && d.total_akademik_erteleme != null
  );

  const xValues = validData.map((d) => Number(d[dim.field]));
  const yVals = validData.map((d) => Number(d.total_akademik_erteleme));

  console.log(`\nAnalyzing ${dim.key}:`);
  console.log(`Valid samples: ${validData.length}`);
  if (validData.length > 0) {
    console.log(`Sample X (first 5):`, xValues.slice(0, 5));
    console.log(`Sample Y (first 5):`, yVals.slice(0, 5));
  }

  const beta = calculateStandardizedBeta(xValues, yVals);
  console.log(`Standardized Beta: ${beta}`);
});
