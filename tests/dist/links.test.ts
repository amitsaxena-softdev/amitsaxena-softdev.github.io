/** Every internal link and in-page anchor in the build leads somewhere. */
import { describe, expect, test } from 'vitest';
import { SITE_ORIGIN, fileForUrlPath, loadPages } from '../support/dist';
import { read } from '../support/files';

const pages = loadPages();

/** Element ids per built file, to check `#fragment` targets. */
const idsOf = new Map<string, Set<string>>();
function ids(file: string): Set<string> {
  let found = idsOf.get(file);
  if (!found) {
    found = new Set([...read(file).matchAll(/\sid="([^"]+)"/g)].map((match) => match[1] ?? ''));
    idsOf.set(file, found);
  }
  return found;
}

describe.each(pages)('$url', ({ $, url, file }) => {
  const hrefs = $('a[href]')
    .toArray()
    .map((link) => $(link).attr('href') ?? '');

  test('internal links lead to built pages and existing anchors', () => {
    const broken: string[] = [];
    for (const href of hrefs) {
      if (
        /^(mailto|tel):/i.test(href) ||
        (/^[a-z]+:/i.test(href) && !href.startsWith(SITE_ORIGIN))
      ) {
        continue;
      }
      const target = new URL(href, new URL(url, SITE_ORIGIN));
      const targetFile = target.pathname === url ? file : fileForUrlPath(target.pathname);
      if (!targetFile) {
        broken.push(`${href} (no page at ${target.pathname})`);
      } else if (target.hash && !ids(targetFile).has(decodeURIComponent(target.hash.slice(1)))) {
        broken.push(`${href} (no element with id "${target.hash.slice(1)}")`);
      }
    }
    expect(broken).toEqual([]);
  });

  test('internal page links end with a slash, so they need no redirect', () => {
    const withoutSlash = hrefs.filter(
      (href) =>
        href.startsWith('/') && !href.startsWith('//') && !/(\/|\.\w+)([?#].*)?$/.test(href),
    );
    expect(withoutSlash).toEqual([]);
  });

  test('external links use https', () => {
    expect(hrefs.filter((href) => href.startsWith('http://'))).toEqual([]);
  });
});
