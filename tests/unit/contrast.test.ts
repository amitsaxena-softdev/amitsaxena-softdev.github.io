import { describe, expect, test } from 'vitest';
import { contrastRatio, parseHex, relativeLuminance, toRgb } from '../support/contrast';

describe('WCAG contrast helper', () => {
  test('black on white is 21:1, whichever colour comes first', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#fff', '#000')).toBeCloseTo(21, 5);
  });

  test('#777 on white is just below the AA threshold (4.48:1)', () => {
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
  });

  test('white has luminance 1 and black 0', () => {
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 5);
    expect(relativeLuminance('#000000')).toBe(0);
  });

  test('reads three- and six-digit colours', () => {
    expect(parseHex('#fa0')).toEqual([255, 170, 0]);
    expect(parseHex('#2346C9')).toEqual([35, 70, 201]);
  });

  test('rejects anything that is not a hex colour', () => {
    expect(() => parseHex('rgb(0, 0, 0)')).toThrow(/hex colour/);
    expect(() => parseHex('#12345')).toThrow(/hex colour/);
  });

  test('formats colours the way browsers report them', () => {
    expect(toRgb('#f6f5f1')).toBe('rgb(246, 245, 241)');
  });
});
