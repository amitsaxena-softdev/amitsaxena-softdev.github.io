import { describe, expect, test } from 'vitest';
import {
  START,
  boardLabel,
  budgetText,
  cellLabel,
  fill,
  formatCount,
  fromGrid,
  moveByKey,
  playableBoards,
  statusText,
  toGrid,
  type EngineState,
} from '../../src/lib/game';
import { labels } from '../support/game';

const position = (changes: Partial<EngineState>): EngineState => ({ ...START, ...changes });

describe('texts', () => {
  test('fill replaces placeholders it knows and keeps the others', () => {
    expect(fill('Board {board}, {unknown}', { board: 3 })).toBe('Board 3, {unknown}');
  });

  test('counts use thousands separators', () => {
    expect(formatCount(95213)).toBe('95,213');
  });

  test('a budget reads as simulations per move, or as time for a level without a limit', () => {
    const level = { name: 'L', label: 'L', timeLimitMillis: 1500 };
    expect(budgetText({ ...level, maxIterations: 5000 }, labels)).toBe('5,000 per move');
    expect(budgetText({ ...level, maxIterations: 2_147_483_647 }, labels)).toBe('1.5 s per move');
  });
});

describe('positions on the 9 × 9 grid', () => {
  test('every move maps to a row and column and back', () => {
    for (let move = 0; move < 81; move++) {
      const { row, column } = toGrid(move);
      expect(fromGrid(row, column)).toBe(move);
    }
  });

  test('rows and columns run across the board borders', () => {
    expect(toGrid(40)).toEqual({ row: 4, column: 4 }); // centre of the centre board
    expect(toGrid(8)).toEqual({ row: 2, column: 2 }); // last cell of the first board
    expect(toGrid(9)).toEqual({ row: 0, column: 3 }); // first cell of the second board
  });

  test('arrow keys move one cell, across board borders, and stop at the edges', () => {
    expect(moveByKey(2, 'ArrowRight')).toBe(9);
    expect(moveByKey(9, 'ArrowLeft')).toBe(2);
    expect(moveByKey(6, 'ArrowDown')).toBe(27);
    expect(moveByKey(27, 'ArrowUp')).toBe(6);
    expect(moveByKey(0, 'ArrowUp')).toBe(0);
    expect(moveByKey(0, 'ArrowLeft')).toBe(0);
    expect(moveByKey(80, 'ArrowDown')).toBe(80);
  });

  test('Home and End go to the ends of the row; other keys do nothing', () => {
    expect(moveByKey(40, 'Home')).toBe(fromGrid(4, 0));
    expect(moveByKey(40, 'End')).toBe(fromGrid(4, 8));
    expect(moveByKey(40, 'Enter')).toBeUndefined();
  });
});

describe('the position in words', () => {
  test('playable boards are those with a legal cell', () => {
    expect(playableBoards(START)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    const forced = '0'.repeat(36) + '1'.repeat(9) + '0'.repeat(36);
    expect(playableBoards(position({ legal: forced }))).toEqual([4]);
  });

  test('the status says whose move it is, and where', () => {
    expect(statusText(START, 'X', labels)).toBe('Play anywhere');
    expect(statusText(position({ forced: 2 }), 'X', labels)).toBe('Play in 3');
    expect(statusText(START, 'O', labels)).toBe('Thinking');
  });

  test('the status gives the result from the visitor’s side', () => {
    expect(statusText(position({ status: 'X_WON' }), 'X', labels)).toBe('Won');
    expect(statusText(position({ status: 'X_WON' }), 'O', labels)).toBe('Lost');
    expect(statusText(position({ status: 'DRAW' }), 'O', labels)).toBe('Draw');
  });

  test('boards and cells are named with their number and state', () => {
    const boards = 'X=.......';
    expect(boardLabel(position({ boards }), 0, labels)).toBe('B1 won by X');
    expect(boardLabel(position({ boards }), 1, labels)).toBe('B2 drawn');
    expect(boardLabel(position({ boards }), 2, labels)).toBe('B3');
    const cells = 'O' + '.'.repeat(80);
    expect(cellLabel(position({ cells }), 0, labels)).toBe('C1 O');
    expect(cellLabel(position({ cells }), 10, labels)).toBe('C2 empty');
  });
});
