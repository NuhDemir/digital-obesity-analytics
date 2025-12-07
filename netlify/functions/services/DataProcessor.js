/**
 * Data Processor Service
 * Processes raw survey data from MongoDB and calculates scores/sub-dimensions.
 */

const DIGITAL_OBESITY_SUBDIMENSIONS = {
  ego: { start: 1, end: 6, label: "Ego Sörfü" },
  dependency: { start: 7, end: 14, label: "Bağımlılık" },
  accessibility: { start: 15, end: 19, label: "Erişilebilirlik" },
  content: { start: 20, end: 26, label: "İçerik Yüklemesi" },
  reference: { start: 27, end: 33, label: "Referans" },
};

const REVERSE_CODED_ITEMS = [
  "do_19",
  "do_20",
  "do_24",
  "do_25",
  "do_28",
  "do_31",
  "ae_19",
];

// Helper to reverse code 1-5 scale
function reverseCode(value) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "number" || isNaN(value)) return null;
  if (value < 1 || value > 5) return value;
  return 6 - value;
}

function calculateSubDimensionAverage(row, prefix, start, end) {
  const values = [];
  for (let i = start; i <= end; i++) {
    const key = `${prefix}${i}`;
    // Check if this item needs reverse coding
    // Note: In MongoDB, we might store raw values.
    // If we store raw values, we need to reverse code here.
    // If sync script already reverse coded, we don't.
    // Assuming sync script stores RAW values for DO_X.

    let val = row[key];
    if (REVERSE_CODED_ITEMS.includes(key)) {
      val = reverseCode(val);
    }

    if (typeof val === "number" && !isNaN(val)) {
      values.push(val);
    }
  }
  if (values.length === 0) return null;
  const sum = values.reduce((a, b) => a + b, 0);
  return parseFloat((sum / values.length).toFixed(3));
}

export function processSurveyData(rawData) {
  return rawData.map((row) => {
    const processed = { ...row };

    // Normalize keys (DO_1 -> do_1) if necessary, or just work with what we have.
    // The sync script saves as DO_1, AE_1.
    // Let's create lowercase aliases for frontend compatibility and easier processing.

    Object.keys(row).forEach((key) => {
      if (key.startsWith("DO_")) {
        processed[key.toLowerCase()] = row[key];
      } else if (key.startsWith("AE_")) {
        processed[key.toLowerCase()] = row[key];
      }
    });

    // Calculate Sub-dimensions
    processed.sub_ego = calculateSubDimensionAverage(processed, "do_", 1, 6);
    processed.sub_dependency = calculateSubDimensionAverage(
      processed,
      "do_",
      7,
      14
    );
    processed.sub_accessibility = calculateSubDimensionAverage(
      processed,
      "do_",
      15,
      19
    );
    processed.sub_content = calculateSubDimensionAverage(
      processed,
      "do_",
      20,
      26
    );
    processed.sub_reference = calculateSubDimensionAverage(
      processed,
      "do_",
      27,
      33
    );

    // Calculate Totals (if not already in DB)
    // Note: sync script might calculate totals but maybe not with reverse coding correctly applied?
    // Let's recalculate to be safe.

    // Digital Obesity Total
    let doSum = 0;
    let doCount = 0;
    for (let i = 1; i <= 33; i++) {
      const key = `do_${i}`;
      let val = processed[key];
      if (REVERSE_CODED_ITEMS.includes(key)) val = reverseCode(val);
      if (typeof val === "number") {
        doSum += val;
        doCount++;
      }
    }
    processed.total_dijital_obezite = doCount > 0 ? doSum : null;

    // Academic Procrastination Total
    let aeSum = 0;
    let aeCount = 0;
    for (let i = 1; i <= 19; i++) {
      const key = `ae_${i}`;
      let val = processed[key];
      if (REVERSE_CODED_ITEMS.includes(key)) val = reverseCode(val);
      if (typeof val === "number") {
        aeSum += val;
        aeCount++;
      }
    }
    processed.total_akademik_erteleme = aeCount > 0 ? aeSum : null;

    return processed;
  });
}
