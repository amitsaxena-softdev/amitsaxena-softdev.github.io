/**
 * Interactive parts of the project pages: their code loads only when they come near the screen,
 * and they work with the keyboard. Every project with a before/after comparison is covered.
 */
import { expect, test, type Page } from '@playwright/test';
import { projectUrl } from '../../src/lib/urls';
import { loadProjects } from '../support/content';

const withComparison = loadProjects().filter(({ data }) =>
  data.figures.some((figure) => figure.type === 'compare'),
);
const COMPARE_CODE = /\/compare\.[\w-]+\.js$/;

/** Scrolls the comparison into view and waits until its code has run. */
async function openComparison(page: Page) {
  const figure = page.locator('[data-compare]').first();
  await figure.scrollIntoViewIfNeeded();
  await expect(figure).toHaveAttribute('data-ready', 'true');
  return { figure, range: figure.locator('input[type="range"]') };
}

const split = (page: Page) =>
  page
    .locator('[data-compare]')
    .first()
    .evaluate((element) => (element as HTMLElement).style.getPropertyValue('--split'));

test('at least one project has a comparison', () => {
  expect(withComparison.length).toBeGreaterThan(0);
});

for (const { id } of withComparison) {
  const url = projectUrl(id);

  test(`${url}: the comparison's code loads only when it comes near the screen`, async ({
    page,
  }) => {
    const requested: string[] = [];
    page.on('request', (request) => requested.push(request.url()));
    await page.goto(url);
    await page.waitForLoadState('networkidle');
    expect(requested.filter((request) => COMPARE_CODE.test(request))).toEqual([]);

    await openComparison(page);
    expect(requested.filter((request) => COMPARE_CODE.test(request))).toHaveLength(1);
  });

  test(`${url}: the divider follows the keyboard`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'phones have no keyboard');
    await page.goto(url);
    const { range } = await openComparison(page);
    await range.focus();

    await page.keyboard.press('Home');
    await expect(range).toHaveValue('0');
    expect(await split(page)).toBe('0%');

    await page.keyboard.press('End');
    expect(await split(page)).toBe('100%');

    await page.keyboard.press('ArrowLeft');
    expect(await split(page)).toBe('99%');
  });

  test(`${url}: the divider cuts the second image where it sits`, async ({ page }) => {
    await page.goto(url);
    const { figure, range } = await openComparison(page);
    await range.fill('30');
    const after = figure.locator('.compare__side--after');
    await expect(after).toHaveCSS('clip-path', 'inset(0px 0px 0px 30%)');
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test(`${url}: both images show in full, next to or below each other`, async ({ page }) => {
      await page.goto(url);
      const figure = page.locator('[data-compare]').first();
      await expect(figure.locator('input[type="range"]')).toBeHidden();
      const [first, second] = await figure.locator('img').evaluateAll((images) =>
        images.map((image) => {
          const { top, bottom, left, right } = image.getBoundingClientRect();
          return { top, bottom, left, right };
        }),
      );
      expect(first && second).toBeTruthy();
      const overlap =
        first && second
          ? first.left < second.right &&
            second.left < first.right &&
            first.top < second.bottom &&
            second.top < first.bottom
          : true;
      expect(overlap).toBe(false);
    });
  });
}
