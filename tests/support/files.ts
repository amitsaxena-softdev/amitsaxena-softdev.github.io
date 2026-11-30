import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Absolute path of the repository root. */
export const root = fileURLToPath(new URL('../../', import.meta.url));

export const fromRoot = (...parts: string[]): string => path.join(root, ...parts);

/** A path relative to the repository root, with forward slashes, for readable messages. */
export const relative = (file: string): string =>
  path.relative(root, file).split(path.sep).join('/');

export const read = (file: string): string => readFileSync(file, 'utf8');

/** Skipped wherever they appear. */
const SKIPPED_EVERYWHERE = new Set(['.git', 'node_modules']);

/** Build, test and report output, skipped at the repository root only: tests/dist/ holds tests. */
const SKIPPED_AT_ROOT = new Set(
  [
    'dist',
    '.astro',
    'coverage',
    'playwright-report',
    'test-results',
    'blob-report',
    '.lighthouseci',
  ].map((folder) => fromRoot(folder)),
);

/** Every file below `dir`, skipping dependency folders and the output and report folders. */
export function walk(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (SKIPPED_EVERYWHERE.has(entry.name) || SKIPPED_AT_ROOT.has(full)) {
      continue;
    }
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}
