/** Numbers for the charts on project pages (BarChart.astro and ScoresChart.astro). */

/** Each value as a share of the largest, in per cent with two decimals: the bars' widths. */
export function barWidths(values: number[]): number[] {
  const largest = Math.max(...values);
  return values.map((value) => (largest > 0 ? Math.round((value / largest) * 10_000) / 100 : 0));
}

const numberFormat = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 3 });

/** 14.7 and "s" → "14.7 s"; 4968 and "triangles" → "4,968 triangles"; 66 alone → "66". */
export function formatValue(value: number, unit?: string): string {
  const number = numberFormat.format(value);
  return unit ? `${number} ${unit}` : number;
}

const scoreFormat = new Intl.NumberFormat('en-GB', {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

/** A score from 0 to 1 with three decimals, so that the values line up: 0.95 → "0.950". */
export function formatScore(value: number): string {
  return scoreFormat.format(value);
}

/** A score from 0 to 1 as a bar's width in per cent, with two decimals: 0.9876 → 98.76. */
export function scoreWidth(value: number): number {
  return Math.round(Math.min(Math.max(value, 0), 1) * 10_000) / 100;
}
