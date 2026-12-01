/** Components of the project list and the project pages. */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import * as cheerio from 'cheerio';
import { beforeAll, describe, expect, test } from 'vitest';
import BarChart from '../../src/components/BarChart.astro';
import ProjectList from '../../src/components/ProjectList.astro';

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
