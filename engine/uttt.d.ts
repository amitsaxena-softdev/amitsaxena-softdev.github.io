/**
 * Types for engine/uttt.js: the web build of the Ultimate Tic-Tac-Toe engine, made by
 * scripts/build-engine.mjs from the game's repository and src/main/java/site/WebEngine.java,
 * which documents each function. Moves are numbers from 0 to 80 (board × 9 + cell).
 */
export function reset(): void;
export function play(move: number): void;
export function think(level: string, progress: (iterations: number, done: boolean) => void): number;
export function state(): string;
export function levels(): string;
