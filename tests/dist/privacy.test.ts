// cspell:ignore wäöüß zäöüß ZÄÖÜ strasse straße
/**
 * Privacy rules from the brief: no third-party requests (fonts and everything else are served
 * from this site), no email address in plain text, no phone number, and no street address
 * outside the Impressum.
 */
import { describe, expect, test } from 'vitest';
import { impressumSchema } from '../../src/lib/schemas';
import { legalUrls } from '../../src/lib/urls';
import { readYaml } from '../support/content';
import { SITE_ORIGIN, loadPages, textAssets } from '../support/dist';
import { fromRoot, read, relative } from '../support/files';

const pages = loadPages();
const { address } = impressumSchema.parse(readYaml(fromRoot('src/content/legal/impressum.yaml')));

/** Attributes through which a page makes the browser download something. */
const RESOURCE_ATTRIBUTES: Array<[selector: string, attribute: string]> = [
  ['link[rel~="stylesheet"], link[rel~="preload"], link[rel~="modulepreload"]', 'href'],
  ['link[rel~="icon"], link[rel~="apple-touch-icon"], link[rel~="manifest"]', 'href'],
  ['script[src]', 'src'],
  ['img[src], source[src], video[src], audio[src], track[src], iframe[src], embed[src]', 'src'],
  ['img[srcset], source[srcset]', 'srcset'],
  ['video[poster]', 'poster'],
  ['object[data]', 'data'],
];

const isForeign = (url: string): boolean =>
  /^(https?:)?\/\//i.test(url) && !url.startsWith(SITE_ORIGIN);

describe('no third-party requests', () => {
  test.each(pages)('$url loads resources from this site only', ({ $ }) => {
    const foreign = RESOURCE_ATTRIBUTES.flatMap(([selector, attribute]) =>
      $(selector)
        .toArray()
        .flatMap((element) =>
          ($(element).attr(attribute) ?? '')
            .split(',')
            .map((part) => part.trim().split(/\s+/)[0] ?? ''),
        )
        .filter(isForeign),
    );
    expect(foreign).toEqual([]);
  });

  test('stylesheets fetch nothing from other sites', () => {
    const foreign = textAssets()
      .filter((file) => file.endsWith('.css'))
      .flatMap((file) =>
        [...read(file).matchAll(/url\(\s*['"]?([^'")]+)/g)]
          .map((match) => match[1] ?? '')
          .filter(isForeign)
          .map((url) => `${relative(file)}: ${url}`),
      );
    expect(foreign).toEqual([]);
  });

  test('scripts contain no addresses of other sites', () => {
    const allowed = [SITE_ORIGIN, 'http://www.w3.org/'];
    const foreign = textAssets()
      .filter((file) => /\.m?js$/.test(file))
      .flatMap((file) =>
        [...read(file).matchAll(/https?:\/\/[^\s'"`)]+/g)]
          .map((match) => match[0])
          .filter((url) => !allowed.some((prefix) => url.startsWith(prefix)))
          .map((url) => `${relative(file)}: ${url}`),
      );
    expect(foreign).toEqual([]);
  });
});

describe('personal data', () => {
  const visibleText = (page: (typeof pages)[number]): string => page.$('body').text();

  test('no email address appears in plain text anywhere in the build', () => {
    const email = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
    const found = textAssets().flatMap((file) =>
      [...read(file).matchAll(email)]
        // Font and image files are not text; @-rules in CSS are not addresses.
        .map((match) => match[0])
        .filter((value) => !/^@?(?:font-face|media|supports|keyframes|import)/.test(value))
        .map((value) => `${relative(file)}: ${value}`),
    );
    expect(found).toEqual([]);
  });

  test.each(pages)('$url shows no phone number', (page) => {
    const phone = /(?:\+|\b00)\d{1,3}[\s\d/().-]{7,}\d|\b0\d{3,4}[\s/-]?\d{5,}\b/;
    expect(visibleText(page)).not.toMatch(phone);
  });

  const others = pages.filter((page) => page.url !== legalUrls.impressum);

  test.each(others)('$url shows no street address', (page) => {
    const text = visibleText(page);
    expect(text).not.toMatch(/\b\d{5}\s+[A-ZÄÖÜ][a-zäöüß]+/);
    expect(text).not.toMatch(/\b[\wäöüß-]+(?:straße|strasse|str\.)\s*\d+/i);
    // The Impressum's own address lines, whatever their format.
    expect(address.filter((line) => page.html.includes(line))).toEqual([]);
  });

  test('the Impressum shows the postal address, and asks search engines not to index it', () => {
    const impressum = pages.find((page) => page.url === legalUrls.impressum);
    expect(impressum).toBeDefined();
    const text = impressum ? visibleText(impressum) : '';
    expect(address.filter((line) => !text.includes(line))).toEqual([]);
    expect(impressum?.$('meta[name="robots"]').attr('content')).toBe('noindex');
  });
});
