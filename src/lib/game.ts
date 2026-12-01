/**
 * Helpers for the game board (src/components/GameBoard.astro): positions as the
 * engine reports them, the texts the board shows, and moving around the board with the keyboard.
 * Moves are numbers from 0 to 80 (board × 9 + cell); boards and cells count from the top left.
 */
import type { GameLabels } from './schemas';

export type Mark = 'X' | 'O';

/** A position as the engine's state() reports it (engine/src/main/java/site/WebEngine.java). */
export interface EngineState {
  /** 81 cells: ".", "X" or "O". */
  cells: string;
  /** 9 boards: "." undecided, "X" or "O" won, "=" drawn. */
  boards: string;
  /** 81 cells: "1" where the player to move may play. */
  legal: string;
  player: Mark;
  status: 'IN_PROGRESS' | 'X_WON' | 'O_WON' | 'DRAW';
  /** The board the player to move must use, or -1 for a free choice. */
  forced: number;
  /** The last move, or -1 before the first. */
  last: number;
  /** The boards of the winning line, once someone has won. */
  line: number[];
}

/** A strength level and its search budget, as the engine's levels() reports them. */
export interface Level {
  name: string;
  label: string;
  maxIterations: number;
  timeLimitMillis: number;
}

/** The starting position, known without loading the engine: empty boards, X to move anywhere. */
export const START: EngineState = {
  cells: '.'.repeat(81),
  boards: '.'.repeat(9),
  legal: '1'.repeat(81),
  player: 'X',
  status: 'IN_PROGRESS',
  forced: -1,
  last: -1,
  line: [],
};

/** Java's Integer.MAX_VALUE: a level with this many iterations is limited by time only. */
const UNLIMITED = 2_147_483_647;

const counts = new Intl.NumberFormat('en-GB');
const seconds = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });

/** 12000 → "12,000" */
export const formatCount = (count: number): string => counts.format(count);

/** Replaces each {name} in `template` with its value; unknown names stay as they are. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}

/** A level's budget in words: "100 simulations per move", or the time it may take. */
export function budgetText(level: Level, labels: Pick<GameLabels, 'perMove' | 'perTime'>): string {
  return level.maxIterations >= UNLIMITED
    ? fill(labels.perTime, { seconds: seconds.format(level.timeLimitMillis / 1000) })
    : fill(labels.perMove, { count: formatCount(level.maxIterations) });
}

export const boardOf = (move: number): number => Math.floor(move / 9);
export const cellOf = (move: number): number => move % 9;

/** A move's row and column on the 9 × 9 grid of all cells. */
export function toGrid(move: number): { row: number; column: number } {
  const board = boardOf(move);
  const cell = cellOf(move);
  return {
    row: Math.floor(board / 3) * 3 + Math.floor(cell / 3),
    column: (board % 3) * 3 + (cell % 3),
  };
}

/** The move at a row and column of the 9 × 9 grid. */
export function fromGrid(row: number, column: number): number {
  const board = Math.floor(row / 3) * 3 + Math.floor(column / 3);
  const cell = (row % 3) * 3 + (column % 3);
  return board * 9 + cell;
}

/**
 * The cell a key leads to from `move`, across board borders and stopping at the edges: arrow
 * keys move by one cell, Home and End go to the ends of the row. Undefined for other keys.
 */
export function moveByKey(move: number, key: string): number | undefined {
  const { row, column } = toGrid(move);
  const clamp = (value: number) => Math.min(8, Math.max(0, value));
  const target: Record<string, [number, number]> = {
    ArrowUp: [clamp(row - 1), column],
    ArrowDown: [clamp(row + 1), column],
    ArrowLeft: [row, clamp(column - 1)],
    ArrowRight: [row, clamp(column + 1)],
    Home: [row, 0],
    End: [row, 8],
  };
  const next = target[key];
  return next ? fromGrid(...next) : undefined;
}

/** The boards in which the player to move has a legal cell. */
export function playableBoards(state: EngineState): number[] {
  return [...Array(9).keys()].filter((board) =>
    state.legal.slice(board * 9, board * 9 + 9).includes('1'),
  );
}

/** The status line for a visitor playing `human`. */
export function statusText(state: EngineState, human: Mark, labels: GameLabels): string {
  if (state.status === 'DRAW') {
    return labels.draw;
  }
  if (state.status !== 'IN_PROGRESS') {
    return state.status === `${human}_WON` ? labels.won : labels.lost;
  }
  if (state.player !== human) {
    return labels.thinking;
  }
  return state.forced >= 0
    ? fill(labels.yourMoveForced, { board: state.forced + 1 })
    : labels.yourMoveAny;
}

/** A small board's accessible name, with its result once it is decided. */
export function boardLabel(state: EngineState, board: number, labels: GameLabels): string {
  const result = state.boards[board];
  if (result === 'X' || result === 'O') {
    return fill(labels.subboardWon, { board: board + 1, player: result });
  }
  if (result === '=') {
    return fill(labels.subboardDrawn, { board: board + 1 });
  }
  return fill(labels.subboard, { board: board + 1 });
}

/** A cell's accessible name: its number and its mark, or "empty". */
export function cellLabel(state: EngineState, move: number, labels: GameLabels): string {
  const mark = state.cells[move];
  return fill(labels.cell, {
    cell: cellOf(move) + 1,
    mark: mark === 'X' || mark === 'O' ? mark : labels.empty,
  });
}
