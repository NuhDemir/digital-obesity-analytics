/**
 * Array Utilities
 * Pure functions for array manipulation
 */

/**
 * Diziyi belirli bir alana göre gruplar
 */
export function groupBy(array, key) {
  return array.reduce((result, item) => {
    const group = item[key];
    if (!result[group]) {
      result[group] = [];
    }
    result[group].push(item);
    return result;
  }, {});
}

/**
 * Diziyi sıralar
 */
export function sortBy(array, key, order = "asc") {
  return [...array].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];

    if (aVal < bVal) return order === "asc" ? -1 : 1;
    if (aVal > bVal) return order === "asc" ? 1 : -1;
    return 0;
  });
}

/**
 * Diziden unique değerleri alır
 */
export function unique(array) {
  return [...new Set(array)];
}

/**
 * Diziyi chunk'lara böler
 */
export function chunk(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}
