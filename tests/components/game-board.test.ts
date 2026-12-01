/** The game board's markup (src/components/GameBoard.astro), before any script runs. */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import * as cheerio from 'cheerio';
import { beforeAll, describe, expect, test } from 'vitest';
import GameBoard from '../../src/components/GameBoard.astro';
import { labels } from '../support/game';

let $: cheerio.CheerioAPI;

beforeAll(async () => {
  const container = await AstroContainer.create();
  $ = cheerio.load(
    await container.renderToString(GameBoard, {
      props: { labels, release: 'https://github.com/example/game/releases/latest' },
    }),
  );
});

const text = (selector: string) =>
  $(selector)
    .toArray()
    .map((element) => $(element).text().replace(/\s+/g, ' ').trim());

describe('GameBoard', () => {
  test('has nine named boards of nine named cells', () => {
    const boards = $('[data-board]');
    expect(boards).toHaveLength(9);
    expect(boards.first().attr('role')).toBe('group');
    expect(boards.first().attr('aria-label')).toBe('B1');
    expect($('button[data-move]')).toHaveLength(81);
    expect($('button[data-move="10"]').attr('aria-label')).toBe('C2 empty');
  });

  test('puts one cell in the tab order', () => {
    expect($('button[data-move][tabindex="0"]').attr('data-move')).toBe('0');
    expect($('button[data-move][tabindex="-1"]')).toHaveLength(80);
  });

  test('offers the engine’s levels with their budgets, Medium first', () => {
    expect(text('label:has(input[name="game-level"])')).toEqual([
      'Easy 100 per move',
      'Medium 5,000 per move',
      'Hard 1.5 s per move',
    ]);
    expect($('input[name="game-level"]:checked').val()).toBe('MEDIUM');
    expect($('input[name="game-side"]:checked').val()).toBe('X');
  });

  test('carries its texts for the script, and a note for browsers without scripts', () => {
    expect(JSON.parse($('[data-game]').attr('data-labels') ?? '{}')).toEqual(labels);
    expect($('noscript').text()).toContain('No script');
    expect($('noscript').text()).toContain('https://github.com/example/game/releases/latest');
  });

  test('announces the status politely and describes the numbering', () => {
    expect($('[data-status]').attr('aria-live')).toBe('polite');
    expect($('#game-numbering').text()).toBe('Numbered 1 to 9');
    expect($('[aria-describedby="game-numbering"]')).toHaveLength(1);
  });
});
