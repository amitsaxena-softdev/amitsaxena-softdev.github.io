/**
 * Messages between the game board (ui.ts) and its Web Worker (worker.ts), and the worker's side of
 * the conversation, kept apart from the worker itself so that tests can run it with the engine.
 */
import type { EngineState } from '../../lib/game';

export type Request = { type: 'play'; move: number } | { type: 'think'; level: string };

export type Reply =
  | { type: 'state'; state: EngineState }
  | { type: 'progress'; iterations: number }
  | { type: 'moved'; move: number; iterations: number; state: EngineState }
  | { type: 'error'; message: string };

/** The engine functions the worker uses (engine/uttt.d.ts). */
export interface Engine {
  play(move: number): void;
  think(level: string, progress: (iterations: number, done: boolean) => void): number;
  state(): string;
}

/**
 * Answers the board's requests: plays the visitor's move and returns the position, or lets the
 * computer think (reporting progress every 1,000 simulations), plays its move and returns both.
 */
export function createHandler(engine: Engine, post: (reply: Reply) => void) {
  const position = (): EngineState => JSON.parse(engine.state()) as EngineState;
  return (request: Request): void => {
    try {
      if (request.type === 'play') {
        engine.play(request.move);
        post({ type: 'state', state: position() });
        return;
      }
      let iterations = 0;
      const move = engine.think(request.level, (count, done) => {
        iterations = count;
        if (!done) {
          post({ type: 'progress', iterations: count });
        }
      });
      engine.play(move);
      post({ type: 'moved', move, iterations, state: position() });
    } catch (error) {
      post({ type: 'error', message: error instanceof Error ? error.message : String(error) });
    }
  };
}
