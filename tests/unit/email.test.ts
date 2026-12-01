// @vitest-environment happy-dom
// cspell:ignore elpmaxe
import { beforeEach, describe, expect, test } from 'vitest';
import { decodeAddress, encodeAddress } from '../../src/lib/email';
import { initEmailReveal } from '../../src/scripts/email';

describe('encodeAddress and decodeAddress', () => {
  test('an encoded address decodes to the original', () => {
    expect(decodeAddress(encodeAddress('first.last+site', 'example.co.uk'))).toBe(
      'first.last+site@example.co.uk',
    );
  });

  test('the encoded form shows neither the address nor an @', () => {
    expect(encodeAddress('someone', 'example.com')).not.toMatch(/@|someone|example/);
  });

  test.each(['', 'not base64 !', btoa('no at sign'), btoa('moc.elpmaxe@')])(
    'rejects %j',
    (input) => {
      expect(decodeAddress(input)).toBeUndefined();
    },
  );
});

describe('initEmailReveal', () => {
  const markup = (encoded: string) =>
    `<p><span data-email="${encoded}"><button type="button">Show</button></span></p>`;
  const button = () => document.querySelector('button');
  const link = () => document.querySelector('a');

  beforeEach(() => {
    document.body.innerHTML = '';
  });

  test('pressing the button shows the address as a mailto link and focuses it', () => {
    document.body.innerHTML = markup(encodeAddress('someone', 'example.com'));
    initEmailReveal(document);
    expect(document.body.textContent).not.toContain('@');

    button()?.click();

    expect(link()?.getAttribute('href')).toBe('mailto:someone@example.com');
    expect(link()?.textContent).toBe('someone@example.com');
    expect(document.activeElement).toBe(link());
    expect(button()).toBeNull();
  });

  test('uses the page document by default', () => {
    document.body.innerHTML = markup(encodeAddress('someone', 'example.com'));
    initEmailReveal();
    button()?.click();
    expect(link()).not.toBeNull();
  });

  test('keeps the button when the encoded address is broken', () => {
    document.body.innerHTML = markup('broken');
    initEmailReveal(document);
    button()?.click();
    expect(link()).toBeNull();
    expect(button()).not.toBeNull();
  });

  test('skips a holder without a button', () => {
    document.body.innerHTML = `<span data-email="${encodeAddress('a', 'example.com')}"></span>`;
    expect(() => initEmailReveal(document)).not.toThrow();
  });
});
