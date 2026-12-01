/**
 * What the build tells browsers, search engines and link previews: the Open Graph and X tags with
 * a 1200 × 630 preview image, the favicons, which pages ask not to be indexed, the sitemap, the
 * robots.txt, the footer links to the legal pages, and the 404 page.
 */
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { describe, expect, test } from 'vitest';
import { legalUrls } from '../../src/lib/urls';
import { SITE_ORIGIN, fileForUrlPath, loadPages } from '../support/dist';

const pages = loadPages();
const indexed = pages.filter(
  ({ url, $ }) => url !== '/404.html' && $('meta[name="robots"]').attr('content') !== 'noindex',
);
const meta = (page: (typeof pages)[number], property: string) =>
  page.$(`meta[property="${property}"], meta[name="${property}"]`).attr('content') ?? '';
const built = (url: string) => {
  const file = fileForUrlPath(new URL(url, SITE_ORIGIN).pathname);
  if (!file) {
    throw new Error(`${url} is missing from dist/`);
  }
  return file;
};

describe.each(pages)('$url', (page) => {
  test('describes itself for link previews', () => {
    const title = page.$('head > title').text();
    expect(meta(page, 'og:title')).toBe(title);
    expect(meta(page, 'og:description')).toBe(page.$('meta[name="description"]').attr('content'));
    expect(meta(page, 'og:url')).toBe(page.$('link[rel="canonical"]').attr('href'));
    expect(meta(page, 'og:type')).toBe('website');
    expect(meta(page, 'og:image:alt')).toBe(title);
    expect(meta(page, 'twitter:card')).toBe('summary_large_image');
  });

  test('has a 1200 × 630 PNG preview image on this site', async () => {
    const image = meta(page, 'og:image');
    expect(image.startsWith(`${SITE_ORIGIN}/`)).toBe(true);
    const { format, width, height } = await sharp(built(image)).metadata();
    expect({ format, width, height }).toEqual({ format: 'png', width: 1200, height: 630 });
    expect([meta(page, 'og:image:width'), meta(page, 'og:image:height')]).toEqual(['1200', '630']);
  });

  test('links its icons, and they exist', async () => {
    const icons = page.$('link[rel="icon"], link[rel="apple-touch-icon"]');
    expect(icons).toHaveLength(3);
    expect(readFileSync(built('/favicon.svg'), 'utf8')).toMatch(/^<svg [^>]*viewBox="0 0 32 32"/);
    expect((await sharp(built('/favicon-32.png')).metadata()).width).toBe(32);
    expect((await sharp(built('/apple-touch-icon.png')).metadata()).width).toBe(180);
  });

  test('links the legal pages in its footer', () => {
    const hrefs = page
      .$('body > footer a')
      .toArray()
      .map((link) => page.$(link).attr('href'));
    expect(hrefs).toEqual(expect.arrayContaining([legalUrls.impressum, legalUrls.privacy]));
  });
});

test('only the legal pages ask search engines not to index them', () => {
  const hidden = pages
    .filter(({ $ }) => $('meta[name="robots"]').attr('content') === 'noindex')
    .map(({ url }) => url);
  expect(hidden.sort()).toEqual([legalUrls.privacy, legalUrls.impressum].sort());
});

test('each page with its own content has its own preview image', () => {
  const images = indexed.map((page) => meta(page, 'og:image'));
  expect(new Set(images).size).toBe(images.length);
});

describe('sitemap and robots.txt', () => {
  const sitemap = readFileSync(built('/sitemap.xml'), 'utf8');

  test('the sitemap lists exactly the pages meant to be found', () => {
    const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    const expected = indexed.map(({ $ }) => $('link[rel="canonical"]').attr('href'));
    expect(listed.sort()).toEqual(expected.sort());
    expect(sitemap).toMatch(/^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  });

  test('robots.txt allows crawling and names the sitemap', () => {
    const robots = readFileSync(built('/robots.txt'), 'utf8');
    expect(robots).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`);
    expect(robots).not.toMatch(/^Disallow: \/$/m);
  });
});

describe('the 404 page', () => {
  const notFound = pages.find(({ url }) => url === '/404.html');

  test('exists, with one heading and a way back home', () => {
    expect(notFound).toBeDefined();
    expect(notFound?.$('h1')).toHaveLength(1);
    expect(notFound?.$('main a[href="/"]')).toHaveLength(1);
  });
});
