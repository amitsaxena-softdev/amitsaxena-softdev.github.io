/**
 * Every page loads without errors, makes no requests to other sites and sets no cookies.
 * Runs in every browser project.
 */
import { expect, test } from '@playwright/test';
import { sitePaths } from '../support/pages';

for (const path of sitePaths()) {
  test(`${path} loads cleanly, privately and without errors`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL ?? '').origin;
    const problems: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') {
        problems.push(`console error: ${message.text()}`);
      }
    });
    page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
    page.on('requestfailed', (request) => problems.push(`failed request: ${request.url()}`));
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.protocol.startsWith('http') && url.origin !== origin) {
        problems.push(`request to another site: ${request.url()}`);
      }
    });

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await page.waitForLoadState('networkidle');

    expect(problems).toEqual([]);
    expect(await page.context().cookies()).toEqual([]);
  });
}
