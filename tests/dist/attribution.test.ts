/** The published site carries no AI attribution and no generator notice. */
import { expect, test } from 'vitest';
import { textAssets } from '../support/dist';
import { read, relative } from '../support/files';

const ATTRIBUTION = [
  /co-authored-by/i,
  /generated (?:with|by) (?:\[?claude|chatgpt|copilot|gemini|an? ai\b|ai\b)/i,
  /noreply@anthropic\.com/i,
  /<meta[^>]+name="generator"/i,
  /\u{1F916}/u,
];

test('no published file contains AI attribution or a generator notice', () => {
  const offending = textAssets()
    .filter((file) => ATTRIBUTION.some((pattern) => pattern.test(read(file))))
    .map(relative);
  expect(offending).toEqual([]);
});
