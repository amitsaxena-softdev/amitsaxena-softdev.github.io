/**
 * Project pages in the build: one per project, linked from the home page, with numbered figures
 * whose numbers and texts are exactly those in src/content/projects.
 */
import * as cheerio from 'cheerio';
import { describe, expect, test } from 'vitest';
import * as engine from '../../engine/uttt.js';
import { barWidths, formatScore, formatValue, scoreWidth } from '../../src/lib/chart';
import { budgetText, type Level } from '../../src/lib/game';
import { displayUrl, projectUrl } from '../../src/lib/urls';
import { loadProjects, loadSite } from '../support/content';
import { loadPages } from '../support/dist';

const pages = loadPages();
const site = loadSite();
const home = pages.find((page) => page.url === '/');
const text = (value: string) => value.replace(/\s+/g, ' ').trim();

test('the project list ends with a link to the other repositories', () => {
  expect(text(home?.$('#projects .projects-more').text() ?? '')).toBe(
    `${site.project.otherRepositories} ${displayUrl(site.links.github)} (${site.labels.newTab})`,
  );
});

describe.each(loadProjects())('$id', ({ id, data }) => {
  const url = projectUrl(id);
  const page = pages.find((candidate) => candidate.url === url);
  const $ = page?.$ ?? cheerio.load('');

  test('has its own page, linked from the home page', () => {
    expect(page, `${url} is missing from dist/`).toBeDefined();
    expect(home?.$(`#projects a[href="${url}"]`)).toHaveLength(1);
  });

  test('links the repository and the commit its facts come from', () => {
    expect($(`a[href="${data.repo}"]`).length).toBeGreaterThan(0);
    expect($(`a[href="${data.repo}/tree/${data.commit}"]`)).toHaveLength(1);
    expect(text($('.project-source').text())).toBe(
      `${site.project.source} ${data.commit.slice(0, 7)} (${site.labels.newTab})`,
    );
  });

  test('numbers its figures in order, each with its caption', () => {
    const figures = $('figure').toArray();
    expect(figures).toHaveLength(data.figures.length);
    figures.forEach((figure, index) => {
      expect($(figure).attr('id')).toBe(`figure-${index + 1}`);
      expect(text($(figure).find('figcaption').text())).toContain(
        text(data.figures[index]?.caption ?? ''),
      );
    });
  });

  test('only an image in the first figure loads before scrolling', () => {
    const figures = $('figure').toArray();
    const loading = (figure: (typeof figures)[number] | undefined) =>
      $(figure)
        .find('img')
        .toArray()
        .map((image) => $(image).attr('loading'));
    expect(loading(figures[0]).every((value) => value === 'eager')).toBe(true);
    expect(
      figures
        .slice(1)
        .flatMap(loading)
        .every((value) => value === 'lazy'),
    ).toBe(true);
  });

  test('charts show exactly the numbers in the content, with bars to scale', () => {
    const charts = data.figures.filter((figure) => figure.type === 'bars');
    const tables = $('table.bar-chart').toArray();
    expect(tables).toHaveLength(charts.length);
    charts.forEach((chart, index) => {
      const rows = $(tables[index]).find('tbody tr').toArray();
      const cells = (selector: string) => rows.map((row) => text($(row).find(selector).text()));
      expect(cells('th')).toEqual(chart.rows.map((row) => row.label));
      expect(cells('.bar-chart__value')).toEqual(
        chart.rows.map((row) => formatValue(row.value, chart.unit)),
      );
      expect(rows.map((row) => $(row).find('rect').first().attr('width'))).toEqual(
        barWidths(chart.rows.map((row) => row.value)).map((width) => `${width}%`),
      );
    });
  });

  test('charts of scores show exactly the scores in the content, one table per metric', () => {
    const charts = data.figures.filter((figure) => figure.type === 'scores');
    const blocks = $('[data-scores]').toArray();
    expect(blocks).toHaveLength(charts.length);
    charts.forEach((chart, index) => {
      const block = $(blocks[index]);
      const metrics = Object.keys(chart.series[0]?.scores ?? {});
      expect(
        block
          .find('input[type="radio"]')
          .toArray()
          .map((radio) => $(radio).attr('value')),
      ).toEqual(metrics);
      const tables = block.find('table').toArray();
      expect(tables.map((table) => text($(table).find('caption').text()))).toEqual(metrics);
      tables.forEach((table, position) => {
        const metric = metrics[position] ?? '';
        const scoreAt = (row: number) =>
          chart.series.map((series) => series.scores[metric]?.[row] ?? Number.NaN);
        const rows = $(table).find('tbody tr').toArray();
        /** Per row, one string per series, read from the elements `selector` finds. */
        const read = (selector: string, value: (element: ReturnType<typeof $>) => string) =>
          rows.map((row) =>
            $(row)
              .find(selector)
              .toArray()
              .map((element) => value($(element))),
          );
        expect(rows.map((row) => text($(row).find('th').text()))).toEqual(chart.categories);
        expect(read('.scores__value', (element) => text(element.text()))).toEqual(
          chart.categories.map((_, row) => scoreAt(row).map(formatScore)),
        );
        expect(read('rect', (element) => element.attr('width') ?? '')).toEqual(
          chart.categories.map((_, row) => scoreAt(row).map((score) => `${scoreWidth(score)}%`)),
        );
      });
    });
  });

  test('flow diagrams list the steps in the order of the content', () => {
    const flows = data.figures.filter((figure) => figure.type === 'flow');
    const lists = $('ol.flow').toArray();
    expect(lists).toHaveLength(flows.length);
    flows.forEach((flow, index) => {
      const steps = $(lists[index]).children('li').toArray();
      expect(steps.map((step) => text($(step).find('.label').text()))).toEqual(
        flow.steps.map((step) => step.label),
      );
    });
  });

  test('comparisons have a named divider and describe both images', () => {
    const comparisons = data.figures.filter((figure) => figure.type === 'compare');
    const blocks = $('[data-compare]').toArray();
    expect(blocks).toHaveLength(comparisons.length);
    comparisons.forEach((figure, index) => {
      const block = $(blocks[index]);
      expect(block.find('input[type="range"]').attr('aria-label')).toBe(figure.control);
      expect(
        block
          .find('img')
          .toArray()
          .map((image) => $(image).attr('alt')),
      ).toEqual([figure.before.alt, figure.after.alt]);
    });
  });

  test('games show the board and the engine’s levels, but leave the engine to load later', () => {
    const games = data.figures.filter((figure) => figure.type === 'game');
    expect($('[data-game]')).toHaveLength(games.length);
    for (const game of games) {
      expect($('[data-game] button[data-move]')).toHaveLength(81);
      const budgets = $('[data-game] .game__budget')
        .toArray()
        .map((element) => text($(element).text()));
      const levels = JSON.parse(engine.levels()) as Level[];
      expect(budgets).toEqual(levels.map((level) => budgetText(level, game.labels)));
    }
    const loaded = $('script[src], link[rel="modulepreload"]')
      .toArray()
      .map((element) => $(element).attr('src') ?? $(element).attr('href') ?? '');
    expect(loaded.filter((url) => /worker/.test(url))).toEqual([]);
  });
});
