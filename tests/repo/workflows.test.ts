/**
 * The workflows and the ruleset for main. The site goes online only from main, only after every
 * check has passed, and exactly as the checks saw it; no other job may write anything.
 */
import { describe, expect, test } from 'vitest';
import { parse } from 'yaml';
import { fromRoot, read, relative, walk } from '../support/files';

interface Step {
  uses?: string;
  run?: string;
  with?: Record<string, unknown>;
}

interface Job {
  name?: string;
  needs?: string | string[];
  if?: string;
  permissions?: Record<string, string>;
  environment?: { name?: string };
  strategy?: { matrix?: { include?: Record<string, string>[] } };
  steps?: Step[];
}

interface Workflow {
  on: Record<string, unknown>;
  permissions?: Record<string, string>;
  concurrency?: Record<string, unknown>;
  jobs: Record<string, Job>;
}

interface Ruleset {
  target: string;
  enforcement: string;
  conditions: { ref_name: { include: string[] } };
  bypass_actors: unknown[];
  rules: { type: string; parameters?: Record<string, unknown> }[];
}

const workflowFiles = walk(fromRoot('.github/workflows')).filter((file) => /\.ya?ml$/.test(file));
const load = (file: string) => parse(read(file)) as Workflow;
const ci = load(fromRoot('.github/workflows/ci.yml'));
const weekly = load(fromRoot('.github/workflows/weekly.yml'));
const ruleset = JSON.parse(read(fromRoot('.github/rulesets/main.json'))) as Ruleset;

function job(workflow: Workflow, id: string): Job {
  const found = workflow.jobs[id];
  if (!found) {
    throw new Error(`The workflow has no job "${id}"`);
  }
  return found;
}

const steps = (of: Job) => of.steps ?? [];
const commands = (of: Job) => steps(of).flatMap((step) => (step.run ? [step.run] : []));
/** The steps that use `action` (for example actions/checkout), at any version. */
const using = (of: Job, action: string) =>
  steps(of).filter((step) => step.uses?.startsWith(`${action}@`));

/** The names a job's checks have on GitHub: one per matrix entry. */
function checkNames(id: string, of: Job): string[] {
  const name = of.name ?? id;
  const entries = of.strategy?.matrix?.include ?? [{}];
  return entries.map((entry) =>
    name.replace(/\$\{\{\s*matrix\.(\w+)\s*\}\}/g, (_, key: string) => entry[key] ?? ''),
  );
}

describe('deploying (ci.yml)', () => {
  const deploy = job(ci, 'deploy');
  const checks = Object.keys(ci.jobs).filter((id) => id !== 'deploy');

  test('the deploy job waits for every other job', () => {
    expect(checks.length).toBeGreaterThan(0);
    expect([deploy.needs ?? []].flat().sort()).toEqual([...checks].sort());
  });

  test('it deploys from main only, to the GitHub Pages environment', () => {
    expect(deploy.if).toBe("github.ref == 'refs/heads/main'");
    expect(deploy.environment?.name).toBe('github-pages');
  });

  test('it publishes the build the checks tested, without building again', () => {
    const uploaded = using(job(ci, 'build'), 'actions/upload-artifact').map((s) => s.with?.name);
    expect(uploaded).toContain('dist');
    expect(using(deploy, 'actions/download-artifact').map((s) => s.with?.name)).toEqual(['dist']);
    expect(using(deploy, 'actions/upload-pages-artifact').map((s) => s.with?.path)).toEqual([
      'dist/',
    ]);
    expect(using(deploy, 'actions/deploy-pages')).toHaveLength(1);
    expect(commands(deploy)).toEqual([]);
  });

  test('a newer push cancels older checks, except on main, so a deployment never stops halfway', () => {
    expect(ci.concurrency?.['cancel-in-progress']).toBe("${{ github.ref != 'refs/heads/main' }}");
  });
});

describe('permissions', () => {
  test('every workflow can only read the repository', () => {
    for (const file of workflowFiles) {
      expect(load(file).permissions, relative(file)).toEqual({ contents: 'read' });
    }
  });

  test('only the deploy job gets more, and only what publishing to Pages needs', () => {
    const extended = workflowFiles.flatMap((file) =>
      Object.entries(load(file).jobs)
        .filter(([, of]) => of.permissions)
        .map(([id]) => `${relative(file)}: ${id}`),
    );
    expect(extended).toEqual(['.github/workflows/ci.yml: deploy']);
    expect(job(ci, 'deploy').permissions).toEqual({ pages: 'write', 'id-token': 'write' });
  });

  test("workflows use only GitHub's own actions, each at a released major version", () => {
    const others = workflowFiles.flatMap((file) =>
      Object.values(load(file).jobs)
        .flatMap(steps)
        .flatMap((step) => (step.uses ? [step.uses] : []))
        .filter((uses) => !/^actions\/[\w-]+@v\d+$/.test(uses))
        .map((uses) => `${relative(file)}: ${uses}`),
    );
    expect(others).toEqual([]);
  });
});

describe('weekly checks (weekly.yml)', () => {
  test('run once a week and on demand', () => {
    const schedule = weekly.on['schedule'] as { cron: string }[];
    expect(schedule).toHaveLength(1);
    expect(schedule[0]?.cron).toMatch(/^\d+ \d+ \* \* [0-6]$/);
    expect(weekly.on).toHaveProperty('workflow_dispatch');
  });

  test('check the links on a fresh build', () => {
    const links = commands(job(weekly, 'links'));
    expect(links.indexOf('npm run build')).toBeGreaterThanOrEqual(0);
    expect(links.indexOf('npm run build')).toBeLessThan(links.indexOf('npm run check:links'));
  });

  test('look for known vulnerabilities', () => {
    expect(commands(job(weekly, 'audit'))).toContain('npm audit --audit-level=high');
  });

  test('rebuild the game engine and compare it with the committed one', () => {
    const engine = commands(job(weekly, 'engine'));
    const build = engine.indexOf('npm run engine');
    expect(build).toBeGreaterThanOrEqual(0);
    expect(engine.slice(build + 1)).toContain(
      'git diff --exit-code -- engine/uttt.js engine/uttt.json',
    );
  });
});

describe('the ruleset for main (.github/rulesets/main.json)', () => {
  const rule = (type: string) => ruleset.rules.find((candidate) => candidate.type === type);

  test('applies to the default branch, for everyone', () => {
    expect(ruleset.target).toBe('branch');
    expect(ruleset.enforcement).toBe('active');
    expect(ruleset.conditions.ref_name.include).toEqual(['~DEFAULT_BRANCH']);
    expect(ruleset.bypass_actors).toEqual([]);
  });

  test('changes arrive by pull request; no force pushes, and the branch cannot be deleted', () => {
    expect(rule('pull_request')).toBeDefined();
    expect(rule('non_fast_forward')).toBeDefined();
    expect(rule('deletion')).toBeDefined();
  });

  test('it requires exactly the checks that CI runs on every branch', () => {
    // A renamed job would leave a required check that never reports, and nothing could be merged.
    const required = (
      (rule('required_status_checks')?.parameters?.['required_status_checks'] ?? []) as {
        context: string;
      }[]
    ).map((check) => check.context);
    const expected = Object.entries(ci.jobs)
      .filter(([id]) => id !== 'deploy')
      .flatMap(([id, of]) => checkNames(id, of));
    expect(required.toSorted()).toEqual(expected.toSorted());
  });
});
