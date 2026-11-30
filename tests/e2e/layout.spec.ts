/** Responsive layout and motion rules on every page. */
import { expect, test } from '@playwright/test';
import { sitePaths } from '../support/pages';

const WIDTHS = [320, 375, 768, 1024, 1440];

/** Longest transition or animation on the page, in milliseconds. */
const longestMotion = () =>
  [...document.querySelectorAll('*')].reduce((longest, element) => {
    const style = getComputedStyle(element);
    const durations = [style.transitionDuration, style.animationDuration]
      .flatMap((value) => value.split(','))
      .map((value) => Number.parseFloat(value) * (value.trim().endsWith('ms') ? 1 : 1000));
    return Math.max(longest, ...durations.filter(Number.isFinite));
  }, 0);

for (const path of sitePaths()) {
  test(`${path} never scrolls sideways, from 320 px to 1440 px wide`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'phone projects have a fixed viewport');
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${width} px wide`).toBeLessThanOrEqual(0);
    }
  });

  test(`${path} keeps motion to 150 ms or less`, async ({ page }) => {
    await page.goto(path);
    expect(await page.evaluate(longestMotion)).toBeLessThanOrEqual(150);
  });

  test(`${path} has no motion at all when reduced motion is requested`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    expect(await page.evaluate(longestMotion)).toBe(0);
  });
}
