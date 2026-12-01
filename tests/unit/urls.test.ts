import { describe, expect, test } from 'vitest';
import { displayUrl, fileName } from '../../src/lib/urls';

describe('displayUrl', () => {
  test.each([
    ['https://www.example.com/in/someone-123/', 'example.com/in/someone-123'],
    ['https://github.com/someone', 'github.com/someone'],
    ['https://example.com/', 'example.com'],
  ])('%s → %s', (url, expected) => {
    expect(displayUrl(url)).toBe(expected);
  });
});

describe('fileName', () => {
  test.each([
    ['./cv/CV_Test_Name.pdf', 'CV_Test_Name.pdf'],
    ['./a/b/c.pdf', 'c.pdf'],
    ['file.pdf', 'file.pdf'],
  ])('%s → %s', (input, expected) => {
    expect(fileName(input)).toBe(expected);
  });
});
