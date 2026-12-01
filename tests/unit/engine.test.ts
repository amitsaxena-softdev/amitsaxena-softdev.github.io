/**
 * The web build of the game engine (engine/uttt.js), run in Node: it follows the rules, its
 * computer player reports its search, the levels are the game's own, and the committed build is
 * the one made from the commit that the project page names.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, test } from 'vitest';
import * as engine from '../../engine/uttt.js';
import { START, type EngineState } from '../../src/lib/game';
import { loadProjects } from '../support/content';
import { fromRoot, read } from '../support/files';

const position = (): EngineState => JSON.parse(engine.state()) as EngineState;
const legalMoves = (state: EngineState) =>
  [...state.legal].flatMap((flag, move) => (flag === '1' ? [move] : []));

beforeEach(() => {
  engine.reset();
});

describe('rules', () => {
  test('a game starts with empty boards and X to move anywhere', () => {
    expect(position()).toEqual(START);
  });

  test('a move sends the opponent to the board that matches its cell', () => {
    engine.play(40); // board 4, cell 4
    const state = position();
    expect(state).toMatchObject({ player: 'O', forced: 4, last: 40 });
    expect(state.cells[40]).toBe('X');
    expect(legalMoves(state)).toEqual([36, 37, 38, 39, 41, 42, 43, 44]);
  });

  test('a move against the rules is refused, with the reason', () => {
    engine.play(40);
    expect(() => {
      engine.play(0);
    }).toThrow(/board 4/);
  });
});

describe('computer player', () => {
  test('reports progress every 1,000 simulations, then the total', () => {
    const progress: number[] = [];
    let total = -1;
    const move = engine.think('MEDIUM', (count, done) => {
      if (done) {
        total = count;
      } else {
        progress.push(count);
      }
    });
    // Medium stops after 5,000 simulations or 1 second, whichever comes first; a busy machine
    // reaches the time limit sooner. The game repository tests the exact counts.
    expect(total).toBeGreaterThan(0);
    expect(total).toBeLessThanOrEqual(5000);
    const thousands = [...Array(Math.floor(total / 1000)).keys()].map(
      (index) => (index + 1) * 1000,
    );
    expect(progress).toEqual(thousands);
    expect(legalMoves(position())).toContain(move);
  });

  test('two computers play a game to its end', () => {
    let moves = 0;
    while (position().status === 'IN_PROGRESS') {
      engine.play(engine.think('EASY', () => undefined));
      moves++;
    }
    expect(['X_WON', 'O_WON', 'DRAW']).toContain(position().status);
    // Winning takes three boards of three marks each: at least 17 moves in all.
    expect(moves).toBeGreaterThanOrEqual(17);
  });

  test('the strength levels and their budgets are the game’s own', () => {
    expect(JSON.parse(engine.levels())).toEqual([
      { name: 'EASY', label: 'Easy', maxIterations: 100, timeLimitMillis: 1000 },
      { name: 'MEDIUM', label: 'Medium', maxIterations: 5000, timeLimitMillis: 1000 },
      { name: 'HARD', label: 'Hard', maxIterations: 2_147_483_647, timeLimitMillis: 1500 },
    ]);
  });
});

describe('the committed build', () => {
  const metadata = JSON.parse(read(fromRoot('engine/uttt.json'))) as Record<string, unknown>;
  const game = loadProjects().find(({ data }) => data.figures.some(({ type }) => type === 'game'));

  test('was made from the commit the project page names (npm run engine)', () => {
    expect(metadata).toMatchObject({
      repository: game?.data.repo,
      commit: game?.data.commit,
      builtFrom: 'the pinned commit',
    });
  });

  test('is the file the metadata describes', () => {
    const hash = createHash('sha256')
      .update(readFileSync(fromRoot('engine/uttt.js')))
      .digest('hex');
    expect(hash).toBe(metadata['sha256']);
  });
});
