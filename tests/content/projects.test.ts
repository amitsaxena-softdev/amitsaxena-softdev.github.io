// cspell:ignore titel
/** Project pages: src/content/projects/<id>/index.md and the images next to it. */
import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, test } from 'vitest';
import { projectSchema, sentenceCount } from '../../src/lib/schemas';
import { loadProjects, loadSite, problems, projectFiles, readMarkdown } from '../support/content';
import { relative } from '../support/files';

const files = projectFiles();
const projects = loadProjects();
const site = loadSite();

test('there is at least one project', () => {
  expect(files.length).toBeGreaterThan(0);
});

describe.each(files.map((file) => [relative(file), file]))('%s', (_, file) => {
  const { frontMatter, body } = readMarkdown(file ?? '');

  test('matches the schema', () => {
    expect(problems(projectSchema, frontMatter)).toEqual([]);
  });

  test('tells what was built below the front matter', () => {
    expect(body.trim().length).toBeGreaterThan(100);
  });
});

describe.each(projects)('$id', ({ dir, data }) => {
  const images = data.figures.flatMap((figure) =>
    figure.type === 'image'
      ? [figure.src]
      : figure.type === 'compare'
        ? [figure.before.src, figure.after.src]
        : [],
  );

  test('links a repository on the GitHub profile', () => {
    expect(data.repo.startsWith(`${site.links.github}/`)).toBe(true);
  });

  test('every image it names exists next to index.md', () => {
    expect(images.filter((image) => !existsSync(path.join(dir, image)))).toEqual([]);
  });

  test('images carry no camera or location data', async () => {
    for (const image of images) {
      const { exif, xmp, iptc } = await sharp(path.join(dir, image)).metadata();
      expect({ image, exif, xmp, iptc }).toEqual({
        image,
        exif: undefined,
        xmp: undefined,
        iptc: undefined,
      });
    }
  });

  test('the two images of a comparison have the same size', async () => {
    for (const figure of data.figures) {
      if (figure.type === 'compare') {
        const [before, after] = await Promise.all(
          [figure.before.src, figure.after.src].map((image) =>
            sharp(path.join(dir, image)).metadata(),
          ),
        );
        expect([before?.width, before?.height]).toEqual([after?.width, after?.height]);
      }
    }
  });
});

test('each project has its own position in the list', () => {
  const orders = projects.map(({ data }) => data.order);
  expect(new Set(orders).size).toBe(orders.length);
});

describe('mistakes in a project give clear messages', () => {
  const valid = projects[0]?.data;
  const check = (value: unknown) => problems(projectSchema, value);

  test('a misspelled field name is reported by name', () => {
    expect(check({ ...valid, titel: 'Typo' }).join('\n')).toContain('titel');
  });

  test('"how" may use at most two sentences', () => {
    expect(check({ ...valid, how: 'It renders images. It uses rays. It is fast enough.' })).toEqual(
      ['how: how explains the project in at most two sentences'],
    );
  });

  test('a chart needs at least two rows', () => {
    const figures = [
      {
        type: 'bars',
        heading: { label: 'Name', value: 'Time' },
        unit: 's',
        rows: [{ label: 'One', value: 1 }],
        caption: 'A chart with one row',
      },
    ];
    expect(check({ ...valid, figures })).toEqual([
      'figures.0.rows: a chart needs at least two rows',
    ]);
  });

  test('a figure of an unknown type is reported', () => {
    const figures = [{ type: 'video', caption: 'A video of the app' }];
    expect(check({ ...valid, figures }).join('\n')).toMatch(/^figures\.0\.type/);
  });

  test('a game text without its placeholder is reported', () => {
    const game = projects
      .flatMap(({ data }) => data.figures)
      .find((figure) => figure.type === 'game');
    expect(game).toBeDefined();
    const broken = {
      ...game,
      labels: { ...(game?.type === 'game' ? game.labels : {}), cell: 'Cell' },
    };
    expect(check({ ...valid, figures: [broken] })).toEqual([
      'figures.0.labels.cell: must contain {cell}, {mark}',
    ]);
  });

  test('the commit must be the full hash', () => {
    expect(check({ ...valid, commit: '5527ad9' })).toEqual([
      'commit: commit is the full 40-character hash the page describes',
    ]);
  });
});

describe('sentenceCount', () => {
  test.each([
    ['One sentence with a semicolon; still one.', 1],
    ['First sentence. Second sentence.', 2],
    ['Uses roughly log n box tests. Then more. And more.', 3],
    ['Numbers like 0.56 s and 4.7 do not end sentences.', 1],
  ])('%j has %i', (text, count) => {
    expect(sentenceCount(text)).toBe(count);
  });
});
