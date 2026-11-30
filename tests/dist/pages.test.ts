/** Every built page: language, title, description, canonical URL, headings and landmarks. */
import { describe, expect, test } from 'vitest';
import { SITE_ORIGIN, contentPages } from '../support/dist';

const pages = contentPages();

test('the build contains pages', () => {
  expect(pages.length).toBeGreaterThan(0);
});

describe.each(pages)('$url', ({ $, url }) => {
  test('declares its language', () => {
    expect($('html').attr('lang')).toBe('en');
  });

  test('has a title of at most 70 characters', () => {
    const title = $('head > title').text().trim();
    expect(title.length).toBeGreaterThan(0);
    expect(title.length).toBeLessThanOrEqual(70);
  });

  test('has a description of 50 to 160 characters', () => {
    const description = $('meta[name="description"]').attr('content') ?? '';
    expect(description.length).toBeGreaterThanOrEqual(50);
    expect(description.length).toBeLessThanOrEqual(160);
  });

  test('has a canonical URL on the production site', () => {
    expect($('link[rel="canonical"]').attr('href')).toBe(new URL(url, SITE_ORIGIN).href);
  });

  test('has a responsive viewport and UTF-8 encoding', () => {
    expect($('meta[name="viewport"]').attr('content')).toBe('width=device-width, initial-scale=1');
    expect($('meta[charset]').attr('charset')?.toLowerCase()).toBe('utf-8');
  });

  test('has exactly one main heading', () => {
    expect($('h1')).toHaveLength(1);
  });

  test('does not skip heading levels', () => {
    const levels = $('h1, h2, h3, h4, h5, h6')
      .toArray()
      .map((heading) => Number(heading.tagName.slice(1)));
    levels.forEach((level, index) => {
      if (index > 0) {
        expect(level - (levels[index - 1] ?? level)).toBeLessThanOrEqual(1);
      }
    });
  });

  test('starts with a skip link to the main content', () => {
    const first = $('body a, body button').first();
    expect(first.attr('href')).toBe('#main');
    expect($('main#main')).toHaveLength(1);
  });

  test('has one banner, one main and one content-info landmark', () => {
    expect($('body > header')).toHaveLength(1);
    expect($('main')).toHaveLength(1);
    expect($('body > footer')).toHaveLength(1);
  });

  test('advertises no generator', () => {
    expect($('meta[name="generator"]')).toHaveLength(0);
  });
});

test('every page has its own title', () => {
  const titles = pages.map(({ $ }) => $('head > title').text().trim());
  expect(new Set(titles).size).toBe(titles.length);
});
