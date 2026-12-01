/**
 * Months in content are written YYYY-MM. On the page they read "Oct 2025", with the same
 * three-letter abbreviations in every browser and on every build machine (Intl writes "Sept"
 * for British English).
 */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2025-10" → "Oct 2025" */
export function formatMonth(value: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  const name = match ? MONTHS[Number(match[2]) - 1] : undefined;
  if (!match || !name) {
    throw new Error(`Expected a month written as YYYY-MM, got "${value}"`);
  }
  return `${name} ${match[1]}`;
}

/** Sort order for jobs and degrees: the latest start first. YYYY-MM sorts correctly as text. */
export const byStartDescending = (a: { start: string }, b: { start: string }): number =>
  b.start.localeCompare(a.start);
