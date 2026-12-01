// @vitest-environment happy-dom
/**
 * The board's controller (src/scripts/game/ui.ts) with a stand-in for the Web Worker that answers
 * asynchronously, like a real one, using the real engine through the worker's own handler.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';
import * as engine from '../../engine/uttt.js';
import { createHandler, type Reply, type Request } from '../../src/scripts/game/protocol';
import { initGame, type WorkerLike } from '../../src/scripts/game/ui';
import { labels } from '../support/game';

class FakeWorker implements WorkerLike {
  static created: FakeWorker[] = [];
  onmessage: ((event: MessageEvent<Reply>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  terminated = false;
  requests: Request[] = [];
  private readonly handle = createHandler(engine, (reply) => {
    if (!this.terminated) {
      this.onmessage?.({ data: reply } as MessageEvent<Reply>);
    }
  });

  constructor() {
    engine.reset(); // a new worker starts with a new game
    FakeWorker.created.push(this);
  }

  postMessage(request: Request): void {
    this.requests.push(request);
    setTimeout(() => {
      this.handle(request);
    }, 0);
  }

  terminate(): void {
    this.terminated = true;
  }
}

/** The board's markup, as GameBoard.astro renders it, reduced to what the controller reads. */
function mount(level = 'EASY'): HTMLElement {
  const boards = [...Array(9).keys()]
    .map(
      (board) =>
        `<div data-board="${board}">${[...Array(9).keys()]
          .map(
            (cell) =>
              `<button type="button" data-move="${board * 9 + cell}" tabindex="${board + cell === 0 ? 0 : -1}"></button>`,
          )
          .join('')}</div>`,
    )
    .join('');
  document.body.innerHTML = `
    <div data-game data-labels='${JSON.stringify(labels)}'>
      <input type="radio" name="game-side" value="X" checked>
      <input type="radio" name="game-side" value="O">
      <input type="radio" name="game-level" value="${level}" checked>
      <button type="button" data-new-game>New</button>
      ${boards}
      <p data-status></p>
      <span data-count>–</span>
    </div>`;
  const root = document.querySelector<HTMLElement>('[data-game]');
  if (!root) {
    throw new Error('no board');
  }
  initGame(root, () => new FakeWorker());
  return root;
}

const cell = (move: number) => document.querySelector<HTMLButtonElement>(`[data-move="${move}"]`);
const status = () => document.querySelector('[data-status]')?.textContent;
const count = () => document.querySelector('[data-count]')?.textContent;
const marks = (mark: string) => document.querySelectorAll(`[data-mark="${mark}"]`).length;
/** Waits for the stand-in worker's answers; a search on a busy machine can take a second. */
const settle = (check: () => void) => vi.waitFor(check, { timeout: 5_000 });

beforeEach(() => {
  FakeWorker.created = [];
});

describe('before the first move', () => {
  test('every cell is playable and no engine has started', () => {
    const root = mount();
    expect(root.dataset['ready']).toBe('true');
    expect(status()).toBe('Play anywhere');
    expect(document.querySelectorAll('[aria-disabled="false"]')).toHaveLength(81);
    expect(document.querySelectorAll('.is-playable')).toHaveLength(9);
    expect(FakeWorker.created).toHaveLength(0);
  });
});

describe('a move', () => {
  test('starts the engine, places the mark, and the computer answers', async () => {
    mount();
    cell(40)?.click();
    expect(status()).toBe('Loading');
    expect(FakeWorker.created).toHaveLength(1);

    await settle(() => {
      expect(status()).toMatch(/^Computer: 5\/\d after 100\. Play in \d$/);
    });
    expect(cell(40)?.dataset['mark']).toBe('X');
    expect(marks('O')).toBe(1);
    expect(count()).toBe('100');
    expect(FakeWorker.created[0]?.requests).toEqual([
      { type: 'play', move: 40 },
      { type: 'think', level: 'EASY' },
    ]);
  });

  test('leaves only the forced board playable, and names the board and cell', async () => {
    mount();
    cell(40)?.click();
    await settle(() => {
      expect(status()).toMatch(/^Computer/);
    });
    const playable = [...document.querySelectorAll<HTMLElement>('.is-playable')];
    expect(playable).toHaveLength(1);
    expect(cell(40)?.getAttribute('aria-label')).toBe('C5 X');
    expect(document.querySelector('[data-board="4"]')?.getAttribute('aria-label')).toBe('B5');
    expect(document.querySelectorAll('.is-new').length).toBeGreaterThan(0);
  });

  test('on a cell that is not playable does nothing', async () => {
    mount();
    cell(40)?.click();
    await settle(() => {
      expect(status()).toMatch(/^Computer/);
    });
    const blocked = [...document.querySelectorAll<HTMLButtonElement>('[aria-disabled="true"]')];
    blocked[0]?.click();
    expect(FakeWorker.created[0]?.requests).toHaveLength(2);
  });

  test('shows the number of simulations the search ran', async () => {
    mount('MEDIUM');
    cell(40)?.click();
    await settle(() => {
      expect(status()).toMatch(/^Computer: /);
    });
    // Medium stops after 5,000 simulations or 1 second; the count shows how many it ran.
    const total = /after ([\d,]+)\./.exec(status() ?? '')?.[1];
    expect(total).toMatch(/^\d{1,3}(,\d{3})*$/);
    expect(count()).toBe(total);
  });
});

describe('the keyboard', () => {
  test('arrow keys move the focus and the one tab stop between cells', () => {
    mount();
    cell(0)?.focus();
    cell(0)?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(cell(1));
    expect(cell(1)?.tabIndex).toBe(0);
    expect(cell(0)?.tabIndex).toBe(-1);
  });

  test('other keys are left to the browser', () => {
    mount();
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    cell(0)?.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });
});

describe('a new game', () => {
  test('ends the engine and clears the board', async () => {
    mount();
    cell(40)?.click();
    document.querySelector<HTMLButtonElement>('[data-new-game]')?.click();
    expect(FakeWorker.created[0]?.terminated).toBe(true);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(marks('X') + marks('O')).toBe(0);
    expect(status()).toBe('Play anywhere');
    expect(count()).toBe('–');
  });

  test('as O lets the computer open', async () => {
    mount();
    const side = document.querySelector<HTMLInputElement>('input[value="O"]');
    if (side) {
      side.checked = true;
      side.dispatchEvent(new Event('change'));
    }
    expect(status()).toBe('Thinking');
    await settle(() => {
      expect(marks('X')).toBe(1);
    });
    expect(status()).toMatch(/^Computer: \d\/\d after 100\. Play in \d$/);
  });
});

describe('when the engine fails', () => {
  test('the board says so and takes no moves', async () => {
    mount();
    cell(40)?.click();
    FakeWorker.created[0]?.onerror?.(new ErrorEvent('error'));
    expect(status()).toBe('Failed');
    expect(FakeWorker.created[0]?.terminated).toBe(true);
    expect(document.querySelectorAll('[aria-disabled="false"]')).toHaveLength(0);
  });

  test('an error reply ends the engine and the board says so', () => {
    mount();
    cell(40)?.click();
    FakeWorker.created[0]?.onmessage?.({
      data: { type: 'error', message: 'Must play in board 4' },
    } as MessageEvent<Reply>);
    expect(status()).toBe('Failed');
    expect(FakeWorker.created[0]?.terminated).toBe(true);
  });

  test('the handler turns an engine error into an error reply', () => {
    const replies: Reply[] = [];
    const handle = createHandler(
      {
        play: () => {
          throw new Error('Must play in board 4');
        },
        think: () => 0,
        state: () => '{}',
      },
      (reply) => replies.push(reply),
    );
    handle({ type: 'play', move: 0 });
    expect(replies).toEqual([{ type: 'error', message: 'Must play in board 4' }]);
  });
});
