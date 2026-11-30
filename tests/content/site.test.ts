// cspell:ignore nmae
import { describe, expect, test } from 'vitest';
import { siteSchema } from '../../src/lib/schemas';
import { readYaml } from '../support/content';
import { fromRoot } from '../support/files';

const raw = readYaml(fromRoot('src/content/site.yaml')) as Record<string, unknown>;

/** The messages Zod reports, with the path of each problem. */
function problems(value: unknown): string[] {
  const result = siteSchema.safeParse(value);
  return result.success
    ? []
    : result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
}

describe('src/content/site.yaml', () => {
  test('matches the schema', () => {
    expect(problems(raw)).toEqual([]);
  });

  test('a misspelled field name is reported by name', () => {
    const messages = problems({ ...raw, nmae: 'Typo' }).join('\n');
    expect(messages).toContain('nmae');
  });

  test('a missing field is reported with its path', () => {
    const withoutHero = { ...raw };
    delete withoutHero['hero'];
    expect(problems(withoutHero)).toEqual([expect.stringMatching(/^hero:/)]);
  });

  test('links must use https and the expected sites', () => {
    const links = raw['links'] as Record<string, string>;
    expect(problems({ ...raw, links: { ...links, github: 'http://github.com/x' } })).toEqual([
      expect.stringMatching(/^links\.github:/),
    ]);
    expect(problems({ ...raw, links: { ...links, linkedin: 'https://example.com/x' } })).toEqual([
      expect.stringMatching(/^links\.linkedin:/),
    ]);
  });

  test('the search description must fit search results', () => {
    const seo = raw['seo'] as Record<string, string>;
    const tooLong = 'x'.repeat(161);
    expect(problems({ ...raw, seo: { ...seo, description: tooLong } }).join('\n')).toMatch(
      /at most 160 characters/,
    );
  });
});
