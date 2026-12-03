import { describe, expect, test } from 'vitest';
import { barWidths, formatScore, formatValue, scoreWidth } from '../../src/lib/chart';

describe('barWidths', () => {
  test('gives each value as a share of the largest, in per cent', () => {
    expect(barWidths([14.7, 0.56])).toEqual([100, 3.81]);
    expect(barWidths([2, 1, 4])).toEqual([50, 25, 100]);
  });

  test('gives zero-width bars when every value is zero', () => {
    expect(barWidths([0, 0])).toEqual([0, 0]);
  });
});

describe('formatValue', () => {
  test.each([
    [14.7, 's', '14.7 s'],
    [0.56, 's', '0.56 s'],
    [4968, 'triangles', '4,968 triangles'],
    [1.23456, 'ms', '1.235 ms'],
  ])('%d %s → %s', (value, unit, expected) => {
    expect(formatValue(value, unit)).toBe(expected);
  });

  test('prints a plain count without a unit', () => {
    expect(formatValue(66)).toBe('66');
    expect(formatValue(4968)).toBe('4,968');
  });
});

describe('formatScore', () => {
  test.each([
    [0.988, '0.988'],
    [0.95, '0.950'],
    [1, '1.000'],
    [0, '0.000'],
    [0.9876, '0.988'],
  ])('%d → %s', (value, expected) => {
    expect(formatScore(value)).toBe(expected);
  });
});

describe('scoreWidth', () => {
  test('gives a score from 0 to 1 as a width in per cent, with two decimals', () => {
    expect([0, 0.286, 0.9876, 1].map(scoreWidth)).toEqual([0, 28.6, 98.76, 100]);
  });

  test('keeps the bar inside its track', () => {
    expect([-0.5, 1.5].map(scoreWidth)).toEqual([0, 100]);
  });
});
