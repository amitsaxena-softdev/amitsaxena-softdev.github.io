# Testing and CI

Every rule from the brief that a machine can check is checked automatically, on every push. This
page explains what runs, how to run it, and which test guards which requirement.

## Principles

- **Test the promise, not just the code.** Besides code behaviour, the tests check the rules the
  site makes to its readers: contrast, keyboard access, privacy, honest content, no AI attribution.
- **Fast feedback first.** Lint and unit tests take seconds; the build, browser tests and
  Lighthouse run after them.
- **Same checks everywhere.** `npm run verify` runs locally exactly what CI runs.
- **Clear failures.** A failing test names the file, the field or the element, and what to change.
- **Nothing commits for us.** CI is read-only. No bots, no automatic fixes, no Dependabot version
  updates, so Amit stays the only contributor.

## The layers

| #   | Layer      | Tool                                               | What it checks                                                                                                                                                                                                                                                                                      | Where                    | Command                         |
| --- | ---------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ------------------------------- |
| 1   | Static     | Prettier, ESLint, Stylelint, cspell, `astro check` | Formatting; code quality and accessibility of markup (jsx-a11y); design tokens only; spelling (British English, German for legal pages); types and content schemas                                                                                                                                  | configs in the repo root | `npm run lint`, `npm run check` |
| 2   | Unit       | Vitest (+ happy-dom)                               | Theme logic and bootstrap, contrast maths, design tokens, email encoding and reveal, dates, link text, photo preparation, bar widths, lazy loading, the slider, the game engine (run in Node), the game board, the preview images and icon, the weekly link check                                   | `tests/unit`             | `npm test`                      |
| 3   | Component  | Vitest + Astro container API                       | Each component's markup and accessibility attributes                                                                                                                                                                                                                                                | `tests/components`       | `npm test`                      |
| 4   | Content    | Vitest + the content schemas                       | Every content file matches its schema, typos give clear errors, writing rules, Generali without numbers, the CV and the photo, projects                                                                                                                                                             | `tests/content`          | `npm test`                      |
| 5   | Repository | Vitest                                             | Content/design separation, no AI attribution, exact version pins, CI hygiene, the deploy gate and the ruleset for main, ignore rules, documentation links                                                                                                                                           | `tests/repo`             | `npm test`                      |
| 6   | Built site | Vitest + cheerio + html-validate                   | Valid HTML, titles and descriptions, landmarks, headings, links and anchors, CSP, privacy, performance budget, no generator notice, CV download, images without metadata and with alt text, project pages, their charts and the game board, link previews, icons, sitemap, robots.txt, the 404 page | `tests/dist`             | `npm run test:dist`             |
| 7   | Browser    | Playwright + axe-core                              | Every page in Chromium, Firefox, WebKit and on two phones: loads cleanly, no third-party requests, no cookies, theme, axe accessibility in both themes, keyboard and focus, layout from 320 to 1440 px, motion, email reveal, the slider, the game, the 404 page                                    | `tests/e2e`              | `npm run test:e2e`              |
| 8   | Lighthouse | Lighthouse CI                                      | Every page, mobile and desktop, three runs each: at least 95 in all four categories                                                                                                                                                                                                                 | `lighthouserc.*.cjs`     | `npm run test:lighthouse`       |

Coverage: Vitest measures the code in `src/lib` and `src/scripts` and fails below 95 % of lines,
functions and statements, or 90 % of branches.

## Running the tests

```bash
npm install                      # once
npx playwright install           # once: downloads the test browsers
npm run lint && npm run check    # static checks
npm test                         # layers 2 to 5, in seconds
npm run build && npm run test:dist
npm run test:e2e                 # starts `astro preview` itself
npm run test:lighthouse          # needs Google Chrome
npm run verify                   # all of the above, in CI order
```

Useful while working: `npm run test:watch` re-runs affected tests on save;
`npx playwright test --ui` shows the browser tests step by step;
`npx playwright show-report` opens the last browser test report.

## The CI pipeline

[`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs on every push to any branch:

```text
quality ─────────────── lint · type check · unit, component, content, repo tests (+ coverage)
build ──┬─ e2e ×3 ────── Chromium (+ Pixel 7) · Firefox · WebKit (+ iPhone 15)
        └─ lighthouse ── mobile + desktop, every page
build itself: strict build · checks of dist/ · dist uploaded for the next jobs
deploy (main only) ──── after every job above has passed: that same dist/ to GitHub Pages
```

- Reports are kept for 7 days as workflow artifacts: coverage, Playwright report (on failure),
  Lighthouse reports. Lighthouse reports are stored as files, never uploaded to public storage.
- **Deploy:** on `main` only, and only after every job above has passed, the `deploy` job
  publishes the `dist/` artifact those jobs tested to GitHub Pages, so the site online is exactly
  the build that passed. On other branches it is skipped. It is the only job with more than read
  access, and it may only deploy to Pages. On `main`, a newer push waits for the running workflow
  instead of cancelling it, so a deployment never stops halfway.
- **Protecting main:** the ruleset in [`.github/rulesets/main.json`](../.github/rulesets/main.json)
  lets changes reach `main` only through pull requests whose six checks have passed (the deploy
  job is not one of them), and blocks force pushes and deletion. `workflows.test.ts` keeps its
  list of checks equal to the CI jobs: a renamed job would otherwise leave a required check that
  never reports, and nothing could be merged.

## Weekly checks

[`.github/workflows/weekly.yml`](../.github/workflows/weekly.yml) runs every Monday at 06:17 UTC,
and by hand from the Actions tab (Weekly checks → Run workflow). It checks what can break without
a commit:

| Job                                   | What it does                                                                                                 | If it fails                                                                                        |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Links to other websites               | Builds the site and asks every link to another website for an answer (`npm run check:links`)                 | The log names the link, its status and the pages with it: fix or remove the link in `src/content/` |
| Known vulnerabilities in dependencies | `npm audit --audit-level=high`                                                                               | Update the package named in the report, on a branch, to an exact version                           |
| Game engine rebuilds byte for byte    | Rebuilds `engine/uttt.js` from the pinned commit with Temurin JDK 25 and compares it with the committed file | The build is no longer reproducible: run `npm run engine` locally and look at what changed         |

- LinkedIn answers automated requests with the status 999, also for pages that exist, and any
  site may answer 429 (too many requests). The link check lists such links as "unchecked" and does
  not fail because of them.
- GitHub emails a failed scheduled run to the person who last changed the schedule in the
  workflow file.
- GitHub pauses scheduled workflows in a public repository after 60 days without activity in it,
  and says so in the Actions tab, where one click turns them back on.

## Requirement → test

Status "now" means the check runs today; "step N" means it arrives with that build step.

| Requirement (from the brief)                                                                                  | Checked by                                                                                                                                                                                                          | Status                            |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| Builds without warnings                                                                                       | `scripts/build-strict.mjs`                                                                                                                                                                                          | now                               |
| Lighthouse ≥ 95 in all categories, mobile and desktop                                                         | `lighthouserc.*.cjs`                                                                                                                                                                                                | now                               |
| WCAG AA, semantic HTML                                                                                        | axe (`a11y.spec.ts`), jsx-a11y lint, `html-validate.test.ts`, `pages.test.ts`                                                                                                                                       | now                               |
| WCAG AA contrast in both themes                                                                               | `tokens.test.ts`, axe                                                                                                                                                                                               | now                               |
| Keyboard navigation, visible focus                                                                            | `keyboard.spec.ts`, theme toggle keyboard test                                                                                                                                                                      | now                               |
| Mobile-first and responsive                                                                                   | `layout.spec.ts` (320–1440 px), phone projects                                                                                                                                                                      | now                               |
| Light and dark mode                                                                                           | `theme.test.ts`, `theme.spec.ts`                                                                                                                                                                                    | now                               |
| Subtle motion; `prefers-reduced-motion` respected                                                             | `layout.spec.ts`                                                                                                                                                                                                    | now                               |
| At most two typefaces, self-hosted                                                                            | Stylelint `font-family` rule, `privacy.test.ts`, `smoke.spec.ts`                                                                                                                                                    | now                               |
| One accent colour, tokens only                                                                                | Stylelint colour rules, `tokens.test.ts`                                                                                                                                                                            | now                               |
| No tracking, cookies or third-party requests                                                                  | `smoke.spec.ts` (cookies, requests), `privacy.test.ts`                                                                                                                                                              | now                               |
| No phone number; no street address outside the Impressum                                                      | `privacy.test.ts`                                                                                                                                                                                                   | now                               |
| Email protected from scrapers                                                                                 | `privacy.test.ts` (no plain address in the build), `email.test.ts`, `contact.spec.ts` (click, keyboard, without scripts)                                                                                            | now                               |
| Content separate from design                                                                                  | `separation.test.ts`                                                                                                                                                                                                | now                               |
| Content validated with clear errors                                                                           | the build (Zod), `tests/content/*`                                                                                                                                                                                  | now                               |
| No buzzwords or exclamation marks; no "47 %"; never "AI Engineer"                                             | `writing.test.ts`                                                                                                                                                                                                   | now                               |
| Generali described without numbers                                                                            | `entries.test.ts`                                                                                                                                                                                                   | now                               |
| No AI attribution anywhere                                                                                    | `tests/repo/attribution.test.ts`, `tests/dist/attribution.test.ts`                                                                                                                                                  | now                               |
| Content Security Policy                                                                                       | `csp.test.ts`                                                                                                                                                                                                       | now                               |
| All links work                                                                                                | `links.test.ts` (internal links and anchors); `npm run check:links` weekly (links to other websites)                                                                                                                | now                               |
| Performance budget                                                                                            | `budget.test.ts` (first visit before scrolling 150 KB, whole page 300 KB), Lighthouse                                                                                                                               | now                               |
| Title, description, canonical URL, language per page                                                          | `pages.test.ts`                                                                                                                                                                                                     | now                               |
| Open Graph and Twitter tags, 1200×630 preview image, favicon, sitemap, robots.txt                             | `meta.test.ts` (tags, image size, icons, sitemap matches the pages, robots.txt, no page hidden from search), `og.test.ts` (icon and rule visible in the image)                                                      | now                               |
| CV download named `CV_Amit_Saxena.pdf`; photo without metadata                                                | `site.test.ts`, `downloads.test.ts`, `prepare-photo.test.ts`                                                                                                                                                        | now                               |
| Interactive parts load only when scrolled into view                                                           | `showcase.spec.ts` and `game.spec.ts` (network requests), `islands.test.ts`                                                                                                                                         | now (slider, game); steps 4 and 6 |
| Interactive parts work with the keyboard                                                                      | `showcase.spec.ts` (slider: arrows, Home, End), `game.spec.ts` and `game-ui.test.ts` (board: arrows, Enter)                                                                                                         | now (slider, game); steps 4 and 6 |
| Game: the Java engine, in a Web Worker, page never freezes, live count                                        | `engine.test.ts` (the build in Node, made from the pinned commit), `game.spec.ts` (worker starts with the first move, live count, no long tasks, a new game cancels the search), JUnit tests in the game repository | now                               |
| Chart and slider numbers equal the source data                                                                | `tests/dist/projects.test.ts` (chart values and bar widths equal the content; the content was checked against the README at the pinned commit)                                                                      | now (Ray Tracer); step 4          |
| Deploy only when everything passes                                                                            | `needs:` on the deploy job; `workflows.test.ts` (it waits for every job, runs on `main` only, publishes the tested build, and is the only job that may write)                                                       | now                               |
| Changes reach `main` only through pull requests whose checks passed                                           | the ruleset for `main`; `workflows.test.ts` (its required checks equal the CI jobs)                                                                                                                                 | now, once applied on GitHub       |
| No known high or critical vulnerabilities in the dependencies                                                 | `npm audit` in the weekly checks                                                                                                                                                                                    | now                               |
| The committed game engine is reproducible                                                                     | `engine.test.ts` (built from the pinned commit); the weekly rebuild (byte for byte)                                                                                                                                 | now                               |
| Reproducible installs                                                                                         | `hygiene.test.ts` (exact pins), lockfile, `npm ci`                                                                                                                                                                  | now                               |
| CI never commits; no Dependabot version updates; only GitHub's own actions                                    | `hygiene.test.ts`, `workflows.test.ts`                                                                                                                                                                              | now                               |
| Each project names its repository and the commit its facts come from; "how it works" in at most two sentences | `tests/content/projects.test.ts`, `tests/dist/projects.test.ts`                                                                                                                                                     | now                               |
| Links to other websites and to the CV open in a new tab and say so; page links stay; one CV link per page     | `new-tab.test.ts`, `cv.spec.ts`, `urls.test.ts`, `layout-components.test.ts`                                                                                                                                        | now                               |
| Images have alt text and fixed dimensions                                                                     | `downloads.test.ts`, axe (`a11y.spec.ts`)                                                                                                                                                                           | now                               |
| Every source and test file is committed and checked                                                           | `hygiene.test.ts` (no ignore rule in `.gitignore` or `.prettierignore` hides a folder)                                                                                                                              | now                               |
| Documentation stays current                                                                                   | `hygiene.test.ts` (links resolve, decisions dated and in order)                                                                                                                                                     | now                               |

## Adding something

- **A page:** nothing to add. Browser, dist and Lighthouse tests find every page in `dist/`.
- **A component:** a container test in `tests/components` for its markup and accessibility
  attributes; a browser test if it is interactive.
- **A project:** a folder in `src/content/projects` with `index.md` and its images (see
  [EDITING.md](EDITING.md)). The content, built-site and browser tests pick it up.
- **A content type:** a schema in `src/lib/schemas.ts`, a collection in `src/content.config.ts`,
  and tests in `tests/content` for a valid file and for the error a typo produces.
- **Browser code:** unit tests next to the others in `tests/unit`; coverage must stay above the
  thresholds.

## Policies

- Retries: none locally, one in CI to ride out a slow machine. A test that needs the retry is
  fixed, not ignored.
- Budgets, thresholds and Lighthouse scores only go up. Lowering one needs an entry in
  [DECISIONS.md](DECISIONS.md) with the reason.
- No pixel-by-pixel screenshot comparisons: fonts render differently on macOS and on the Linux CI
  machines, so they would fail for no reason or need bot commits to update.

## Troubleshooting

- **Firefox does not start on the Mac** ("Could not find profile folder"): Playwright 1.65's
  Firefox build fails to launch on this macOS version (found on 2026-11-30). CI runs Firefox on
  Linux, where it works. Locally, run the other engines with
  `npx playwright test --project=chromium --project=webkit --project=mobile-chrome --project=mobile-safari`
  and retry Firefox after the next Playwright update.
- **The browser tests wait for the server and time out:** Astro 7 moves `astro preview` to the
  background when it detects a coding agent, so the test run never sees it start. The test
  configuration passes `--ignore-lock` to prevent this. If an old preview server still holds port
  4321, stop it with `npx astro preview stop`, or find it with `lsof -i :4321` and end it.
- **Astro's usage data:** the build and CI turn off Astro's anonymous telemetry. To turn it off for
  `npm run dev` on your machine as well, run `npx astro telemetry disable` once.
- **`engine.test.ts` says the build is not from the pinned commit:** the project page names a
  different commit than the one `engine/uttt.js` was built from, or the engine was built from a
  local copy (`--source`). Run `npm run engine`, which needs Git and a JDK, version 17 or newer.
- **Lighthouse cannot find Chrome:** it uses the installed Google Chrome; set `CHROME_PATH` if
  Chrome lives somewhere unusual.
- **Builds or tests stall, or fail with `ETIMEDOUT` while reading files:** the repository is in a
  folder that iCloud Drive syncs (Desktop or Documents with "Desktop & Documents Folders" on).
  iCloud then tries to sync every file in `node_modules`, `dist` and the reports, and file reads
  can time out. Keep the repository in a folder iCloud does not sync, for example `~/Developer`.
