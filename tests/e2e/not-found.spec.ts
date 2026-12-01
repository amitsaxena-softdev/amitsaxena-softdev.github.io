/** Addresses without a page get the 404 page, with the status 404 and a way back home. */
import { expect, test } from '@playwright/test';

test('an unknown address shows the 404 page with the status 404', async ({ page }) => {
  const response = await page.goto('/no-such-page/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveCount(1);
  await page.locator('main a[href="/"]').click();
  await expect(page).toHaveURL(/\/$/);
});
