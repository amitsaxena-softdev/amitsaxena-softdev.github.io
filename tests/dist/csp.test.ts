/**
 * Content Security Policy. GitHub Pages cannot send headers, so the policy is a meta tag on every
 * page. Everything inline must be allowed by a hash, and nothing may need 'unsafe-inline'.
 */
import { createHash } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import { loadPages } from '../support/dist';

const sha256 = (text: string): string =>
  `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

/** The policy split into directives: "script-src" → ["'self'", "'sha256-…'"]. */
function directives(policy: string): Map<string, string[]> {
  return new Map(
    policy
      .split(';')
      .map((part) => part.trim().split(/\s+/))
      .filter((tokens) => tokens[0])
      .map(([name, ...values]) => [name ?? '', values]),
  );
}

describe.each(loadPages())('$url', ({ $ }) => {
  const policy = $('meta[http-equiv="content-security-policy"]').attr('content') ?? '';
  const csp = directives(policy);

  test('has a policy that limits everything to this site', () => {
    expect(policy).not.toBe('');
    expect(csp.get('default-src')).toEqual(["'self'"]);
    expect(csp.get('object-src')).toEqual(["'none'"]);
    expect(csp.get('base-uri')).toEqual(["'self'"]);
    expect(csp.get('form-action')).toEqual(["'none'"]);
  });

  test('never allows unsafe inline code or eval', () => {
    expect(policy).not.toMatch(/unsafe-inline|unsafe-eval/);
  });

  test('allows every inline script by its hash', () => {
    const allowed = csp.get('script-src') ?? [];
    $('script:not([src])').each((_, script) => {
      expect(allowed).toContain(sha256($(script).text()));
    });
  });

  test('allows every inline style by its hash', () => {
    const allowed = csp.get('style-src') ?? [];
    $('style').each((_, style) => {
      expect(allowed).toContain(sha256($(style).text()));
    });
  });

  test('comes before every external resource and all of the body', () => {
    const head = $('head').children().toArray();
    const meta = head.findIndex((element) => $(element).is('meta[http-equiv]'));
    const firstExternal = head.findIndex((element) =>
      $(element).is('link[rel="stylesheet"], link[rel="modulepreload"], script[src]'),
    );
    expect(meta).toBeGreaterThanOrEqual(0);
    if (firstExternal >= 0) {
      expect(meta).toBeLessThan(firstExternal);
    }
  });

  test('uses no inline event handlers or style attributes (the policy would block them)', () => {
    const offending = $('*')
      .toArray()
      .flatMap((element) => {
        const tag = String($(element).prop('tagName') ?? '').toLowerCase();
        return Object.keys($(element).attr() ?? {})
          .filter((name) => name === 'style' || /^on[a-z]+$/.test(name))
          .map((name) => `<${tag} ${name}>`);
      });
    expect(offending).toEqual([]);
  });
});
