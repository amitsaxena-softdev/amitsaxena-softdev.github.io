import { describe, expect, test } from 'vitest';
import { byStartDescending, formatMonth } from '../../src/lib/dates';

describe('formatMonth', () => {
  test.each([
    ['2025-10', 'Oct 2025'],
    ['2024-09', 'Sep 2024'],
    ['2024-01', 'Jan 2024'],
    ['2027-12', 'Dec 2027'],
  ])('%s → %s', (input, expected) => {
    expect(formatMonth(input)).toBe(expected);
  });

  test.each(['2025-13', '2025-00', '2025-1', 'Oct 2025', ''])('rejects %j', (input) => {
    expect(() => formatMonth(input)).toThrow(/YYYY-MM/);
  });
});

test('byStartDescending puts the latest start first', () => {
  const entries = [{ start: '2023-10' }, { start: '2025-10' }, { start: '2024-07' }];
  expect(entries.sort(byStartDescending).map((entry) => entry.start)).toEqual([
    '2025-10',
    '2024-07',
    '2023-10',
  ]);
});
