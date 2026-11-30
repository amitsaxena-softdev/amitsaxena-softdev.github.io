/** No AI attribution anywhere in the repository (a rule from the brief, see CLAUDE.md). */
import { expect, test } from 'vitest';
import { fromRoot, read, relative, root, walk } from '../support/files';

const ATTRIBUTION: RegExp[] = [
  /^\s*co-authored-by:/im,
  /generated (?:with|by) (?:\[?claude|chatgpt|copilot|gemini|an? ai\b|ai\b)/i,
  /noreply@anthropic\.com/i,
  // The robot emoji that "generated with" footers use, written as an escape so this file passes.
  /\u{1F916}/u,
];

const BINARY = /\.(woff2?|png|jpe?g|gif|webp|avif|ico|pdf|zip|jar)$/i;

test('no file contains AI attribution', () => {
  const offending = walk(root)
    .filter((file) => !BINARY.test(file) && !file.endsWith('package-lock.json'))
    .filter((file) => ATTRIBUTION.some((pattern) => pattern.test(read(file))))
    .map(relative);
  expect(offending).toEqual([]);
});

test('package.json names no AI author or contributor', () => {
  const manifest = JSON.parse(read(fromRoot('package.json'))) as Record<string, unknown>;
  expect(manifest['author']).toBeUndefined();
  expect(manifest['contributors']).toBeUndefined();
});
