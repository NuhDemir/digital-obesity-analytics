/**
 * Number Utilities
 * Pure functions for number formatting and manipulation
 */

/**
 * Sayıyı belirli ondalık basamağa yuvarlar
 */
export function formatNumber(num, decimals = 2) {
  if (num == null || isNaN(num)) return "N/A";
  return Number(num).toFixed(decimals);
}

/**
 * Sayıyı yuvarlar
 */
export function roundTo(num, decimals = 2) {
  if (num == null || isNaN(num)) return null;
  const factor = Math.pow(10, decimals);
  return Math.round(num * factor) / factor;
}

/**
 * Yüzde hesaplar
 */
export function percentage(value, total) {
  if (total === 0 || total == null) return 0;
  return ((value / total) * 100).toFixed(1);
}

/**
 * Ortalama hesaplar
 */
export function average(numbers) {
  const validNumbers = numbers.filter(
    (n) => typeof n === "number" && !isNaN(n)
  );
  if (validNumbers.length === 0) return null;
  const sum = validNumbers.reduce((a, b) => a + b, 0);
  return sum / validNumbers.length;
}

/**
 * Sayıyı binlik ayırıcı ile formatlar
 */
export function formatWithCommas(num) {
  if (num == null || isNaN(num)) return "N/A";
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
