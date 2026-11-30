/**
 * Content stays separate from design: no personal text, link or number from src/content may be
 * written directly into components, layouts, pages, styles or scripts.
 */
import { expect, test } from 'vitest';
import { contentDir, readYaml, stringLeaves } from '../support/content';
import { fromRoot, read, relative, walk } from '../support/files';

/** Values from the content files that would be a giveaway if they showed up in code. */
function personalValues(): string[] {
  const values = walk(contentDir)
    .filter((file) => /\.ya?ml$/.test(file))
    .flatMap((file) => stringLeaves(readYaml(file)))
    .map(({ text }) => text.trim())
    // Short words such as "en" are too common in code to count as personal text.
    .filter((text) => text.length >= 8);
  return [...new Set(values)];
}

const CODE_FOLDERS = ['components', 'layouts', 'pages', 'styles', 'scripts', 'lib'];

test('components, layouts, pages, styles and scripts contain no personal content', () => {
  const values = personalValues();
  expect(values.length).toBeGreaterThan(0);
  const offending: string[] = [];
  for (const folder of CODE_FOLDERS) {
    for (const file of walk(fromRoot('src', folder))) {
      const source = read(file);
      for (const value of values) {
        if (source.includes(value)) {
          offending.push(`${relative(file)} contains "${value}"; move it to src/content`);
        }
      }
    }
  }
  expect(offending).toEqual([]);
});
