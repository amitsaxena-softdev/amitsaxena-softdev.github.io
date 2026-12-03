/**
 * Charts of scores on project pages: the radio buttons, also with the arrow keys, show one
 * metric's table at a time. The switch is CSS only, so there is no script to wait for.
 */
import { expect, test } from '@playwright/test';
import { projectUrl } from '../../src/lib/urls';
import { loadProjects } from '../support/content';

const charts = loadProjects().flatMap(({ id, data }) =>
  data.figures.flatMap((figure) =>
    figure.type === 'scores'
      ? [{ url: projectUrl(id), metrics: Object.keys(figure.series[0]?.scores ?? {}) }]
      : [],
  ),
);

test('at least one project has a chart of scores with two or more metrics', () => {
  expect(charts.some(({ metrics }) => metrics.length > 1)).toBe(true);
});

for (const { url, metrics } of charts) {
  const [first = '', second = ''] = metrics;

  test(`${url}: one metric's table shows at a time, chosen with the radio buttons`, async ({
    page,
  }) => {
    await page.goto(url);
    const chart = page.locator('[data-scores]').first();
    await expect(chart.getByRole('table', { name: first })).toBeVisible();
    for (const metric of metrics) {
      await chart.getByRole('radio', { name: metric }).check();
      for (const other of metrics) {
        await expect(chart.getByRole('table', { name: other, includeHidden: true })).toBeVisible({
          visible: other === metric,
        });
      }
    }
  });

  test(`${url}: the arrow keys move between the metrics`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'phones have no keyboard');
    test.skip(metrics.length < 2, 'a single metric has nothing to switch to');
    await page.goto(url);
    const chart = page.locator('[data-scores]').first();
    await chart.getByRole('radio', { name: first }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(chart.getByRole('radio', { name: second })).toBeChecked();
    await expect(chart.getByRole('table', { name: second })).toBeVisible();
    await expect(chart.getByRole('table', { name: first, includeHidden: true })).toBeHidden();
  });
}
