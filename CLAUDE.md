# Portfolio site: amitsaxena-softdev.github.io

Personal portfolio of Amit Saxena: final-year B.Sc. Computer Science student at Saarland University
and Working Student in Data Analytics & AI at Generali Deutschland. Readers are recruiters, hiring
managers and colleagues. Target roles: AI/ML and software engineering, Germany or remote, full-time
from April 2027. Live at https://amitsaxena-softdev.github.io (GitHub Pages, repo root, no base path).

## Commands

Node 26 LTS (`.nvmrc`; at least 26.3, which the Astro ESLint plugin needs).

| Command                   | What it does                                                          |
| ------------------------- | --------------------------------------------------------------------- |
| `npm install`             | Install dependencies (all pinned to exact versions)                   |
| `npm run dev`             | Dev server at http://localhost:4321                                   |
| `npm run build`           | Production build into `dist/`; fails on any warning                   |
| `npm run preview`         | Serve `dist/` at http://localhost:4321                                |
| `npm run lint`            | Prettier, ESLint, Stylelint (design tokens), cspell                   |
| `npm run check`           | Type check, including content schemas                                 |
| `npm test`                | Unit, component, content and repository tests (Vitest)                |
| `npm run test:dist`       | Checks of the built site; run after `build`                           |
| `npm run test:e2e`        | Browser tests in 3 engines + 2 phones (`npx playwright install` once) |
| `npm run test:lighthouse` | Lighthouse on every page, mobile and desktop, each score at least 95  |
| `npm run verify`          | Everything CI runs, in order                                          |
| `npm run photo -- <file>` | New portrait: square, at most 800 px, all metadata removed            |

## Structure

- `src/content/`: all personal content (YAML and Markdown), plus the CV (`cv/`), the photo (`photo/`) and one folder per project page (`projects/<name>/index.md` with its images). The only place to edit texts, dates, links and numbers. Guide for Amit: [docs/EDITING.md](docs/EDITING.md).
- `src/lib/schemas.ts`: Zod schemas for the content, used by `src/content.config.ts` and the tests.
- `src/components/`, `src/layouts/`, `src/pages/`: presentation only; content arrives through collections and props.
- `src/styles/tokens.css`: design tokens; `src/styles/global.css`: base styles; `src/scripts/`: browser scripts.
- `tests/`: `unit`, `components`, `content`, `repo` (Vitest), `dist` (built site), `e2e` (Playwright).
- `docs/`: decisions, design system, testing strategy (links below), the editing guide, and [SHOWCASES.md](docs/SHOWCASES.md): how each interactive piece works, for interviews (add a section with each new piece).

## Rules (non-negotiable)

- **Git:** never run `git commit`, `push`, `tag`, `merge`, `rebase`, `reset` or `stash`, and never stage files. Amit makes every commit and must be the only contributor. After each step, list the changed files and suggest a branch name and a Conventional Commits message. CI and tooling never commit (no bots, no Dependabot version updates).
- **No AI attribution anywhere:** no `Co-Authored-By` trailers, no "generated with" notes in code, comments, README or page metadata, and no generator meta tag.
- **Honesty:** only facts from Amit's CV or Amit's answers (recorded in [docs/DECISIONS.md](docs/DECISIONS.md)). Never invent metrics, titles, clients, awards or results; ask for a number, and write without one if there is none. Plain, specific language: no buzzwords, no exclamation marks. Skills used lightly are labelled as such.
- **Generali is confidential:** describe the work only at CV level, with no numbers, internal system names, architecture, screenshots or data. The title is "Working Student", never "AI Engineer".
- **Benchmark:** never use the "47 % hallucination rate"; most of those cases are loops inside `exec` strings or comprehensions.
- **Privacy:** no phone number; no street address except on the Impressum page (Amit's choice); the email address never appears as plain text in HTML or in the repository (`site.yaml` keeps it in two parts; a script joins them on click); no cookies, tracking or third-party requests (fonts are self-hosted).
- **Projects:** describe what each repository actually does, with honest limits. Ask Amit before featuring a repository. Treat the project repositories as read-only unless Amit asks for a change.
- **Content stays separate from design:** no personal text, dates, links or numbers in components, layouts, pages, styles or scripts (`tests/repo/separation.test.ts` enforces this).
- **Keep this file and `docs/` current:** update them in the same step as any change they describe, and tell Amit what changed.

## Design system

Direction "Technical report": IBM Plex Sans and IBM Plex Mono only, self-hosted. Colours only from
the tokens in `src/styles/tokens.css` (`light-dark()` pairs, one cobalt accent); type sizes only from
the `--step-*` scale; spacing from `--space-*`. Hairline rules, numbered sections, captioned figures.
Motion: colour changes on hover and focus, at most 150 ms, nothing on scroll, none at all under
`prefers-reduced-motion`. Stylelint and `tests/unit/tokens.test.ts` enforce the tokens and contrast.
Details: [docs/DESIGN.md](docs/DESIGN.md).

## Hosting and deployment

Repository `amitsaxena-softdev/amitsaxena-softdev.github.io`, served by GitHub Pages at the domain
root. `.github/workflows/ci.yml` runs every check on every push. The deploy job (publish `dist/` to
Pages only after all checks pass) is added in build step 8.

## Notes for coding sessions

- Astro 7 sends `astro preview` to the background when a coding agent runs it, and the run hangs.
  Always pass `--ignore-lock` (the Playwright config does); stop a stray server with
  `npx astro preview stop` or end the process holding port 4321.
- Playwright's Firefox build does not launch on this Mac; CI covers Firefox. Locally, run the other
  projects (see [docs/TESTING.md](docs/TESTING.md#troubleshooting)).
- A repository inside an iCloud-synced folder (Desktop, Documents) can stall builds and tests.

## Quality bar

Lighthouse at least 95 in all four categories, mobile and desktop, on every page. WCAG 2.2 AA
(axe finds nothing, in both themes). First visit (what loads before scrolling) at most 150 KB and
at most 5 KB of JavaScript; the whole page, lazy images included, at most 300 KB; interactive
pieces load only when scrolled into view. The build has no warnings, and the site makes
no third-party requests. Strategy and full test matrix: [docs/TESTING.md](docs/TESTING.md).
