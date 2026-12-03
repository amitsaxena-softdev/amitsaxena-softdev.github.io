# Decisions

What we decided for this site and why, newest first. New entries go at the top, with the date.
The facts about Amit that the site uses come from the CV or from Amit's answers recorded here.

## 2026-12-03 — About section, the LLM benchmark and NexusOps AI (steps 4 and 6)

**Decision:**

- **About:** a new first section on the home page, three short paragraphs from the CV, the
  projects and the brief: the work at Generali and the thesis, checking results (the BVH bug,
  the benchmark's reference), earlier jobs, and the long-term goal of becoming a senior AI
  engineer (Amit's choice: no path to Germany, no interests outside work).
- **Lessons:** the drafted "learned" lines of the Ray Tracer and Tic-Tac-Toe pages stay as
  written (Amit: proceed). The two new pages have drafted lines too, for Amit to confirm.
- **Project order:** Tic-Tac-Toe, the benchmark, NexusOps, the Ray Tracer: the centrepiece, then
  the AI projects, which match the roles Amit is looking for.
- **LLM benchmark:**
  - Amit chose to fix the repository's wording before the page links it. The fixes were prepared
    in a local clone for him to commit: the AST labels are deterministic but not 100 %
    accurate, most for-loop false positives are blind spots of the reference, the
    "Preprint. Under review." footer goes, plus the Llama name and the 4,725 count. A new
    script, `reporting/for_loop_false_positives.py`, sorts and lists the 103 cases (66
    `exec(code * n)`, 22 comprehensions or generators, 2 only `while`, 13 no loop). The seminar
    report stays as submitted, apart from the footer; the README notes the corrections.
  - The page pins the fixed commit. It does not link the PDF until Amit rebuilds it.
  - The chart shows F1, precision and recall per technique, for GPT-4 (all 4,725 solutions) and
    Llama 3.1 8B (a sample of 60), with a switch between the metrics. It leaves out the
    false-positive rate: GPT-4's for-loop rate would show the figure the brief rules out, and
    most of it is the reference's blind spots. The breakdown of the 103 cases is the second
    figure. The GPT-4 scores were recomputed from the repository's data and match the report;
    the Llama scores come from the report.
- **NexusOps AI:**
  - The page describes branch `enhance/ux-and-quality` at `5ba2a08`, the redesigned interface.
  - The companies that set the challenges are not named (Amit's choice); the sample data is made
    up (Amit's answer).
  - Wording (Amit's choice): "built solo at the Mona AI Hackathon on 20 June 2026, and
    redesigned its interface the night after", as the commit times show.
  - The lead figure is an architecture diagram until Amit records the screen recording.
  - The limits include that the shift rules are prompt instructions rather than checks in code,
    and the injection filter's gaps.
- **New figure types:** `scores` (a table per metric, switched by radio buttons and CSS
  `:has()`, no script) and `flow` (an ordered list drawn as boxes and arrows). A bar chart's
  unit is now optional, for plain counts.

**Why:** Amit asked for the About section, the lessons and the two remaining projects. The
benchmark page and repository must not contradict each other, and the brief rules out the
47 % figure.

**Rejected:** a script for the metric switch (CSS does it, and it then works without scripts
too); naming the challenge companies; "built in one day" without the night after; showing the
false-positive rate in the chart.

## 2026-12-01 — Deployment, GitHub flow and weekly checks (step 8)

**Decision:**

- **GitHub flow, no develop branch** (Amit's choice): `main` is the live site. Every change starts
  on a short-lived branch (`feat/`, `fix/`, `docs/`, `ci/`) and reaches `main` through a pull
  request.
- **Deployment:** the last job in `ci.yml`, `deploy`.
  - It runs only on `main`, and only after every other job has passed.
  - It publishes the `dist/` artifact those jobs tested, with GitHub's own Pages actions; it does
    not build again.
  - It is the only job with more than read access: it may deploy to Pages, nothing else.
  - On `main`, a newer push waits instead of cancelling the running workflow, so a deployment
    never stops halfway.
  - The `github-pages` environment accepts deployments from `main` only (set on GitHub).
- **Protecting main:** a ruleset, kept in `.github/rulesets/main.json`. It requires a pull request
  and the six CI checks, and blocks force pushes and deletion. It requires no approval, since Amit
  is the only contributor, and nobody may bypass it. Amit applies it on GitHub; a test keeps its
  list of checks equal to the CI jobs, because a required check that never reports would block
  every merge.
- **Weekly checks** (`weekly.yml`, Mondays 06:17 UTC, and on demand) for what can break without a
  commit:
  - links to other websites (`npm run check:links`); LinkedIn's status 999 and any 429 count as
    "unchecked", since those sites refuse automated requests
  - `npm audit`, which fails on high or critical findings. On this date it reported three
    moderate ones, in `minimatch` inside the lint plugin `eslint-plugin-jsx-a11y-x`; that code
    only runs during linting, and the suggested fix is a breaking downgrade, so they stay for now
  - a rebuild of the game engine with Temurin JDK 25, the version of the committed build, which
    must equal `engine/uttt.js` byte for byte
- **Actions:** GitHub's own (`actions/…`) only, at released major versions; a test enforces it.

**Why:** one person works on the site, with no release schedule and no staging site, so a
`develop` branch would only add a second merge to every change. Branches with full checks and pull
requests give the same safety. Publishing the tested artifact means the site online is exactly the
build that passed every check.

**Rejected:**

- A `develop` branch (git flow): it suits teams with scheduled releases and a staging site.
- Publishing through a `gh-pages` branch: the workflow would commit to the repository, and only
  Amit commits.
- Building again in the deploy job: the published files could differ from the tested ones.
- Third-party actions, and Dependabot pull requests to update action versions (bot commits).

## 2026-12-01 — Link previews, icons, sitemap, 404 (step 7, without the legal pages)

**Decision:**

- **Link previews:** Open Graph and X tags on every page. The home page and each project have
  their own preview image, 1200 × 630 PNG: a mono label, the title, the summary and the page's
  address under an accent rule, with the site icon. The images are drawn at build time with
  Satori and sharp, in the site's IBM Plex fonts and the light theme's colour tokens. The 404
  page uses the home page's image.
- **Icon:** the accent colour as a square with a white "#" grid, drawn from the tokens: an SVG
  favicon, a 32 px PNG and a 180 px home-screen icon.
- **For search engines:** `sitemap.xml` with every page meant to be found, and a `robots.txt`
  that allows everything and names the sitemap.
- **404 page:** with a link home.
- **New dependency:** `satori`, for the preview images, at build time only.
- **The Impressum and the privacy notice** stay on the branch `feat/legal-and-previews` for now
  (Amit's choice); this branch carries everything else from step 7.

**Why:** the brief asked for link previews designed for LinkedIn, a favicon, a sitemap and
robots.txt. Not legal advice: a site run from Germany that is not purely private may need an
Impressum.

## 2026-12-01 — Links open other websites in a new tab; one CV link

**Decision:**

- **New tabs:** every link to another website (GitHub, LinkedIn, repositories, credits) and to
  the CV opens in a new tab. Links between the site's pages, in-page anchors and the email link
  stay in the same tab.
  - Each such link uses `ExternalLink.astro`, with `rel="noopener noreferrer"` (the new tab
    cannot control this one or see which page linked to it).
  - A hidden note, "opens in a new tab", is read out to screen readers, and a small ↗ arrow shows
    sighted visitors (WCAG technique G201, warning before a new window opens).
- **The CV:** linked once, as a small outlined button in the header of every page, so it is in
  view without scrolling and also there for visitors who arrive on a project page. The hero and
  the contact list no longer link it.
- **Markdown:** Astro 7's default Markdown processor (Sätteri) runs no rehype plugins, so links
  written in Markdown get no new-tab handling by themselves. The project texts contain no such
  links; a test of the built site fails if one appears without it.

**Why:** Amit asked for both: outside links and the CV in a new tab, and one CV link instead of
two. Career guides agree that recruiters look for the CV in the top navigation first and that the
hero should keep one clear next step.

## 2026-12-01 — Ultimate Tic-Tac-Toe in the browser (step 5)

**Decision:**

- **The engine:** built by `engine/`, a small Gradle project with TeaVM 0.17. It compiles the
  game's `uttt.engine` and `uttt.ai` packages at the commit the project page names, plus one
  bridge class written for the site (`site.WebEngine`), into one ES module. `npm run engine`
  (`scripts/build-engine.mjs`) checks that commit out and runs it with the game repository's own
  Gradle wrapper. It writes the module to `engine/uttt.js` and records the source and a SHA-256
  hash in `engine/uttt.json`. Both files are committed, so the site and CI need no Java. A test
  fails unless the committed build comes from the pinned commit.
- **The patch in the game repository**, committed by Amit:
  - `SearchListener` and `MctsAgent.chooseMove(Game, SearchListener)`
  - `Difficulty.createAgent(RandomGenerator)` with `maxIterations()` and `timeLimit()`
  - six JUnit tests
  - the README's test count, now 70

  The desktop app plays as before.

- **The page:** the game is the first figure on the project page, and the project comes first in
  the home page list. The board is HTML. Its script loads when the board is near the screen, and
  the engine (a Web Worker) only with the first move. The level budgets on the page are read from
  the engine when the site is built. Medium is preselected and the visitor plays X; switching
  sides starts a new game.
- **Keyboard and screen readers:** one cell is in the tab order, and arrow keys move across the
  whole 9 × 9 grid. Cells and boards have names, and the status line is a polite live region.
  All texts are in the project's front matter, and the schema checks their placeholders.
- **Motion:** a new mark fades in over 120 ms, the one exception DESIGN.md planned; it is off
  under reduced motion.

**Why:** the brief asked for the Java engine, not a rewrite, in a Web Worker with a live
simulation count. Building from a pinned commit keeps the page and the repository in step.
**To confirm with Amit:** the lessons sentence is drafted from the repository: "Keeping the rules
apart from the interface paid off twice: the engine could be tested on its own, and it now runs in
a browser with only its random number generator swapped."

## 2026-12-01 — Project pages and the Ray Tracer (step 3)

**Decision:**

- **Project pages** live at `/projects/<folder>/`, one folder per project in
  `src/content/projects/` with `index.md` and its images. Every page has the same order:
  - header: period, title, summary, stack and repository link
  - the lead figure
  - "How it works", in at most two sentences (the schema checks this)
  - "What I built", the Markdown body
  - "Results", with further figures
  - "Limits and lessons"
  - the commit the page's facts come from

  Figures are numbered and captioned. There are three kinds so far: image, before/after
  comparison and bar chart.

- **Home page:** a "Projects" section comes first. It lists each project's title, period, stack
  and summary, then links the GitHub profile for the other repositories.
- **Ray Tracer:** every fact and number comes from the repository's README at commit `5527ad9`
  (Background, Performance, Ideas for further work). The figures:
  1. the showcase render
  2. a slider between the course version of the BVH and the fixed one
  3. the render times: 14.7 s with a plain list, 0.56 s with the BVH

  No AI-assistance note: only Ultimate Tic-Tac-Toe has one.

- **Images:** AVIF, about half the size of WebP for these renders. The showcase is 11–35 KB,
  depending on the screen.
- **Slider:** a native range input over two stacked images. Its code (211 bytes) loads only when
  the figure is within 200 px of the screen. Without scripts, the two images stand next to each
  other.
- **Chart:** an HTML table with SVG bars. Every value is printed, so there is no tooltip.
- **Budget:** the first visit now counts what loads before scrolling. Images marked
  `loading="lazy"` count towards a new whole-page budget of 300 KB instead. The first visit stays
  at 150 KB.

**Why:** the same structure on every project page lets readers compare projects quickly. The
slider and chart show evidence from the repository instead of claims. The project page's two lazy
slider images (33 KB) are not part of the first view, but they now count towards a cap on the
whole page.
**To confirm with Amit:** the lessons sentence on the Ray Tracer page is drafted from the README:
"Passing the course's tests did not prove that the BVH worked. Comparing it with brute force on
random rays did, and found the bug." Change it if you would put it differently.

## 2026-12-01 — Home page content (step 2)

**Decision:** The home page shows:

- **Hero:** the hero text, then one sentence from the CV profile on where Amit is now, then the
  availability line, links to the CV, GitHub and LinkedIn, and the portrait.
- **Experience:** all four jobs, worded as in the public CV.
- **Education:** the B.Sc. with the thesis (as in the 2026-11-30 entry) and the relevant courses
  from the CV. The seminar is given its full name.
- **Skills,** in four groups:
  - "At work" (Generali)
  - "In studies, projects and earlier jobs" (React, Node.js and MongoDB were used at Refactum)
  - "Used lightly"
  - "Languages"
- **Contact:** email, LinkedIn, GitHub and the CV.

The Generali entry leaves out the two numbers in the CV bullets ("four" pipelines, "five at a
time"). The email address is shown only when a visitor presses a button. `site.yaml` stores it in
two parts, so the repository contains no plain address either. The CV stays in `src/content/cv/`;
a small route serves it unchanged at `/CV_Amit_Saxena.pdf`. `npm run photo` prepares the
portrait: centred square, at most 800 px, all metadata removed. The site shows it at 160 px as
WebP: 3 KB, or 8 KB on high-density screens.
**Why:** The content comes from the public CV and Amit's answers. Generali gets no numbers at all.
Readers get the essentials (who, where now, what next) before scrolling. The email protection
also covers the public repository.
**To confirm with Amit:** the downloadable CV still contains "four document ingestion pipelines" and
"five at a time", which the site leaves out.

## 2026-12-01 — Node 26 LTS

**Decision:** Node 26 LTS locally and in CI (`.nvmrc`), in place of Node 24. `engines` in
`package.json` asks for 26.3 or newer, the oldest Node 26 release that every development tool
supports (the Astro ESLint plugin sets this limit); `@types/node` follows Node 26.
**Why:** Node 26 became the LTS line on 2026-10-28 and is supported until April 2029. Node 24 now
gets only critical and security fixes, until April 2028. The machine already runs Node 26, so the
machine and CI use the same version.
**Rejected:** installing Node 24 on the machine to match CI: an older line, and the Firefox launch
error on the Mac (see [TESTING.md](TESTING.md#troubleshooting)) is the same with Node 24 and 26.

## 2026-11-30 — Testing and CI/CD are part of the foundation

**Decision:** Eight layers of automated checks from step 1, run by CI on every push: static checks,
unit, component, content and repository tests, checks of the built site, browser tests in three
engines and on two phones, and Lighthouse on every page. The deploy job (step 8) runs only after
all of them pass. Details: [TESTING.md](TESTING.md).
**Why:** Amit asked for comprehensive tests of everything and solid CI/CD; the site is itself a
work sample.
**Rejected:** pixel-by-pixel screenshot comparisons (fonts render differently on macOS and Linux
CI, and refreshing reference images from CI would need bot commits); Dependabot version updates
or any other bot that commits (Amit must be the only contributor; security alerts can stay on);
uploading Lighthouse reports to public storage.

## 2026-11-30 — Build tooling

**Decision:** The build fails on any warning (`scripts/build-strict.mjs`). Every dependency is
pinned to an exact version. TypeScript 6.0 (the Astro type checker and typescript-eslint do not
support TypeScript 7 yet). `eslint-plugin-jsx-a11y-x`, the maintained fork that supports ESLint 10.
Astro telemetry is off in the build and in CI. Shiki code highlighting is off because it needs
inline styles that the CSP blocks; code is shown as plain mono text.
**Why:** reproducible, quiet builds and a strict Content Security Policy.

## 2026-11-30 — Node 24 LTS

**Replaced:** on 2026-12-01 by Node 26 LTS (see above).
**Decision:** Node 24 LTS locally and in CI (`.nvmrc`). Astro 7.4 needs Node 22.23.4 or newer;
the machine had 22.16.0, so Node 24 LTS needs installing (official macOS installer from nodejs.org).
**Rejected:** an older Astro version that runs on Node 22.16 (a new site should start on the current
major version).

## 2026-11-30 — Hero text

**Decision:** "I build AI applications and the engineering underneath them: data pipelines, LLM
integrations, search algorithms and evaluation." Followed (step 2) by: "Looking for a full-time role
in AI/ML or software engineering from April 2027, part-time before that. Germany or remote."
**Why:** Amit asked for a broader scope tilted towards AI and approved the recommended option.
Edit it in `src/content/site.yaml`.

## 2026-11-30 — Ultimate Tic-Tac-Toe runs the Java engine through TeaVM

**Decision:** Compile `uttt.engine` and `uttt.ai` from the Ultimate-Tik-Tac-Toe repository with
TeaVM and run them in a Web Worker; only the board UI is new (HTML). A small patch in that
repository, committed by Amit, adds `SearchListener` (live simulation count, reported every 1,000
iterations and at the end), `Difficulty.createAgent(RandomGenerator)` and getters for each level's
budget. The site pins the engine to a commit and states it.
**Evidence (spike, MacBook Air M1):** TeaVM 0.17 compiles the engine unchanged except for one
call: it has no `SplittableRandom`. Output 26 KB (10 KB gzipped). Hard ran about 110,000 simulations
in 1.5 s in V8 against about 247,000 on the JVM (which confirms the README's "about 250,000").
Medium's 5,000 took about 70 ms.
**Differences from the desktop app, to state on the page:** `java.util.Random` instead of
`SplittableRandom`; Hard is time-limited, so the browser runs fewer simulations (Easy and Medium are
identical); a new game ends the worker instead of interrupting a thread; the board is HTML because
Swing cannot run in a browser.
**Rejected:** a TypeScript port (it would no longer be the engine Amit wrote); CheerpJ (large
runtime, slow start); TeaVM's WebAssembly target (not needed at this speed).

## 2026-11-30 — Content lives in `src/content`, separate from design

**Decision:** All personal content in `src/content/` as YAML (structured entries) and Markdown
(longer text), validated by Zod schemas in `src/lib/schemas.ts`. One file per job, education entry
and project, so adding one needs no code. Components only read content. `docs/EDITING.md`
(step 2) explains editing for Amit.
**Why:** Amit wants to update the site without touching layout or styling.

## 2026-11-30 — Visual direction "Technical report"

**Decision:** IBM Plex Sans and IBM Plex Mono; warm off-white and near-black; one cobalt accent
(`#2346c9` light, `#8fa8ff` dark); hairline rules, numbered sections, captioned figures; colour
changes on hover and focus as the only motion. Fonts from the `@fontsource` packages, served by
this site through Astro's font API (preloads Sans 400 and 600, size-matched fallbacks).
Details: [DESIGN.md](DESIGN.md).
**Why:** chosen by Amit from three directions; it suits a benchmark, a ray tracer and a game engine.
**Rejected:** "Editorial" (Newsreader and Instrument Sans) and "Instrument panel" (Geist, dark-first,
the most template-like); Google Fonts (GDPR).

## 2026-11-30 — Hosting on GitHub Pages, free

**Decision:** GitHub Pages at https://amitsaxena-softdev.github.io, served from the domain root (no
base path), deployed by GitHub Actions.
**Why:** free, the repository already exists, and the address doubles as a pointer to Amit's GitHub.
**Rejected:** Cloudflare Pages, Netlify and Vercel (extra accounts, generic addresses), free
developer subdomains such as is-a.dev (less professional). A custom domain (about €5–20 a year) can
be added later with one DNS record and one setting.

## 2026-11-30 — Language, legal pages and privacy

**Decision:** The site is in English. The Impressum and the privacy notice (Datenschutzerklärung)
are in German and English (step 7). Impressum option (a): a page with Amit's name, postal address
and email, hidden from search engines. That page is the only exception to the no-street-address
rule; the address is confirmed with Amit before it is added. No analytics, cookies or third-party
requests; the theme choice is kept in `localStorage`. The email address is assembled by a script
on click and never appears as plain text in HTML. This is not legal advice.
**CV download:** Amit's public English CV (city only, no phone number), served as
`CV_Amit_Saxena.pdf`. The portrait photo is used in the hero, with its metadata removed.

## 2026-11-30 — What the site says about Amit

- **Generali:** CV-level description with no numbers at all (not even counts of pipelines or
  documents). Title "Working Student, Data Analytics & AI".
- **Sections:** intro, projects, experience (all four jobs), education (B.Sc. and thesis only; no
  Studienkolleg or school), skills, contact. Other repositories: a link to the GitHub profile only.
  The footer links the site's source code.
- **Thesis:** a fair scheduling algorithm for a GPU cluster shared by several institutions at the
  university, with Prof. Dr. Holger Hermanns; a preparatory seminar comes first.
- **Availability:** full-time from April 2027, part-time before that; Germany or remote.
- **Skills:** used at work: RAG, OpenAI API, Pydantic, FastAPI, AWS Lambda, Amazon EventBridge
  Scheduler (and Python). Used lightly: LangChain, Docker, Linux. University and personal projects:
  Java and the rest. The Microsoft certificate in progress is not shown.
- **AI-assistance note:** only on Ultimate Tic-Tac-Toe ("started in 2023 as a Programmierung 2
  course project at Saarland University, rebuilt in 2026 with AI assistance").

## 2026-11-30 — Projects

- **Ultimate Tic-Tac-Toe:** ready. See the TeaVM entry above.
- **Ray Tracer:** ready. The slider compares the course version of the BVH with the fixed one
  (renders with and without the BVH are identical pixel for pixel, so that pair would show
  nothing). Numbers: classic scene at 640 × 480, 4 rays per pixel, MacBook Air M1, 8 threads,
  median of three runs: 14.7 s without the BVH, 0.56 s with it; showcase scene at 1600 × 900, 16
  rays per pixel: 5.4 s. The README's "Background" section is the reference for what came from the
  course.
- **LLM benchmark:** ready once Amit fixes the repository wording and the PDF footer
  ("Preprint. Under review."). Never use the 47 % figure. Show the breakdown of the 103 `for_loop`
  false positives (66 loops inside `exec(code * n)`, 22 comprehensions or generators, 15 other) with
  its script. State that Llama ran on a stratified sample of 60 solutions. Seminar: "Seminar on
  Generative AI for Creativity", Saarland University, summer semester 2026 (MPI-SWS Machine
  Teaching group). Link the PDF only after the fix.
- **NexusOps AI:** describe the version on branch `enhance/ux-and-quality`. The sample data and the
  "clients" are fake. Still to confirm with Amit in step 6: whether to name the companies, and the
  "built in one day" wording (the interface commits are from the night after). No live LLM calls;
  the screen recording comes later.

## 2026-11-29 — Rules from the brief

Only facts from the CV or Amit's answers; no invented metrics, titles, clients, awards or results.
Generali is confidential. No phone number or street address. No AI attribution anywhere; Amit makes
every commit. Problems found in the project repositories are reported to Amit rather than worked
around.
