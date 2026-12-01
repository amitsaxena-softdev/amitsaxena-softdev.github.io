/** Numbers for the small bar charts on project pages (src/components/BarChart.astro). */

/** Each value as a share of the largest, in per cent with two decimals: the bars' widths. */
export function barWidths(values: number[]): number[] {
  const largest = Math.max(...values);
  return values.map((value) => (largest > 0 ? Math.round((value / largest) * 10_000) / 100 : 0));
}

const numberFormat = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 3 });

/** 14.7 and "s" → "14.7 s"; 4968 and "triangles" → "4,968 triangles". */
export function formatValue(value: number, unit: string): string {
  return `${numberFormat.format(value)} ${unit}`;
}
