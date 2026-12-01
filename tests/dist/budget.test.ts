/**
 * Performance budget for each page, measured the way GitHub Pages serves it: text
 * gzip-compressed, fonts and images as they are. Fonts count in full (every weight the page
 * declares), which is the worst case.
 *
 * The first visit is what loads before the visitor scrolls: everything except images marked
 * `loading="lazy"`, which browsers fetch only when they come near the screen. Those count towards
 * the whole page instead, which is everything a visitor downloads by scrolling to the end.
 * Images count with their `src` file; on large or sharp screens the browser may pick a larger
 * one from `srcset`.
 */
import { gzipSync } from 'node:zlib';
import { describe, expect, test } from 'vitest';
import { bytesOf, fileForUrlPath, loadPages } from '../support/dist';
import { read } from '../support/files';

const KB = 1024;
const BUDGET = {
  html: 20 * KB,
  css: 20 * KB,
  js: 5 * KB,
  fonts: 110 * KB,
  firstVisit: 150 * KB,
  wholePage: 300 * KB,
};

const gzip = (text: string | Buffer): number => gzipSync(text).length;

function file(urlPath: string): string {
  const found = fileForUrlPath(urlPath);
  if (!found) {
    throw new Error(`Referenced file is missing from dist/: ${urlPath}`);
  }
  return found;
}

describe.each(loadPages())('$url', ({ $, html }) => {
  const stylesheets = $('link[rel="stylesheet"]')
    .toArray()
    .map((link) => file($(link).attr('href') ?? ''));
  const scripts = $('script[src], link[rel="modulepreload"]')
    .toArray()
    .map((element) => file($(element).attr('src') ?? $(element).attr('href') ?? ''));
  const inlineScripts = $('script:not([src])')
    .toArray()
    .map((script) => $(script).text())
    .join('\n');
  const css = [html, ...stylesheets.map(read)].join('\n');
  const fonts = [
    ...new Set([...css.matchAll(/url\("?([^")]+\.woff2)"?\)/g)].map((m) => m[1] ?? '')),
  ];
  const imageBytes = (selector: string) =>
    $(selector)
      .toArray()
      .reduce((sum, image) => sum + bytesOf(file($(image).attr('src') ?? '')).length, 0);

  const size = {
    html: gzip(html),
    css: stylesheets.reduce((sum, sheet) => sum + gzip(bytesOf(sheet)), 0),
    js: scripts.reduce((sum, script) => sum + gzip(bytesOf(script)), 0) + gzip(inlineScripts),
    fonts: fonts.reduce((sum, font) => sum + bytesOf(file(font)).length, 0),
    images: imageBytes('img[src]:not([loading="lazy"])'),
    lazyImages: imageBytes('img[src][loading="lazy"]'),
  };
  const firstVisit = size.html + size.css + size.js + size.fonts + size.images;

  test('HTML stays within 20 KB', () => expect(size.html).toBeLessThanOrEqual(BUDGET.html));
  test('CSS stays within 20 KB', () => expect(size.css).toBeLessThanOrEqual(BUDGET.css));
  test('JavaScript on first load stays within 5 KB', () =>
    expect(size.js).toBeLessThanOrEqual(BUDGET.js));
  test('fonts stay within 110 KB', () => expect(size.fonts).toBeLessThanOrEqual(BUDGET.fonts));
  test('the first visit stays within 150 KB', () =>
    expect(firstVisit).toBeLessThanOrEqual(BUDGET.firstVisit));
  test('the whole page, lazy images included, stays within 300 KB', () =>
    expect(firstVisit + size.lazyImages).toBeLessThanOrEqual(BUDGET.wholePage));
});
