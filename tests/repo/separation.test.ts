/**
 * Content stays separate from design: no personal text, link or number from src/content may be
 * written directly into components, layouts, pages, styles or scripts.
 */
import { expect, test } from 'vitest';
import { contentTexts } from '../support/content';
import { fromRoot, read, relative, walk } from '../support/files';

/**
 * Texts from the content files (YAML values and Markdown front matter) that would be a giveaway
 * if they showed up in code.
 */
function personalValues(): string[] {
  const values = contentTexts()
    .filter(({ at }) => at !== 'body')
    .map(({ text }) => text.trim())
    // Short words such as "en" are too common in code to count as personal text.
    .filter((text) => text.length >= 8);
  return [...new Set(values)];
}

/**
 * Finds a value as a whole word or phrase: "Projects" in a heading counts, but not inside an
 * identifier such as `getProjects`.
 */
const asWhole = (value: string): RegExp =>
  new RegExp(
    `(?<![\\p{L}\\p{N}_])${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}_])`,
    'u',
  );

const CODE_FOLDERS = ['components', 'layouts', 'pages', 'styles', 'scripts', 'lib'];

test('components, layouts, pages, styles and scripts contain no personal content', () => {
  const values = personalValues();
  expect(values.length).toBeGreaterThan(0);
  const offending: string[] = [];
  for (const folder of CODE_FOLDERS) {
    for (const file of walk(fromRoot('src', folder))) {
      const source = read(file);
      for (const value of values) {
        if (asWhole(value).test(source)) {
          offending.push(`${relative(file)} contains "${value}"; move it to src/content`);
        }
      }
    }
  }
  expect(offending).toEqual([]);
});

test('the check finds whole phrases but not parts of identifiers', () => {
  expect(asWhole('Projects').test('<h2>Projects</h2>')).toBe(true);
  expect(asWhole('Projects').test('const items = await getProjects();')).toBe(false);
  expect(asWhole('./photo/portrait.jpg').test("src: './photo/portrait.jpg'")).toBe(true);
});
