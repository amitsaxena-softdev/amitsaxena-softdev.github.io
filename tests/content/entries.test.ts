// cspell:ignore titel
/** Jobs (src/content/experience) and degrees (src/content/education). */
import { describe, expect, test } from 'vitest';
import { entrySchema } from '../../src/lib/schemas';
import { loadEntries, problems, readYaml, yamlFiles } from '../support/content';
import { relative } from '../support/files';

describe.each(['experience', 'education'])('src/content/%s', (folder) => {
  const files = yamlFiles(folder);

  test('has at least one entry', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  test.each(files.map((file) => [relative(file), file]))('%s matches the schema', (_, file) => {
    expect(problems(entrySchema, readYaml(file ?? ''))).toEqual([]);
  });
});

describe('mistakes in an entry give clear messages', () => {
  const valid = {
    title: 'Tester',
    organisation: 'Example GmbH',
    location: 'Berlin, Germany',
    start: '2024-01',
    end: '2024-06',
    points: ['Tested the product carefully'],
  };
  const check = (value: unknown) => problems(entrySchema, value);

  test('a valid entry passes', () => {
    expect(check(valid)).toEqual([]);
  });

  test('a misspelled field name is reported by name', () => {
    expect(check({ ...valid, titel: 'Tester' }).join('\n')).toContain('titel');
  });

  test('months must be written YYYY-MM', () => {
    expect(check({ ...valid, start: 'Jan 2024' })).toEqual([
      'start: write months as YYYY-MM, for example 2025-10',
    ]);
  });

  test('an entry ends either in a month or with a text such as "present"', () => {
    const open: Record<string, unknown> = { ...valid };
    delete open['end'];
    expect(check(open)).toEqual([expect.stringMatching(/^end: give either end/)]);
    expect(check({ ...valid, endText: 'present' })).toEqual([
      expect.stringMatching(/^end: give either end/),
    ]);
    expect(check({ ...open, endText: 'present' })).toEqual([]);
  });

  test('the end cannot come before the start', () => {
    expect(check({ ...valid, end: '2023-12' })).toEqual(['end: end must not be before start']);
  });

  test('an entry needs at least one point', () => {
    expect(check({ ...valid, points: [] })).toEqual(['points: add at least one point']);
  });
});

describe('Generali (confidential)', () => {
  const generali = loadEntries('experience').filter(({ data }) =>
    data.organisation.includes('Generali'),
  );

  test('the job is listed', () => {
    expect(generali).toHaveLength(1);
  });

  test('is described without any numbers (the dates aside)', () => {
    const withNumbers = generali.flatMap(({ file, data }) =>
      [data.title, data.organisation, data.location, ...data.points]
        .filter((text) => /\d/.test(text))
        .map((text) => `${file}: ${text}`),
    );
    expect(withNumbers).toEqual([]);
  });

  test('the title is Working Student', () => {
    expect(generali.map(({ data }) => data.title)).toEqual([
      expect.stringMatching(/^Working Student\b/),
    ]);
  });
});
