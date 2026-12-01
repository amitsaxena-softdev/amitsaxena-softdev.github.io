/** The email address stays out of the page until a visitor asks for it, then works as a link. */
import { expect, test } from '@playwright/test';
import { loadSite } from '../support/content';

const site = loadSite();
const button = '[data-email] button';
const link = '[data-email] a[href^="mailto:"]';

test('the button reveals the address as a mailto link and moves the focus to it', async ({
  page,
}) => {
  await page.goto('/');
  expect(await page.locator('body').innerText()).not.toContain('@');
  await expect(page.locator(link)).toHaveCount(0);

  await page.locator(button).click();

  const revealed = page.locator(link);
  await expect(revealed).toBeFocused();
  const address = (await revealed.textContent()) ?? '';
  expect(address).toMatch(/^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/);
  await expect(revealed).toHaveAttribute('href', `mailto:${address}`);
});

test('the button works with the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones have no keyboard');
  await page.goto('/');
  await page.locator(button).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator(link)).toBeFocused();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the button is hidden and a note says where to find the address', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator(button)).toBeHidden();
    // Playwright's text matchers skip <noscript>, so the note is read through the DOM.
    const note = page.locator('#contact noscript');
    await expect(note).toBeVisible();
    expect(await note.evaluate((element) => element.textContent)).toBe(site.contact.noScript);
  });
});
