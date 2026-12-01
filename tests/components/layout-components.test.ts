import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import * as cheerio from 'cheerio';
import { beforeAll, describe, expect, test } from 'vitest';
import ExternalLink from '../../src/components/ExternalLink.astro';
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
  const render = async () =>
    cheerio.load(
      await container.renderToString(SiteHeader, {
        props: {
          name: 'Test Name',
          themeToggleLabel: 'Dark theme',
          cv: { href: '/CV_Test_Name.pdf', label: 'CV' },
          newTab: 'new tab',
        },
      }),
    );

  test('links the name to the home page and includes the theme toggle', async () => {
    const $ = await render();
    expect($('header a[href="/"]').text().trim()).toBe('Test Name');
    expect($('header button[data-theme-toggle]')).toHaveLength(1);
  });

  test('links the CV, opening in a new tab', async () => {
    const $ = await render();
    const cv = $('header a[href="/CV_Test_Name.pdf"]');
    expect(cv.attr('target')).toBe('_blank');
    expect(cv.text().replace(/\s+/g, ' ').trim()).toBe('CV (new tab)');
  });
});

describe('ExternalLink', () => {
  test('opens a new tab, safely, and says so to screen readers', async () => {
    const $ = cheerio.load(
      await container.renderToString(ExternalLink, {
        props: { href: 'https://example.com/', newTab: 'opens in a new tab', class: 'link' },
        slots: { default: 'Example' },
      }),
    );
    const link = $('a');
    expect(link.attr('href')).toBe('https://example.com/');
    expect(link.attr('target')).toBe('_blank');
    expect(link.attr('rel')).toBe('noopener noreferrer');
    expect(link.attr('class')).toBe('link');
    expect(link.find('.visually-hidden').text()).toBe(' (opens in a new tab)');
    expect(link.text()).toBe('Example (opens in a new tab)');
  });
});

describe('SiteFooter', () => {
  test('shows the year and name and links the source code', async () => {
    const $ = cheerio.load(
      await container.renderToString(SiteFooter, {
        props: {
          name: 'Test Name',
          year: 2031,
          sourceUrl: 'https://github.com/example/site',
          sourceLabel: 'Source',
          newTab: 'new tab',
        },
      }),
    );
    expect($('footer').text()).toContain('© 2031 Test Name');
    const link = $('footer a');
    expect(link.attr('href')).toBe('https://github.com/example/site');
    expect(link.attr('target')).toBe('_blank');
    expect(link.text()).toBe('Source (new tab)');
  });
});
