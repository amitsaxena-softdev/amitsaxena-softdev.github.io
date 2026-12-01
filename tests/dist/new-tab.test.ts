/**
 * Links to other websites and to files (the CV) open in a new tab, safely, and say so to screen
 * readers; links between the site's pages stay in the same tab. The CV is linked once per page.
 */
import { describe, expect, test } from 'vitest';
import { opensInNewTab } from '../../src/lib/urls';
import { loadSite } from '../support/content';
import { SITE_ORIGIN, loadPages } from '../support/dist';

const site = loadSite();

describe.each(loadPages())('$url', ({ $ }) => {
  const links = $('a[href]')
    .toArray()
    .map((link) => $(link));

  test('links to other websites and to files open in a new tab and say so', () => {
    const wrong = links
      .filter((link) => opensInNewTab(link.attr('href') ?? '', SITE_ORIGIN))
      .filter(
        (link) =>
          link.attr('target') !== '_blank' ||
          link.attr('rel') !== 'noopener noreferrer' ||
          link.find('.visually-hidden').text() !== ` (${site.labels.newTab})`,
      )
      .map((link) => link.attr('href'));
    expect(wrong).toEqual([]);
  });

  test('links between pages stay in the same tab', () => {
    const wrong = links
      .filter((link) => !opensInNewTab(link.attr('href') ?? '', SITE_ORIGIN))
      .filter((link) => link.attr('target') !== undefined)
      .map((link) => link.attr('href'));
    expect(wrong).toEqual([]);
  });

  test('links the CV once, in the header', () => {
    const cv = links.filter((link) => /\.pdf$/i.test(link.attr('href') ?? ''));
    expect(cv).toHaveLength(1);
    expect(cv[0]?.closest('body > header')).toHaveLength(1);
  });
});
