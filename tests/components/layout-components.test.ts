import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import * as cheerio from 'cheerio';
import { beforeAll, describe, expect, test } from 'vitest';
import SiteFooter from '../../src/components/SiteFooter.astro';
import SiteHeader from '../../src/components/SiteHeader.astro';
import ThemeToggle from '../../src/components/ThemeToggle.astro';

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

describe('ThemeToggle', () => {
  test('is a button with an accessible name and a pressed state', async () => {
    const $ = cheerio.load(
      await container.renderToString(ThemeToggle, { props: { label: 'Dark theme' } }),
    );
    const button = $('button');
    expect(button.attr('type')).toBe('button');
    expect(button.attr('aria-pressed')).toBe('false');
    expect(button.is('[data-theme-toggle]')).toBe(true);
    expect(button.text().trim()).toBe('Dark theme');
  });

  test('hides its icon from screen readers', async () => {
    const $ = cheerio.load(
      await container.renderToString(ThemeToggle, { props: { label: 'Dark theme' } }),
    );
    expect($('svg').attr('aria-hidden')).toBe('true');
    expect($('svg').attr('focusable')).toBe('false');
  });
});

describe('SiteHeader', () => {
  test('links the name to the home page and includes the theme toggle', async () => {
    const $ = cheerio.load(
      await container.renderToString(SiteHeader, {
        props: { name: 'Test Name', themeToggleLabel: 'Dark theme' },
      }),
    );
    expect($('header a[href="/"]').text()).toBe('Test Name');
    expect($('header button[data-theme-toggle]')).toHaveLength(1);
  });
});

describe('SiteFooter', () => {
  test('shows the year and name, and its links in order', async () => {
    const $ = cheerio.load(
      await container.renderToString(SiteFooter, {
        props: {
          name: 'Test Name',
          year: 2031,
          links: [
            { href: 'https://github.com/example/site', label: 'Source' },
            { href: '/legal/', label: 'Legal' },
          ],
        },
      }),
    );
    expect($('footer').text()).toContain('© 2031 Test Name');
    const links = $('footer a')
      .toArray()
      .map((link) => [$(link).attr('href'), $(link).text()]);
    expect(links).toEqual([
      ['https://github.com/example/site', 'Source'],
      ['/legal/', 'Legal'],
    ]);
  });
});
