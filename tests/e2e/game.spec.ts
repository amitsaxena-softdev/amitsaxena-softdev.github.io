/**
 * The playable Ultimate Tic-Tac-Toe board: the engine loads with the first move, the computer
 * answers with a legal move and a live count, the keyboard works, a new game cancels a search,
 * and the page keeps responding while the computer thinks.
 */
import { expect, test, type Page } from '@playwright/test';
import { projectUrl } from '../../src/lib/urls';
import { loadProjects } from '../support/content';

const project = loadProjects().find(({ data }) =>
  data.figures.some((figure) => figure.type === 'game'),
);
const figure = project?.data.figures.find((candidate) => candidate.type === 'game');
const labels = figure?.type === 'game' ? figure.labels : undefined;
const url = projectUrl(project?.id ?? '');
const WORKER = /\/worker-[\w-]+\.js$/;

const cell = (page: Page, move: number) => page.locator(`[data-move="${move}"]`);
const status = (page: Page) => page.locator('[data-status]');
const marks = (page: Page, mark: string) => page.locator(`.game__cell[data-mark="${mark}"]`);

/** Opens the page and waits until the board is ready, at the given strength. */
async function open(page: Page, level: 'EASY' | 'MEDIUM' | 'HARD' = 'EASY') {
  await page.goto(url);
  await expect(page.locator('[data-game]')).toHaveAttribute('data-ready', 'true');
  await page.locator(`input[name="game-level"][value="${level}"]`).check();
}

test('a project has the game', () => {
  expect(labels).toBeDefined();
});

test('the engine loads with the first move, not before', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (request) => requested.push(request.url()));
  await open(page);
  await page.waitForLoadState('networkidle');
  expect(requested.filter((request) => WORKER.test(request))).toEqual([]);

  await cell(page, 40).click();
  await expect(marks(page, 'O')).toHaveCount(1);
  expect(requested.filter((request) => WORKER.test(request))).toHaveLength(1);
});

test('the computer answers a move and says where and after how many simulations', async ({
  page,
}) => {
  await open(page);
  await cell(page, 40).click();
  await expect(status(page)).toContainText('100');
  await expect(cell(page, 40)).toHaveAttribute('data-mark', 'X');
  await expect(marks(page, 'O')).toHaveCount(1);
  // The computer had to answer in board 5, the one the visitor's centre cell sent it to.
  const reply = await marks(page, 'O').first().getAttribute('data-move');
  expect(Math.floor(Number(reply) / 9)).toBe(4);
  await expect(page.locator('[data-count]')).toHaveText('100');
});

test('the count rises while Hard searches', async ({ page }) => {
  await open(page, 'HARD');
  await cell(page, 40).click();
  await expect(status(page)).toHaveText(labels?.thinking ?? '');
  const counter = page.locator('[data-count]');
  await expect(counter).toHaveText(/^\d{1,3}(,\d{3})+$/);
  const early = Number((await counter.textContent())?.replace(/,/g, ''));
  await expect
    .poll(async () => Number((await counter.textContent())?.replace(/,/g, '')))
    .toBeGreaterThan(early);
  await expect(marks(page, 'O')).toHaveCount(1, { timeout: 5_000 });
});

test('arrow keys move between cells and Enter plays', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones have no keyboard');
  await open(page);
  await cell(page, 0).focus();
  // Four rows down and four columns right of the top-left cell: the centre of the centre board.
  for (const key of [...Array(4).fill('ArrowDown'), ...Array(4).fill('ArrowRight')]) {
    await page.keyboard.press(key);
  }
  await expect(cell(page, 40)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(cell(page, 40)).toHaveAttribute('data-mark', 'X');
  await expect(marks(page, 'O')).toHaveCount(1);
});

test('a new game during the search ends it, so the old move never lands', async ({ page }) => {
  await open(page, 'HARD');
  await cell(page, 40).click();
  await expect(status(page)).toHaveText(labels?.thinking ?? '');
  await page.locator('[data-new-game]').click();
  await expect(marks(page, 'X')).toHaveCount(0);
  await page.waitForTimeout(2_000); // longer than Hard's 1.5 s search
  await expect(marks(page, 'O')).toHaveCount(0);
  await expect(status(page)).toHaveText(labels?.yourMoveAny ?? '');
});

test('playing O, the computer opens', async ({ page }) => {
  await open(page);
  await page.locator('input[name="game-side"][value="O"]').check();
  await expect(marks(page, 'X')).toHaveCount(1);
  await expect(page.locator('[data-move][aria-disabled="false"]')).not.toHaveCount(0);
});

test('the page keeps responding while the computer searches', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium reports long tasks');
  await open(page, 'HARD');
  await page.evaluate(() => {
    const tasks: number[] = [];
    (window as unknown as { longTasks: number[] }).longTasks = tasks;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        tasks.push(entry.duration);
      }
    }).observe({ type: 'longtask' });
  });
  await cell(page, 40).click();
  await expect(marks(page, 'O')).toHaveCount(1, { timeout: 5_000 });
  const longTasks = await page.evaluate(
    () => (window as unknown as { longTasks: number[] }).longTasks,
  );
  // A search on the page itself would block it for the whole 1.5 s. Short tasks, such as
  // drawing the board, stay far below the limit.
  expect(longTasks.filter((duration) => duration >= 500)).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the board is hidden and a note links the desktop version', async ({ page }) => {
    await page.goto(url);
    await expect(page.locator('.game__board')).toBeHidden();
    const note = page.locator('[data-game] noscript');
    expect(await note.evaluate((element) => element.textContent)).toContain(labels?.download ?? '');
  });
});
