/** The legal pages' content: the Impressum (src/content/legal/impressum.yaml) and the privacy notice. */
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { impressumSchema, privacySchema } from '../../src/lib/schemas';
import { problems, readMarkdown, readYaml } from '../support/content';
import { fromRoot, walk } from '../support/files';

const impressum = readYaml(fromRoot('src/content/legal/impressum.yaml')) as Record<string, unknown>;
const privacyFiles = walk(fromRoot('src/content/legal/privacy')).filter((file) =>
  file.endsWith('.md'),
);

describe('the Impressum', () => {
  test('matches the schema', () => {
    expect(problems(impressumSchema, impressum)).toEqual([]);
  });

  test('is in German and English, German first', () => {
    const versions = impressumSchema.parse(impressum).versions.map(({ lang }) => lang);
    expect(versions).toEqual(['de', 'en']);
  });

  test('an address without a town is reported', () => {
    expect(problems(impressumSchema, { ...impressum, address: ['Street 1'] })).toEqual([
      'address: the address needs at least a street and a town',
    ]);
  });
});

describe('the privacy notice', () => {
  test('exists in German and English', () => {
    expect(privacyFiles.map((file) => path.basename(file)).sort()).toEqual(['de.md', 'en.md']);
  });

  test.each(privacyFiles.map((file) => [path.basename(file), file]))(
    '%s matches the schema, in its own language',
    (name, file) => {
      const { frontMatter, body } = readMarkdown(file ?? '');
      expect(problems(privacySchema, frontMatter)).toEqual([]);
      expect((frontMatter as { lang: string }).lang).toBe(name?.replace('.md', ''));
      expect(body.length).toBeGreaterThan(500);
    },
  );
});
