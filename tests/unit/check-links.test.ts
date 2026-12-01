/** scripts/check-links.mjs: the weekly check of the links to other websites. */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { checkLink, externalLinks, refusesChecks } from '../../scripts/check-links.mjs';

const ORIGIN = 'https://example.github.io';

describe('externalLinks', () => {
  test('finds the links to other websites and skips links within the site', () => {
    const html = `
      <a href="/">Home</a>
      <a href="/projects/one/">Project</a>
      <a href="#contact">Contact</a>
      <a href="${ORIGIN}/projects/one/">The same site, written out</a>
      <a class="link" href="https://github.com/example">GitHub</a>
      <a href="http://example.org/page?a=1&amp;b=2">Example</a>
      <a>No address</a>
      <noscript><a href="https://example.com/app">Without scripts</a></noscript>`;
    expect(externalLinks(html, ORIGIN)).toEqual([
      'https://github.com/example',
      'http://example.org/page?a=1&b=2',
      'https://example.com/app',
    ]);
  });
});

describe('refusesChecks', () => {
  test("LinkedIn's 999 and any site's 429 only mean that the site refuses automated checks", () => {
    expect(refusesChecks('https://www.linkedin.com/in/someone/', 999)).toBe(true);
    expect(refusesChecks('https://example.org/', 429)).toBe(true);
    expect(refusesChecks('https://example.org/', 999)).toBe(false);
    expect(refusesChecks('https://www.linkedin.com/in/someone/', 404)).toBe(false);
    expect(refusesChecks('https://example.org/', 'ENOTFOUND')).toBe(false);
  });
});

describe('checkLink', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  /** Answers each request with the next status, or fails it with the next error. */
  function answers(...replies: (number | Error)[]) {
    const methods: string[] = [];
    vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => {
      methods.push(init?.method ?? 'GET');
      const reply = replies.shift() ?? new Error('no answer prepared');
      if (reply instanceof Error) {
        throw reply;
      }
      // A plain object: Response cannot carry LinkedIn's status 999.
      return { ok: reply >= 200 && reply < 300, status: reply };
    });
    return methods;
  }

  test('a success on HEAD is enough', async () => {
    const methods = answers(200);
    expect(await checkLink('https://example.org/')).toEqual({ result: 'ok', status: 200 });
    expect(methods).toEqual(['HEAD']);
  });

  test('asks again with GET when a site does not answer HEAD', async () => {
    const methods = answers(405, 200);
    expect(await checkLink('https://example.org/')).toEqual({ result: 'ok', status: 200 });
    expect(methods).toEqual(['HEAD', 'GET']);
  });

  test('a missing page is broken', async () => {
    answers(404, 404);
    expect(await checkLink('https://example.org/gone')).toEqual({ result: 'broken', status: 404 });
  });

  test('a site that does not answer is broken, named by the network error', async () => {
    const timeout = new DOMException('The operation timed out.', 'TimeoutError');
    const unknownHost = new TypeError('fetch failed', { cause: { code: 'ENOTFOUND' } });
    answers(timeout, unknownHost);
    expect(await checkLink('https://example.invalid/')).toEqual({
      result: 'broken',
      status: 'ENOTFOUND',
    });
    answers(timeout, timeout);
    expect(await checkLink('https://example.org/slow')).toEqual({
      result: 'broken',
      status: 'TimeoutError',
    });
  });

  test("LinkedIn's 999 is listed as unchecked, not as broken", async () => {
    answers(999, 999);
    expect(await checkLink('https://www.linkedin.com/in/someone/')).toEqual({
      result: 'unchecked',
      status: 999,
    });
  });
});
