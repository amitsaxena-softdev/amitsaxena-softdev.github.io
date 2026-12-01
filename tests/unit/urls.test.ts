import { describe, expect, test } from 'vitest';
import { displayUrl, fileName, opensInNewTab, projectUrl } from '../../src/lib/urls';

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

test('projectUrl gives the page of a project folder', () => {
  expect(projectUrl('ray-tracer')).toBe('/projects/ray-tracer/');
});

describe('opensInNewTab', () => {
  const origin = 'https://example.github.io';

  test.each([
    ['https://github.com/someone', true],
    ['http://example.com/page', true],
    ['/CV_Test_Name.pdf', true],
    ['/files/paper.pdf?download=1', true],
    ['https://example.github.io/projects/', false],
    ['/projects/game/', false],
    ['/#projects', false],
    ['#main', false],
    ['mailto:someone@example.com', false],
  ])('%s → %s', (href, expected) => {
    expect(opensInNewTab(href, origin)).toBe(expected);
  });
});
