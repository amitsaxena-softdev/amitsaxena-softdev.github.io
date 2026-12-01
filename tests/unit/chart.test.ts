import { describe, expect, test } from 'vitest';
import { barWidths, formatValue } from '../../src/lib/chart';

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
});
