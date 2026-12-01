import { describe, expect, test } from 'vitest';
import { skillsSchema } from '../../src/lib/schemas';
import { problems, readYaml } from '../support/content';
import { fromRoot } from '../support/files';

const raw = readYaml(fromRoot('src/content/skills.yaml'));

describe('src/content/skills.yaml', () => {
  test('matches the schema', () => {
    expect(problems(skillsSchema, raw)).toEqual([]);
  });

  test('a group without skills is reported', () => {
    expect(problems(skillsSchema, { groups: [{ name: 'Empty group', items: [] }] })).toEqual([
      'groups.0.items: a group needs at least one skill',
    ]);
  });

  test('no skill is listed twice', () => {
    const items = skillsSchema.parse(raw).groups.flatMap((group) => group.items);
    expect(items.filter((item, index) => items.indexOf(item) !== index)).toEqual([]);
  });
});
