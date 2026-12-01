/** Colour tokens for the build, the site icon and the link preview images. */
import path from 'node:path';
import sharp from 'sharp';
import { beforeAll, describe, expect, test } from 'vitest';
import { iconSvg } from '../../src/lib/icons';
import { OG_SIZE, renderCard, textSize } from '../../src/lib/og';
import { lightColours, parseColourTokens } from '../../src/lib/tokens';
import { fromRoot } from '../support/files';

describe('colour tokens', () => {
  test('are read as light and dark pairs', () => {
    const css = ':root { --color-bg: light-dark(#f6f5f1, #111318); --space-1: 0.25rem; }';
    expect(parseColourTokens(css)).toEqual({ bg: { light: '#f6f5f1', dark: '#111318' } });
  });

  test('the light theme’s colours come from tokens.css', () => {
    expect(lightColours()).toMatchObject({ bg: '#f6f5f1', accent: '#2346c9', onAccent: '#fff' });
  });

  test('a missing token is reported by name', () => {
    const empty = path.join(fromRoot('tests'), 'support', 'files.ts');
    expect(() => lightColours(empty)).toThrow(/--color-bg/);
  });
});

test('the icon is the accent square with a white grid', () => {
  const svg = iconSvg({ accent: '#2346c9', onAccent: '#fff' });
  expect(svg).toContain('rx="6" fill="#2346c9"');
  expect(svg).toContain('stroke="#fff"');
  expect(iconSvg({ accent: '#2346c9', onAccent: '#fff' }, false)).toContain('rx="0"');
});

test('long texts get a smaller type size', () => {
  expect(textSize('short')).toBeGreaterThan(textSize('x'.repeat(200)));
});

describe('a preview image', () => {
  let data = Buffer.alloc(0);
  let info = { width: 0, height: 0, channels: 3 };

  beforeAll(async () => {
    const png = await renderCard({
      label: 'Label',
      title: 'Title',
      text: 'A sentence for the preview.',
      address: 'example.com/page/',
    });
    ({ data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true }));
  });

  /** Pixels in the accent colour (#2346c9) inside a box. */
  const accent = (left: number, top: number, width: number, height: number) => {
    let count = 0;
    for (let y = top; y < top + height; y++) {
      for (let x = left; x < left + width; x++) {
        const at = (y * info.width + x) * info.channels;
        if (
          Math.abs((data[at] ?? 0) - 0x23) +
            Math.abs((data[at + 1] ?? 0) - 0x46) +
            Math.abs((data[at + 2] ?? 0) - 0xc9) <
          30
        ) {
          count++;
        }
      }
    }
    return count;
  };

  test('is a 1200 × 630 PNG', () => {
    expect({ width: info.width, height: info.height }).toEqual(OG_SIZE);
  });

  test('shows the icon in the top right corner', () => {
    expect(accent(OG_SIZE.width - 80 - 64, 60, 64, 90)).toBeGreaterThan(1000);
  });

  test('shows the accent rule above the address, inside the image', () => {
    expect(accent(80, OG_SIZE.height - 140, OG_SIZE.width - 160, 100)).toBeGreaterThan(1000);
  });
});
