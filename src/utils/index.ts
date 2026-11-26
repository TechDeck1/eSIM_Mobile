/**
 * Format a price in USD cents to a readable string.
 */
export function formatPrice(usd: number): string {
  return `$${usd.toFixed(2)}`;
}

/**
 * Format data size from MB to a readable string.
 */
export function formatData(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
  return `${mb} MB`;
}

/**
 * Capitalize the first letter of a string.
 */
export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
