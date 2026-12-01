// cspell:ignore Pgame
/**
 * Builds the web version of the Ultimate Tic-Tac-Toe engine: engine/uttt.js.
 *
 * The project page src/content/projects/ultimate-tic-tac-toe/index.md names the game's
 * repository and a commit. This script checks out that commit into engine/.cache/game, compiles
 * its engine and computer player together with engine/src/main/java using TeaVM (run by the game
 * repository's own Gradle wrapper), and writes engine/uttt.js and engine/uttt.json, which records
 * where the build came from.
 *
 * Usage:
 *   npm run engine                    build from the commit the project page names
 *   npm run engine -- --source <dir>  build from a local copy of the game, to try out changes;
 *                                     the tests then fail until it is built from the commit
 *
 * Needs Git and a JDK, version 17 or newer.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const root = fileURLToPath(new URL('../', import.meta.url));
const engineDir = path.join(root, 'engine');
const projectFile = path.join(root, 'src/content/projects/ultimate-tic-tac-toe/index.md');

const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: 'inherit' });
const read = (command, args, cwd) => execFileSync(command, args, { cwd, encoding: 'utf8' }).trim();

/** The repository and commit the project page names. */
function pinnedSource() {
  const frontMatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(projectFile, 'utf8'))?.[1];
  const { repo, commit } = parse(frontMatter ?? '') ?? {};
  if (typeof repo !== 'string' || !/^[0-9a-f]{40}$/.test(String(commit))) {
    throw new Error(`${path.relative(root, projectFile)} must name the repo and the full commit`);
  }
  return { repo, commit };
}

/** Checks out exactly `commit` of `repo` into engine/.cache/game and returns that folder. */
function checkout({ repo, commit }) {
  const dir = path.join(engineDir, '.cache', 'game');
  if (!existsSync(path.join(dir, '.git'))) {
    mkdirSync(dir, { recursive: true });
    run('git', ['init', '--quiet'], dir);
    run('git', ['remote', 'add', 'origin', `${repo}.git`], dir);
  }
  run('git', ['fetch', '--quiet', '--depth', '1', 'origin', commit], dir);
  run('git', ['checkout', '--quiet', '--force', '--detach', commit], dir);
  const head = read('git', ['rev-parse', 'HEAD'], dir);
  if (head !== commit) {
    throw new Error(`Checked out ${head}, expected ${commit}`);
  }
  return dir;
}

const args = process.argv.slice(2);
const sourceAt = args.indexOf('--source');
const local = sourceAt >= 0 ? path.resolve(args[sourceAt + 1] ?? '.') : undefined;
const pinned = pinnedSource();
const gameDir = local ?? checkout(pinned);

const gradlew = path.join(gameDir, process.platform === 'win32' ? 'gradlew.bat' : 'gradlew');
run(
  gradlew,
  [
    '--project-dir',
    engineDir,
    '--console=plain',
    '--quiet',
    `-PgameSources=${path.join(gameDir, 'src', 'main', 'java')}`,
    'generateJavaScript',
  ],
  gameDir,
);

const built = path.join(engineDir, 'build', 'generated', 'teavm', 'js', 'uttt.js');
copyFileSync(built, path.join(engineDir, 'uttt.js'));
const teavm = /id\("org\.teavm"\) version "([^"]+)"/.exec(
  readFileSync(path.join(engineDir, 'build.gradle.kts'), 'utf8'),
)?.[1];
const metadata = {
  repository: pinned.repo,
  commit: local ? null : pinned.commit,
  builtFrom: local ? 'a local working copy' : 'the pinned commit',
  teavm,
  sha256: createHash('sha256').update(readFileSync(built)).digest('hex'),
};
writeFileSync(path.join(engineDir, 'uttt.json'), `${JSON.stringify(metadata, null, 2)}\n`);
console.log(
  `Wrote engine/uttt.js (${Math.round(readFileSync(built).length / 1024)} KB) from ${
    local ? `${local} (not the pinned commit)` : `${pinned.repo} at ${pinned.commit.slice(0, 7)}`
  }.`,
);
