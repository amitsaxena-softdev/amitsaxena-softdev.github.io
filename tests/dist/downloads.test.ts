/**
 * Files in the build besides pages: the CV download, and images, which must carry no camera or
 * location data and must have alt text and fixed dimensions wherever a page shows them.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, test } from 'vitest';
import { loadSite } from '../support/content';
import { distDir, fileForUrlPath, loadPages } from '../support/dist';
import { fromRoot, relative, walk } from '../support/files';

const site = loadSite();
const pages = loadPages();

describe('the CV', () => {
  const url = `/${path.basename(site.cv.file)}`;

  test('the home page links to it', () => {
    const home = pages.find((page) => page.url === '/');
    expect(home?.$(`a[href="${url}"]`).length).toBeGreaterThan(0);
  });

  test('is served at the site root under its own name, unchanged', () => {
    const built = fileForUrlPath(url);
    expect(built, `${url} is missing from dist/`).toBeDefined();
    const source = readFileSync(fromRoot('src/content', site.cv.file));
    expect(readFileSync(built ?? '').equals(source)).toBe(true);
  });
});

describe('images', () => {
  const images = walk(distDir).filter((file) => /\.(jpe?g|png|webp|avif|gif)$/i.test(file));

  test('the build contains images', () => {
    expect(images.length).toBeGreaterThan(0);
  });

  test.each(images.map((file) => [relative(file), file]))(
    '%s carries no metadata (camera data, location, XMP, IPTC)',
    async (_, file) => {
      const { exif, xmp, iptc } = await sharp(file ?? '').metadata();
      expect({ exif, xmp, iptc }).toEqual({ exif: undefined, xmp: undefined, iptc: undefined });
    },
  );

  test.each(pages)('$url: every image has alt text, a width and a height', ({ $ }) => {
    const incomplete = $('img')
      .toArray()
      .filter((image) => ['alt', 'width', 'height'].some((name) => !$(image).is(`[${name}]`)))
      .map((image) => $(image).attr('src') ?? '(no src)');
    expect(incomplete).toEqual([]);
  });
});
