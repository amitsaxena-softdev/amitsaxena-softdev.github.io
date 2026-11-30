/** Project housekeeping that keeps builds reproducible and the documentation trustworthy. */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { parse } from 'yaml';
import { fromRoot, read, relative, root, walk } from '../support/files';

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

describe('ignore rules', () => {
  /** Folders whose files all belong in the repository. */
  const SOURCE_FOLDERS = ['.github', 'docs', 'public', 'scripts', 'src', 'tests'];

  test('no source, test or documentation folder is ignored by git or Prettier', () => {
    // `dist/` in .gitignore once matched tests/dist/ too, so those tests were never committed and
    // CI ran without them. Prettier skips what .gitignore and .prettierignore list (both use
    // gitignore syntax), so git checks both, with .prettierignore as its extra excludes file.
    const folders = [
      ...new Set(
        SOURCE_FOLDERS.filter((folder) => existsSync(fromRoot(folder)))
          .flatMap((folder) => walk(fromRoot(folder)))
          .map((file) => `${relative(path.dirname(file))}/`),
      ),
    ];
    const check = spawnSync(
      'git',
      ['-c', 'core.excludesFile=.prettierignore', 'check-ignore', '--no-index', '-v', '--stdin'],
      { cwd: root, input: folders.join('\n'), encoding: 'utf8' },
    );
    // Exit status 0: some folder is ignored; 1: none is; anything else: git could not check.
    if (check.status !== 0 && check.status !== 1) {
      throw new Error(`git check-ignore failed: ${check.error?.message ?? check.stderr}`);
    }
    const ignored = check.stdout
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [rule, folder] = line.split('\t');
        return `${folder} is ignored by ${rule}`;
      });
    expect(folders.length).toBeGreaterThan(0);
    expect(ignored).toEqual([]);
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
