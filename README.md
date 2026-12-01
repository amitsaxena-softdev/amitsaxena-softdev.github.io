# amitsaxena-softdev.github.io

Source of my personal site at https://amitsaxena-softdev.github.io: a static site built with
[Astro](https://astro.build), deployed to GitHub Pages.

## Run it

You need Node 26 LTS (see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # production build into dist/
npm run preview    # serve dist/ locally
```

## Edit the content

All texts, links and files shown on the site live in `src/content/`. Layout and styling code never
contains personal content, so editing those files is enough. Step by step, with examples:
[docs/EDITING.md](docs/EDITING.md).

## The game engine

`engine/uttt.js` is the Ultimate Tic-Tac-Toe engine, compiled from its Java repository with TeaVM at
the commit its project page names. Rebuild it with `npm run engine`, which needs Git and a JDK,
version 17 or newer.

## Tests

```bash
npx playwright install   # once
npm run verify           # everything CI runs
```

The testing strategy and what each test covers: [docs/TESTING.md](docs/TESTING.md).

## How changes go live

The repository follows GitHub flow: `main` is the live site, and every change starts on a
short-lived branch (`feat/…`, `fix/…`, `docs/…`, `ci/…`) and reaches `main` through a pull request.

1. Push the branch. [CI](.github/workflows/ci.yml) runs every check on it.
2. Open a pull request, and merge it once the checks pass.
3. CI runs again on `main`. When every check has passed, its last job publishes the build those
   checks tested to GitHub Pages, about five minutes after the merge. If a check fails, nothing is
   published and the previous version stays online.

The ruleset in [.github/rulesets/main.json](.github/rulesets/main.json) protects `main`: changes
arrive only through pull requests whose checks have passed, and `main` cannot be force-pushed or
deleted. It is applied on GitHub (Settings → Rules → Rulesets → Import a ruleset).

Every Monday, [weekly checks](.github/workflows/weekly.yml) look for what can break without a
commit: links to other websites (`npm run check:links` after a build), known vulnerabilities in
the dependencies (`npm audit`), and whether the committed game engine still rebuilds byte for
byte from its pinned commit. They can also be started by hand from the Actions tab.

## More

- [docs/DECISIONS.md](docs/DECISIONS.md): what was decided and why
- [docs/DESIGN.md](docs/DESIGN.md): the design system
- [docs/EDITING.md](docs/EDITING.md): how to change the content
- [docs/SHOWCASES.md](docs/SHOWCASES.md): how the interactive parts work
