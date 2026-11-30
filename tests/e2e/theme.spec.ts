/** Light and dark theme in real browsers: system default, toggle, persistence and keyboard use. */
import { expect, test, type Page } from '@playwright/test';
import { toRgb } from '../support/contrast';
import { loadSite } from '../support/content';
import { tokenColour } from '../support/tokens';

const site = loadSite();
const background = tokenColour('--color-bg');
const toggle = (page: Page) => page.getByRole('button', { name: site.labels.themeToggle });
const bodyBackground = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`with the system set to ${scheme}`, () => {
    test.use({ colorScheme: scheme });

    test('the page follows the system theme', async ({ page }) => {
      await page.goto('/');
      expect(await bodyBackground(page)).toBe(toRgb(background[scheme]));
      await expect(toggle(page)).toHaveAttribute('aria-pressed', String(scheme === 'dark'));
    });

    test('the toggle switches the theme and the choice survives a reload', async ({ page }) => {
      const other = scheme === 'light' ? 'dark' : 'light';
      await page.goto('/');
      await toggle(page).click();
      expect(await bodyBackground(page)).toBe(toRgb(background[other]));
      await expect(toggle(page)).toHaveAttribute('aria-pressed', String(other === 'dark'));

      await page.reload();
      expect(await page.locator('html').getAttribute('data-theme')).toBe(other);
      expect(await bodyBackground(page)).toBe(toRgb(background[other]));
    });
  });
}

test('the toggle works from the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones have no keyboard');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await toggle(page).focus();
  await page.keyboard.press('Enter');
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Space');
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
});

test('the saved theme is applied before the page is shown', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.goto('/', { waitUntil: 'commit' });
  await page.waitForSelector('body', { state: 'attached' });
  expect(await page.locator('html').getAttribute('data-theme')).toBe('dark');
});
