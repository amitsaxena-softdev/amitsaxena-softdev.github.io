/** Components of the project list and the project pages. */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import * as cheerio from 'cheerio';
import { beforeAll, describe, expect, test } from 'vitest';
import BarChart from '../../src/components/BarChart.astro';
import FlowDiagram from '../../src/components/FlowDiagram.astro';
import ProjectList from '../../src/components/ProjectList.astro';
import ScoresChart from '../../src/components/ScoresChart.astro';

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

const text = ($element: { text(): string }) => $element.text().replace(/\s+/g, ' ').trim();

describe('BarChart', () => {
  const render = async () =>
    cheerio.load(
      await container.renderToString(BarChart, {
        props: {
          heading: { label: 'Variant', value: 'Time' },
          unit: 's',
          rows: [
            { label: 'Slow', value: 10 },
            { label: 'Fast', value: 2.5 },
          ],
          labelledBy: 'chart-caption',
        },
      }),
    );

  test('is a table named by its caption, with column and row headers', async () => {
    const $ = await render();
    expect($('table').attr('aria-labelledby')).toBe('chart-caption');
    expect(
      $('thead th[scope="col"]')
        .toArray()
        .map((cell) => text($(cell))),
    ).toEqual(['Variant', 'Time']);
    expect(
      $('tbody th[scope="row"]')
        .toArray()
        .map((cell) => text($(cell))),
    ).toEqual(['Slow', 'Fast']);
  });

  test('prints every value with its unit', async () => {
    const $ = await render();
    expect(
      $('.bar-chart__value')
        .toArray()
        .map((cell) => text($(cell))),
    ).toEqual(['10 s', '2.5 s']);
  });

  test('draws bars in proportion to the values, hidden from screen readers', async () => {
    const $ = await render();
    expect($('svg').attr('aria-hidden')).toBe('true');
    expect(
      $('svg')
        .toArray()
        .map((svg) => $(svg).find('rect').first().attr('width')),
    ).toEqual(['100%', '25%']);
  });
});

describe('ScoresChart', () => {
  const render = async () =>
    cheerio.load(
      await container.renderToString(ScoresChart, {
        props: {
          heading: 'Technique',
          control: 'Score',
          categories: ['loops', 'sorting'],
          series: [
            { label: 'Model A', scores: { F1: [0.5, 1], Recall: [0.25, 0] } },
            { label: 'Model B', scores: { F1: [0.75, 0.9], Recall: [1, 0.5] } },
          ],
          id: 'figure-3',
        },
      }),
    );

  test('has a named switch with one radio button per metric, the first chosen', async () => {
    const $ = await render();
    expect(text($('fieldset legend'))).toBe('Score');
    const radios = $('fieldset input[type="radio"]').toArray();
    expect(radios.map((radio) => $(radio).attr('value'))).toEqual(['F1', 'Recall']);
    expect(radios.map((radio) => $(radio).attr('name'))).toEqual([
      'figure-3-metric',
      'figure-3-metric',
    ]);
    expect(radios.map((radio) => $(radio).is('[checked]'))).toEqual([true, false]);
    expect(
      $('fieldset label')
        .toArray()
        .map((label) => text($(label))),
    ).toEqual(['F1', 'Recall']);
  });

  test('gives each metric a table named by its caption, with column and row headers', async () => {
    const $ = await render();
    const tables = $('table').toArray();
    expect(tables.map((table) => text($(table).find('caption')))).toEqual(['F1', 'Recall']);
    for (const table of tables) {
      expect(
        $(table)
          .find('thead th[scope="col"]')
          .toArray()
          .map((cell) => text($(cell))),
      ).toEqual(['Technique', 'Model A', 'Model B']);
      expect(
        $(table)
          .find('tbody th[scope="row"]')
          .toArray()
          .map((cell) => text($(cell))),
      ).toEqual(['loops', 'sorting']);
    }
  });

  test('prints every score and draws its bar to an absolute scale, hidden from screen readers', async () => {
    const $ = await render();
    const recall = $('table').last();
    expect(
      recall
        .find('.scores__value')
        .toArray()
        .map((cell) => text($(cell))),
    ).toEqual(['0.250', '1.000', '0.000', '0.500']);
    expect(
      recall
        .find('rect')
        .toArray()
        .map((rect) => $(rect).attr('width')),
    ).toEqual(['25%', '100%', '0%', '50%']);
    expect(
      recall
        .find('svg')
        .toArray()
        .every((svg) => $(svg).attr('aria-hidden') === 'true'),
    ).toBe(true);
  });
});

describe('FlowDiagram', () => {
  test('is an ordered list of the steps, each with its label, text and note', async () => {
    const $ = cheerio.load(
      await container.renderToString(FlowDiagram, {
        props: {
          steps: [
            { label: 'Input', text: 'The user uploads a file.' },
            { label: 'Check', text: 'A filter looks at the file.', note: 'A match stops here.' },
          ],
        },
      }),
    );
    const steps = $('ol.flow > li').toArray();
    expect(steps).toHaveLength(2);
    expect(steps.map((step) => text($(step).find('.label')))).toEqual(['Input', 'Check']);
    expect(text($(steps[1]).find('.flow__note'))).toBe('A match stops here.');
    expect($(steps[0]).find('.flow__note')).toHaveLength(0);
  });
});

describe('ProjectList', () => {
  test('links each project and shows its period, stack and summary', async () => {
    const $ = cheerio.load(
      await container.renderToString(ProjectList, {
        props: {
          projects: [
            {
              url: '/projects/example/',
              title: 'Example',
              period: '2025',
              stack: ['Java', 'Gradle'],
              summary: 'An example project.',
            },
          ],
        },
      }),
    );
    expect($('ol > li h3 a').attr('href')).toBe('/projects/example/');
    expect(text($('ol > li h3'))).toBe('Example');
    expect(text($('.project__meta'))).toBe('2025 · Java · Gradle');
    expect(text($('ol > li > p').last())).toBe('An example project.');
  });
});
