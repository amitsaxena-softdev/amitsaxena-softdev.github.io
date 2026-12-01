/**
 * The game board (markup in src/components/GameBoard.astro). The visitor plays
 * against the engine, which runs in a Web Worker (worker.ts) that starts with the first move, so
 * only people who play download the engine. Starting a new game ends the worker, so a search for
 * an old position can never place a mark on the new board.
 */
import {
  START,
  boardLabel,
  boardOf,
  cellLabel,
  cellOf,
  fill,
  formatCount,
  moveByKey,
  playableBoards,
  statusText,
  type EngineState,
  type Mark,
} from '../../lib/game';
import type { GameLabels } from '../../lib/schemas';
import type { Reply, Request } from './protocol';

/** The parts of a Worker the board uses; tests pass a stand-in. */
export interface WorkerLike {
  postMessage(request: Request): void;
  terminate(): void;
  onmessage: ((event: MessageEvent<Reply>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
}

const startWorker = (): WorkerLike =>
  new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });

export function initGame(root: HTMLElement, createWorker: () => WorkerLike = startWorker): void {
  const labels = JSON.parse(root.dataset['labels'] ?? '{}') as GameLabels;
  const cells = [...root.querySelectorAll<HTMLButtonElement>('[data-move]')];
  const boards = [...root.querySelectorAll<HTMLElement>('[data-board]')];
  const status = root.querySelector<HTMLElement>('[data-status]');
  const counter = root.querySelector<HTMLElement>('[data-count]');
  const idleCount = counter?.textContent ?? '';
  const chosen = (name: string) =>
    root.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? '';

  let worker: WorkerLike | undefined;
  let state: EngineState = START;
  let human: Mark = 'X';
  /** A request is on its way to the worker: the visitor waits. */
  let waiting = false;
  let failed = false;
  /** Cells whose mark arrived with the latest position: they fade in. */
  let fresh = new Set<number>();

  const update = (next: EngineState): void => {
    fresh = new Set(
      [...next.cells].flatMap((mark, move) => (mark === state.cells[move] ? [] : [move])),
    );
    state = next;
  };

  const render = (message?: string): void => {
    const visitorToMove =
      state.status === 'IN_PROGRESS' && state.player === human && !waiting && !failed;
    const playable = new Set(visitorToMove ? playableBoards(state) : []);
    boards.forEach((element, board) => {
      element.setAttribute('aria-label', boardLabel(state, board, labels));
      element.dataset['result'] = state.boards[board];
      element.classList.toggle('is-playable', playable.has(board));
      element.classList.toggle('is-line', state.line.includes(board));
    });
    cells.forEach((button, move) => {
      const mark = state.cells[move] ?? '.';
      button.classList.toggle('is-new', fresh.has(move));
      button.textContent = mark === '.' ? '' : mark;
      button.dataset['mark'] = mark;
      button.setAttribute('aria-label', cellLabel(state, move, labels));
      button.setAttribute('aria-disabled', String(!(visitorToMove && state.legal[move] === '1')));
      button.classList.toggle('is-last', move === state.last);
    });
    if (status) {
      status.textContent = message ?? statusText(state, human, labels);
    }
  };

  const showCount = (count?: number): void => {
    if (counter) {
      counter.textContent = count === undefined ? idleCount : formatCount(count);
    }
  };

  const fail = (): void => {
    worker?.terminate();
    worker = undefined;
    waiting = false;
    failed = true;
    render(labels.failed);
  };

  const send = (request: Request): void => {
    if (!worker) {
      worker = createWorker();
      worker.onmessage = (event) => {
        receive(event.data);
      };
      worker.onerror = fail;
    }
    waiting = true;
    worker.postMessage(request);
  };

  /** Lets the computer move if it is its turn. */
  const computerTurn = (): void => {
    if (state.status === 'IN_PROGRESS' && state.player !== human) {
      send({ type: 'think', level: chosen('game-level') });
      render(labels.thinking);
    }
  };

  const receive = (reply: Reply): void => {
    if (reply.type === 'progress') {
      showCount(reply.iterations);
      return;
    }
    if (reply.type === 'error') {
      fail();
      return;
    }
    waiting = false;
    update(reply.state);
    if (reply.type === 'state') {
      render();
      computerTurn();
      return;
    }
    showCount(reply.iterations);
    const played = fill(labels.computerMoved, {
      board: boardOf(reply.move) + 1,
      cell: cellOf(reply.move) + 1,
      count: formatCount(reply.iterations),
    });
    render(`${played} ${statusText(state, human, labels)}`);
  };

  const newGame = (): void => {
    worker?.terminate();
    worker = undefined;
    waiting = false;
    failed = false;
    state = START;
    fresh = new Set();
    human = chosen('game-side') === 'O' ? 'O' : 'X';
    showCount();
    render();
    computerTurn();
  };

  /** Moves the keyboard focus to a cell: only one cell at a time is in the tab order. */
  const focusCell = (move: number): void => {
    for (const [index, button] of cells.entries()) {
      button.tabIndex = index === move ? 0 : -1;
    }
    cells[move]?.focus();
  };

  cells.forEach((button, move) => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') {
        return;
      }
      const starting = !worker;
      send({ type: 'play', move });
      render(starting ? labels.loading : undefined);
    });
    button.addEventListener('keydown', (event) => {
      const next = moveByKey(move, event.key);
      if (next !== undefined) {
        event.preventDefault();
        focusCell(next);
      }
    });
    button.addEventListener('focus', () => {
      for (const other of cells) {
        other.tabIndex = other === button ? 0 : -1;
      }
    });
  });

  for (const input of root.querySelectorAll<HTMLInputElement>('input[name="game-side"]')) {
    input.addEventListener('change', newGame);
  }
  root.querySelector('[data-new-game]')?.addEventListener('click', newGame);

  render();
  root.dataset['ready'] = 'true';
}
