/**
 * Formatting utilities
 */

/**
 * Format a numeric price to USD string.
 * @param {number|string} price - Price value (e.g. 25, "29.99")
 * @returns {string} Formatted price like "$25.00"
 */
export function formatPrice(price) {
  const num = typeof price === 'string' ? parseFloat(price) : price;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(num);
}

/**
 * Truncate text to a max length, appending ellipsis.
 * @param {string} text
 * @param {number} max
 * @returns {string}
 */
export function truncate(text, max = 80) {
  if (!text || text.length <= max) return text || '';
  return text.slice(0, max).trimEnd() + '\u2026';
}

/**
 * Format a date string to a readable format.
 * @param {string} dateStr - ISO date string
 * @returns {string} Formatted date like "Jan 15, 2026"
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}
