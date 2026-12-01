/**
 * The site's icon: the accent colour as a square, with a tic-tac-toe grid, the "#" of the game and
 * of the site's grid. One drawing serves the favicon, the PNG icons and the preview images.
 */

/** The drawing on a 32-unit square: corner radius, the grid lines' positions, ends and width. */
export const ICON = { size: 32, radius: 6, lines: [12.5, 19.5], start: 7, end: 25, stroke: 2.5 };

export function iconSvg(colours: { accent: string; onAccent: string }, rounded = true): string {
  const { size, radius, lines, start, end, stroke } = ICON;
  const grid = lines.map((at) => `M${at} ${start}V${end}M${start} ${at}H${end}`).join('');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">`,
    `<rect width="${size}" height="${size}" rx="${rounded ? radius : 0}" fill="${colours.accent}"/>`,
    `<path d="${grid}" fill="none" stroke="${colours.onAccent}" stroke-width="${stroke}"`,
    ' stroke-linecap="round"/></svg>',
  ].join('');
}
