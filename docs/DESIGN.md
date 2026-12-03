# Design system

Direction **"Technical report"**: the site reads like a well-typeset engineering paper. It is calm,
precise and puts the evidence first. Everything below lives as tokens in
[`src/styles/tokens.css`](../src/styles/tokens.css); components use only these tokens.

## Typefaces

| Role              | Typeface      | Weights              | Used for                                          |
| ----------------- | ------------- | -------------------- | ------------------------------------------------- |
| Text and headings | IBM Plex Sans | 400, 400 italic, 600 | Body text, headings, buttons                      |
| Labels and data   | IBM Plex Mono | 400, 500             | Section labels, numbers, captions, metadata, code |

Both are licensed under the SIL Open Font License 1.1. The files come from the `@fontsource` npm
packages (Latin subset, which covers German characters) and are served by this site only; no
request goes to Google or any other font service. Astro's font API writes the `@font-face` rules,
preloads Sans 400 and 600, and adds size-matched fallbacks (Arial, Courier New), so text does not
jump when the fonts arrive.

## Colour

One accent colour (cobalt) and neutrals. Each token is a `light-dark()` pair: the light value, then
the dark one. Contrast is measured against the page background (`--color-bg`).

| Token                 | Light     | Dark      | Used for                      | Contrast (light / dark)   |
| --------------------- | --------- | --------- | ----------------------------- | ------------------------- |
| `--color-bg`          | `#f6f5f1` | `#111318` | Page background               | –                         |
| `--color-surface`     | `#fdfcfa` | `#171a20` | Figures and panels            | –                         |
| `--color-text`        | `#15171c` | `#e8e6e1` | Text                          | 16.44 / 14.90             |
| `--color-muted`       | `#555b66` | `#a2a8b3` | Labels, captions, metadata    | 6.26 / 7.78               |
| `--color-accent`      | `#2346c9` | `#8fa8ff` | Links, focus ring, highlights | 6.90 / 8.15               |
| `--color-accent-soft` | `#e4e9fa` | `#1b2340` | Selection, highlighted areas  | text on it: 14.80 / 12.37 |
| `--color-on-accent`   | `#fff`    | `#0d1020` | Text on accent backgrounds    | on accent: 7.52 / 8.28    |
| `--color-rule`        | `#dad7cf` | `#2a2f38` | Hairlines (decorative)        | –                         |

WCAG 2.2 AA needs 4.5:1 for text; every pair above clears it in both themes, and
`tests/unit/tokens.test.ts` fails the build if a change drops one below.

**Theme switching:** without a saved choice, `color-scheme: light dark` follows the system setting.
The toggle sets `data-theme` on `<html>` and saves the choice in `localStorage` (not a cookie). A
small inline script applies a saved theme before the first paint.

## Type scale

Fluid sizes with ratio 1.25, growing from a 320 px to a 1280 px wide viewport.

| Token       | Size (px) | Used for                       |
| ----------- | --------- | ------------------------------ |
| `--step--1` | 13 → 14   | Labels, captions, footer       |
| `--step-0`  | 17 → 18   | Body text                      |
| `--step-1`  | 20 → 23   | `h3`, lead-ins                 |
| `--step-2`  | 24 → 28.8 | Hero lead, `h2` on small pages |
| `--step-3`  | 28.8 → 36 | `h2`                           |
| `--step-4`  | 34 → 45   | Large figures                  |
| `--step-5`  | 40 → 56   | `h1`                           |

Body line height 1.55, headings 1.12, at most 68 characters per line (`--measure`). Headings use
weight 600 and slightly tightened tracking; labels are mono, weight 500, upper case with extra
tracking. Numbers in data use tabular figures.

## Space, layout, lines

- **Space:** a 4 px base, `--space-1` (4 px) to `--space-10` (128 px). Use the scale; no ad-hoc values.
- **Layout:** content at most 72 rem wide, with a fluid gutter (`--gutter`). A 12-column grid from
  960 px, one column below.
- **Lines and corners:** 1 px hairlines between sections, 2 px focus ring with 3 px offset, corners
  of 2 to 4 px.

## Motion

Colour and underline changes on hover and focus only, 120 to 150 ms. Nothing moves on scroll and
nothing loops. With `prefers-reduced-motion: reduce` there are no transitions or animations at all.
The one exception is the game: a placed mark fades in over 120 ms, also off under reduced motion.
Its highlights change colour like hover states.

## Components so far

- **Skip link:** the first focusable element on every page; appears on focus and moves focus to `main`.
- **Header:** the name (link to the home page), the CV as a small outlined accent button, and
  the theme toggle, above a hairline. The CV is linked nowhere else.
- **Icon:** the accent colour as a square with a white "#" grid, the tic-tac-toe board and the
  site's grid in one sign. It is drawn from the colour tokens (`src/lib/icons.ts`) as the SVG
  favicon, a 32 px PNG and a square 180 px home-screen icon.
- **Link preview image:** 1200 × 630, light theme. A mono label and the icon at the top, the title
  in Plex Sans 600 at 84 px, the summary below it, and the page's address in mono under an accent
  rule (`src/lib/og.ts`).
- **404 page:** the "404" label, the heading, a sentence, and a link home.
- **Links to other websites and files:** open in a new tab and end with a small ↗ arrow (an
  inline block, so the underline stops before it); screen readers hear "opens in a new tab"
  instead of the arrow. Links between pages look like any other link.
- **Theme toggle:** a 44 px square button with an icon and a hidden text name; `aria-pressed`
  says whether the dark theme is on. Hidden until scripts run, because it would do nothing without them.
- **Footer:** year, name and the link to the site's source code, in mono.
- **Label:** `.label`, the mono line above headings.
- **Hero:** place label, name, hero text in `--step-2`, then the intro, the availability line and
  the links. The CV link is an outlined button. The portrait is square with a hairline border:
  112 px wide on phones and above the text; 160 px from 960 px, to the right of it.
- **Section:** a hairline above, a numbered label (01, 02, …, hidden from screen readers) and the
  `h2`. From 960 px the heading takes the left 3 of 12 columns and the content the other 9.
- **Entry list:** jobs and degrees. The title and the dates share a line from 640 px; dates are mono
  with tabular figures. The organisation and place are muted, and the points are a list with
  muted markers.
- **Skill groups:** a definition list; group names as labels, skills in a wrapping row.
- **Email button:** an outlined accent button. Pressing it replaces it with the mailto link and
  moves the focus there. Without scripts it is hidden and a note takes its place.
- **Contact list:** a mono label column and the value, stacked on phones.
- **Project list** (home page): the title as a link, a mono line with period and stack, and the
  summary; below the list, the link to the other repositories.
- **Project header:** the link back to all projects (mono), the period label, the `h1`, the
  summary in `--step-2`, the stack as small mono labels in hairline boxes, and the repository link.
- **Figure:** the image, comparison or chart, then the caption: a "Figure n" label, the text in
  muted `--step--1`, and an optional credit link. Images are AVIF in several widths; only the
  first figure's image loads at once, all others load lazily.
- **Before/after comparison:** two images stacked; the upper one is cut at the divider
  (`clip-path`), marked by a 2 px line in the accent colour, which shows on dark and light areas alike. Labels sit at the top corners
  above both images, and a native range input sits below. Without scripts, the images stand next
  to each other, or one above the other when narrow.
- **Bar chart:** a table with the name, a 16 px bar from a common baseline (rounded only at the
  data end, accent colour) and the value in mono with tabular figures. Every value is printed, so
  there is no tooltip. Long names wrap, so the chart fits a phone.
- **Chart of scores:** the metric switch as hairline-boxed options in mono (the checked one with
  an accent border, native radio buttons in the accent colour), then a table per metric: the
  category, then a column per series with a 12 px accent bar on an absolute 0 to 1 scale and the
  score in mono with three decimals. Columns sit closer together below 640 px.
- **Flow diagram:** boxes on the surface colour with a hairline border and `--radius-2`, the
  step's name as a label, its text, and an optional note in muted `--step--1` behind a 2 px accent
  line; a muted mono arrow (↓) between the boxes.
- **About:** `.prose` paragraphs in the section body, at most four.
- **Prose:** `.prose` for Markdown and lists in running text: space between blocks, muted list
  markers.
- **Game board:** above it, two option groups (side and strength, each strength with its budget
  from the engine) and an outlined "New game" button. The board is nine boards of nine square
  cells with hairline gaps, at most 30 rem wide. Marks are mono, X in the text colour, O in the
  accent. The boards the visitor may play in get an accent border and tinted free cells, and the
  last move an inset accent ring. A decided board shows its result in large type over its faded
  cells. Below the board: the status line, and the simulation count in mono with tabular figures.

## What stays consistent (and what enforces it)

| Rule                                                                                 | Enforced by                  |
| ------------------------------------------------------------------------------------ | ---------------------------- |
| No hex or named colours outside `tokens.css`                                         | Stylelint                    |
| `font-family` only via `var(--font-*)`; `font-size` only via `var(--step-*)` or `em` | Stylelint                    |
| Every text colour pair at least 4.5:1, both themes                                   | `tests/unit/tokens.test.ts`  |
| Every `var(--…)` used is defined                                                     | `tests/unit/tokens.test.ts`  |
| Type scale ratio about 1.25                                                          | `tests/unit/tokens.test.ts`  |
| Motion at most 150 ms; none under reduced motion                                     | `tests/e2e/layout.spec.ts`   |
| No sideways scrolling from 320 to 1440 px                                            | `tests/e2e/layout.spec.ts`   |
| Visible focus ring on every focusable element                                        | `tests/e2e/keyboard.spec.ts` |

## Changing the design

Change a value in `tokens.css`, then run `npm test` (contrast and token checks) and
`npm run lint:css`. A new colour needs a light and a dark value and a row in the table above. A
change to the direction itself goes into [DECISIONS.md](DECISIONS.md).
