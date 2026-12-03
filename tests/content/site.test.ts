// cspell:ignore nmae
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, test } from 'vitest';
import { siteSchema } from '../../src/lib/schemas';
import { contentDir, loadSite, problems, readYaml } from '../support/content';
import { fromRoot } from '../support/files';

const raw = readYaml(fromRoot('src/content/site.yaml')) as Record<string, unknown>;
const check = (value: unknown) => problems(siteSchema, value);

describe('src/content/site.yaml', () => {
  test('matches the schema', () => {
    expect(check(raw)).toEqual([]);
  });

  test('a misspelled field name is reported by name', () => {
    const messages = check({ ...raw, nmae: 'Typo' }).join('\n');
    expect(messages).toContain('nmae');
  });

  test('a missing field is reported with its path', () => {
    const withoutHero = { ...raw };
    delete withoutHero['hero'];
    expect(check(withoutHero)).toEqual([expect.stringMatching(/^hero:/)]);
  });

  test('links must use https and the expected sites', () => {
    const links = raw['links'] as Record<string, string>;
    expect(check({ ...raw, links: { ...links, github: 'http://github.com/x' } })).toEqual([
      expect.stringMatching(/^links\.github:/),
    ]);
    expect(check({ ...raw, links: { ...links, linkedin: 'https://example.com/x' } })).toEqual([
      expect.stringMatching(/^links\.linkedin:/),
    ]);
  });

  test('the search description must fit search results', () => {
    const seo = raw['seo'] as Record<string, string>;
    const tooLong = 'x'.repeat(161);
    expect(check({ ...raw, seo: { ...seo, description: tooLong } }).join('\n')).toMatch(
      /at most 160 characters/,
    );
  });

  test('the email address is kept in two parts, never written out whole', () => {
    const contact = raw['contact'] as Record<string, unknown>;
    const whole = { user: 'name@example.com', domain: 'example.com' };
    expect(check({ ...raw, contact: { ...contact, email: whole } })).toEqual([
      expect.stringMatching(/^contact\.email\.user: .*before the @/),
    ]);
  });

  test('the About section needs one to four paragraphs of reasonable length', () => {
    expect(check({ ...raw, about: [] })).toEqual([
      expect.stringMatching(/^about: add at least one About paragraph/),
    ]);
    expect(check({ ...raw, about: ['Too short.'] })).toEqual([
      expect.stringMatching(/^about\.0: an About paragraph needs at least 40 characters/),
    ]);
    const paragraph = 'A paragraph that is long enough to pass the check.';
    expect(check({ ...raw, about: Array.from({ length: 5 }, () => paragraph) })).toEqual([
      expect.stringMatching(/^about: the About section has at most four paragraphs/),
    ]);
  });

  test('files must be inside src/content and of the right type', () => {
    const cv = raw['cv'] as Record<string, unknown>;
    expect(check({ ...raw, cv: { ...cv, file: '/Users/someone/cv.pdf' } })).toEqual([
      expect.stringMatching(/^cv\.file: must be a file inside src\/content/),
    ]);
    const photo = raw['photo'] as Record<string, unknown>;
    expect(check({ ...raw, photo: { ...photo, src: './photo/portrait.png' } })).toEqual([
      expect.stringMatching(/^photo\.src: must be a file inside src\/content/),
    ]);
  });
});

const site = loadSite();
const inContent = (file: string): string => path.join(contentDir, file);

describe('the photo', () => {
  const file = inContent(site.photo.src);

  test('exists where site.yaml says', () => {
    expect(existsSync(file), site.photo.src).toBe(true);
  });

  test('is a square JPEG of at least 400 × 400 pixels', async () => {
    const { format, width, height } = await sharp(file).metadata();
    expect(format).toBe('jpeg');
    expect(width).toBe(height);
    expect(width).toBeGreaterThanOrEqual(400);
  });

  test('carries no metadata: no camera data, location, XMP or IPTC (npm run photo removes it)', async () => {
    const { exif, xmp, iptc } = await sharp(file).metadata();
    expect({ exif, xmp, iptc }).toEqual({ exif: undefined, xmp: undefined, iptc: undefined });
  });
});

describe('the CV', () => {
  const file = inContent(site.cv.file);

  test('is a PDF', () => {
    expect(readFileSync(file).subarray(0, 5).toString('latin1')).toBe('%PDF-');
  });

  test('is named like CV_First_Last.pdf, which is also the name of the download', () => {
    expect(path.basename(file)).toMatch(/^CV(?:_\p{Lu}[\p{L}-]*)+\.pdf$/u);
  });
});
