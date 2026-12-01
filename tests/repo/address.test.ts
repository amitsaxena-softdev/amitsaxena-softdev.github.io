/**
 * The postal address appears in one file of the repository: the Impressum's content. Not in the
 * other content, the code, the documentation or the tests (tests/dist/privacy.test.ts checks the
 * built pages).
 */
import { expect, test } from 'vitest';
import { impressumSchema } from '../../src/lib/schemas';
import { readYaml } from '../support/content';
import { fromRoot, read, relative, root, walk } from '../support/files';

const source = fromRoot('src/content/legal/impressum.yaml');
const { address } = impressumSchema.parse(readYaml(source));
const TEXT = /\.(astro|ts|mts|mjs|cjs|js|json|ya?ml|md|css|txt|kts|java)$/;

test('the street address is only in the Impressum’s content file', () => {
  const street = address[0] ?? '';
  expect(street.length).toBeGreaterThan(5);
  const elsewhere = walk(root)
    .filter((file) => TEXT.test(file) && file !== source && !relative(file).startsWith('engine/'))
    .filter((file) => read(file).includes(street))
    .map(relative);
  expect(elsewhere).toEqual([]);
});
