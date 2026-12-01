/**
 * Link preview images (Open Graph), 1200 × 630 PNG, drawn when the site is built. Satori lays out
 * the text with the site's own IBM Plex fonts and turns it into SVG paths, so the result does not
 * depend on the fonts of the build machine; sharp turns the SVG into a PNG. Light theme colours.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { ICON } from './icons';
import { lightColours } from './tokens';

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** What a preview shows: a label line, a title, a sentence or two, and the page's address. */
export type Card = {
  label: string;
  title: string;
  text: string;
  address: string;
};

interface Element {
  type: string;
  props: Record<string, unknown>;
}

const element = (type: string, style: Record<string, unknown>, children?: unknown): Element => ({
  type,
  props: { style, children },
});

const font = (file: string) =>
  readFile(path.join(process.cwd(), 'node_modules', '@fontsource', file));

/** The site's icon (src/lib/icons.ts) at `size` pixels, drawn with boxes: sharp cannot draw an SVG inside an SVG. */
function icon(colours: { accent: string; onAccent: string }, size: number): Element {
  const scale = size / ICON.size;
  const half = (ICON.stroke * scale) / 2;
  const from = ICON.start * scale - half;
  const length = (ICON.end - ICON.start) * scale + 2 * half;
  const bar = (left: number, top: number, width: number, height: number) =>
    element('div', {
      position: 'absolute',
      left,
      top,
      width,
      height,
      borderRadius: half,
      background: colours.onAccent,
    });
  return element(
    'div',
    {
      position: 'relative',
      display: 'flex',
      width: size,
      height: size,
      borderRadius: ICON.radius * scale,
      background: colours.accent,
    },
    ICON.lines.flatMap((at) => [
      bar(at * scale - half, from, 2 * half, length),
      bar(from, at * scale - half, length, 2 * half),
    ]),
  );
}

/** Long texts get a smaller size, so that up to about 220 characters fit in three lines. */
export const textSize = (text: string): number => (text.length > 140 ? 30 : 36);

export async function renderCard(card: Card): Promise<Buffer> {
  const colours = lightColours();
  const [sans400, sans600, mono500] = await Promise.all([
    font('ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff'),
    font('ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff'),
    font('ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff'),
  ]);
  // Margins, not padding: Satori adds padding to the size, which would push the edges out of view.
  const content = element(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      flexGrow: 1,
      margin: '72px 80px',
      color: colours.text,
      fontFamily: 'Plex Sans',
    },
    [
      element('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, [
        element(
          'div',
          {
            fontFamily: 'Plex Mono',
            fontSize: 26,
            letterSpacing: 2,
            textTransform: 'uppercase',
            color: colours.muted,
          },
          card.label,
        ),
        icon(colours, 64),
      ]),
      element('div', { display: 'flex', flexDirection: 'column', gap: 28 }, [
        element(
          'div',
          { fontSize: 84, fontWeight: 600, lineHeight: 1.05, letterSpacing: -1.5 },
          card.title,
        ),
        element(
          'div',
          { fontSize: textSize(card.text), lineHeight: 1.35, maxWidth: 1000 },
          card.text,
        ),
      ]),
      element(
        'div',
        {
          display: 'flex',
          paddingTop: 24,
          borderTop: `2px solid ${colours.accent}`,
          fontFamily: 'Plex Mono',
          fontSize: 24,
          color: colours.muted,
        },
        card.address,
      ),
    ],
  );
  const tree = element(
    'div',
    { display: 'flex', width: OG_SIZE.width, height: OG_SIZE.height, background: colours.bg },
    [content],
  );

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    ...OG_SIZE,
    fonts: [
      { name: 'Plex Sans', data: sans400, weight: 400, style: 'normal' },
      { name: 'Plex Sans', data: sans600, weight: 600, style: 'normal' },
      { name: 'Plex Mono', data: mono500, weight: 500, style: 'normal' },
    ],
  });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
