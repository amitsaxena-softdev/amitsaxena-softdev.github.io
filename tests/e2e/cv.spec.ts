/**
 * The CV opens in a new tab from the header, and the page itself stays where it was. Some
 * browsers download a PDF opened in a new tab instead of showing it, so the test checks that a
 * new tab opened and requested the CV.
 */
import { expect, test } from '@playwright/test';
import { sitePaths } from '../support/pages';

for (const path of sitePaths()) {
  test(`${path}: the header's CV link opens the PDF in a new tab`, async ({ page }) => {
    await page.goto(path);
    const [tab, request] = await Promise.all([
      page.waitForEvent('popup'),
      page
        .context()
        .waitForEvent('request', (candidate) => /\/CV_[\w-]+\.pdf$/.test(candidate.url())),
      page.locator('body > header a[href$=".pdf"]').click(),
    ]);
    expect(tab).not.toBe(page);
    expect(request.method()).toBe('GET');
    expect(new URL(page.url()).pathname).toBe(path);
  });
}
