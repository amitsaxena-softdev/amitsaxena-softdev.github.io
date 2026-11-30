/** Keyboard use: the skip link comes first, and everything focusable shows a clear focus ring. */
import { expect, test } from '@playwright/test';
import { sitePaths } from '../support/pages';

test.skip(({ isMobile }) => isMobile, 'phones have no keyboard');

/** WebKit moves focus to links only with Option+Tab, as Safari does by default. */
const tabKey = (browserName: string) => (browserName === 'webkit' ? 'Alt+Tab' : 'Tab');

for (const path of sitePaths()) {
  test(`${path}: the skip link is first and moves focus to the main content`, async ({
    page,
    browserName,
  }) => {
    await page.goto(path);
    await page.keyboard.press(tabKey(browserName));
    const skip = page.locator('.skip-link');
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });

  test(`${path}: every focusable element shows a focus ring`, async ({ page, browserName }) => {
    await page.goto(path);
    const count = await page
      .locator('a[href], button, input, select, textarea, [tabindex="0"]')
      .count();
    const missing: string[] = [];
    for (let step = 0; step < count; step++) {
      await page.keyboard.press(tabKey(browserName));
      const ring = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement | null;
        if (!element || element === document.body) {
          return null;
        }
        const style = getComputedStyle(element);
        return {
          name: `${element.tagName.toLowerCase()} "${element.textContent?.trim().slice(0, 40) ?? ''}"`,
          visible: style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) >= 2,
        };
      });
      if (ring && !ring.visible) {
        missing.push(ring.name);
      }
    }
    expect(missing).toEqual([]);
  });
}
