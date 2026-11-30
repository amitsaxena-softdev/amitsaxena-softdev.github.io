/** Every built page is valid HTML (html-validate, recommended rules, config in .htmlvalidate.json). */
import { FileSystemConfigLoader, HtmlValidate, formatterFactory } from 'html-validate';
import { expect, test } from 'vitest';
import { loadPages } from '../support/dist';

const validator = new HtmlValidate(new FileSystemConfigLoader());
const stylish = formatterFactory('stylish');

test.each(loadPages())('$url is valid HTML', async ({ file }) => {
  const report = await validator.validateFile(file);
  expect(report.valid, stylish(report.results)).toBe(true);
});
