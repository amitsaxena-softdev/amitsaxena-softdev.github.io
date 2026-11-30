/** Project housekeeping that keeps builds reproducible and the documentation trustworthy. */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { parse } from 'yaml';
import { fromRoot, read, relative, walk } from '../support/files';

const manifest = JSON.parse(read(fromRoot('package.json'))) as {
  scripts: Record<string, string>;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  engines: { node: string };
};

describe('dependencies', () => {
  test('every dependency is pinned to an exact version', () => {
    const loose = Object.entries({ ...manifest.dependencies, ...manifest.devDependencies })
      .filter(([, version]) => !/^\d+\.\d+\.\d+$/.test(version))
      .map(([name, version]) => `${name}@${version}`);
    expect(loose).toEqual([]);
  });

  test('.nvmrc names a Node version that meets the engines field', () => {
    const nvmrc = Number(read(fromRoot('.nvmrc')).trim());
    const minimum = Number(/>=\s*(\d+)/.exec(manifest.engines.node)?.[1]);
    expect(nvmrc).toBeGreaterThanOrEqual(minimum);
  });
});

describe('continuous integration', () => {
  const workflows = walk(fromRoot('.github/workflows')).filter((file) => /\.ya?ml$/.test(file));

  test('workflows exist and parse', () => {
    expect(workflows.length).toBeGreaterThan(0);
    for (const file of workflows) {
      expect(() => parse(read(file)), relative(file)).not.toThrow();
    }
  });

  test('every `npm run` script used in a workflow exists in package.json', () => {
    const missing = workflows.flatMap((file) =>
      [...read(file).matchAll(/npm run ([\w:-]+)/g)]
        .map((match) => match[1] ?? '')
        .filter((script) => !(script in manifest.scripts))
        .map((script) => `${relative(file)}: npm run ${script}`),
    );
    expect(missing).toEqual([]);
  });

  test('workflows never push commits or open pull requests (Amit makes every commit)', () => {
    const writing = workflows.filter((file) =>
      /git push|git commit|contents:\s*write|pull-requests:\s*write/.test(read(file)),
    );
    expect(writing.map(relative)).toEqual([]);
  });

  test('there is no Dependabot version-update configuration (its pull requests are bot commits)', () => {
    expect(existsSync(fromRoot('.github/dependabot.yml'))).toBe(false);
  });
});

describe('documentation', () => {
  const docs = [fromRoot('CLAUDE.md'), fromRoot('README.md'), ...walk(fromRoot('docs'))].filter(
    (file) => file.endsWith('.md'),
  );

  test('every relative link in the documentation points to an existing file', () => {
    const broken = docs.flatMap((file) =>
      [...read(file).matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)]
        .map((match) => match[1] ?? '')
        .filter((target) => !/^[a-z]+:/i.test(target))
        .filter((target) => !existsSync(path.resolve(path.dirname(file), target)))
        .map((target) => `${relative(file)} → ${target}`),
    );
    expect(broken).toEqual([]);
  });

  test('decision log entries are dated and newest first', () => {
    const dates = [
      ...read(fromRoot('docs/DECISIONS.md')).matchAll(/^## (\d{4}-\d{2}-\d{2})\b/gm),
    ].map((match) => match[1] ?? '');
    expect(dates.length).toBeGreaterThan(0);
    expect([...dates].sort().reverse()).toEqual(dates);
  });
});
