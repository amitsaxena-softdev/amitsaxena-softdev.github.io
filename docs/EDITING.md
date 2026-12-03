# Editing the site

Everything the site says about you lives in `src/content/`. You never need to touch layout or
styling code to change a text, a job, a skill, the CV or the photo.

## Where things are

| What                                                                                   | File                                |
| -------------------------------------------------------------------------------------- | ----------------------------------- |
| Name, hero text, availability, contact, links, section headings, CV and photo settings | `src/content/site.yaml`             |
| Jobs, one file each                                                                    | `src/content/experience/*.yaml`     |
| Degrees, one file each                                                                 | `src/content/education/*.yaml`      |
| Skills                                                                                 | `src/content/skills.yaml`           |
| The CV that visitors download                                                          | `src/content/cv/CV_Amit_Saxena.pdf` |
| The photo                                                                              | `src/content/photo/portrait.jpg`    |
| Projects, one folder each, with `index.md` and the images                              | `src/content/projects/*/`           |

## See your change

```bash
npm run dev
```

Open http://localhost:4321. The page updates when you save a file. If a file has a mistake, the
page shows an error that names the file and the field, for example
`start: write months as YYYY-MM, for example 2025-10`.

Before you commit, run the quick checks (a few seconds):

```bash
npm run check && npm test
```

## Change a text

Open `src/content/site.yaml` and edit the text after the colon. Long texts start with `>-` and
continue on the following lines, indented:

```yaml
hero:
  availability: >-
    Looking for a full-time role in AI/ML or software engineering from April 2027,
    part-time before that. Germany or remote.
```

## The About section

The About section comes first on the home page. Its paragraphs are under `about` in
`site.yaml`, one to four of them, each 40 to 500 characters long:

```yaml
about:
  - >-
    At Generali, I build the Python pipelines that prepare documents for an internal RAG
    platform, and I check the quality of what they produce.
  - >-
    Long term, I want to become a senior AI engineer.
```

The same rules as everywhere apply: facts only, no buzzwords, no exclamation marks.

## Add, change or remove a job

Each job is one file in `src/content/experience/`. To add one, copy an existing file, give it a
new name (lower case, with hyphens, ending in `.yaml`) and change the values:

```yaml
title: Working Student, Data Analytics & AI
organisation: Example GmbH
location: Saarbrücken, Germany
start: 2026-04
endText: present
points:
  - What you did, in one line
  - Another thing you did
```

- Months are written `YYYY-MM`: `2026-04` is April 2026.
- A job that has ended gets `end: 2026-09` instead of `endText`. Use one of the two, not both.
- Put a point in quotes if it contains a colon followed by a space:
  `- "Caching: reruns reuse results"`.
- The order on the page comes from `start`: the latest job is shown first.

To remove a job, delete its file.

Generali is confidential: keep its points at CV level and without numbers. A test fails if a digit
appears in the Generali entry.

## Degrees

Files in `src/content/education/` work exactly like jobs: `title` is the degree, `organisation`
the university, and `endText` can say something like `expected spring 2027`.

## Skills

`src/content/skills.yaml` lists groups in the order they appear. Add a skill as a new line under
`items`, or add a group:

```yaml
groups:
  - name: At work
    items:
      - Python
      - RAG
```

Skills you have only used a little belong in the `Used lightly` group.

## Projects

Each project is a folder in `src/content/projects/`. The folder's name is the page's address:
`ray-tracer` becomes `/projects/ray-tracer/`. The folder holds `index.md` and the project's
images (PNG or JPEG; the site converts them).

`index.md` starts with the facts between two `---` lines, followed by what you built, in Markdown.
Copy `ray-tracer/index.md` as a starting point. The fields:

```markdown
---
title: Ray Tracer
summary: One sentence for the project list and the page header.
description: 50 to 160 characters for search results.
order: 2 # position in the project list on the home page
period: 2023, reworked 2026
stack:
  - Java
repo: https://github.com/amitsaxena-softdev/Ray-Tracer
commit: 5527ad93ec670736a0bed48c4aa3b6b8e6d4482a # the commit the page describes
how: At most two sentences on how it works.
limits:
  - One honest limit per line
learned: One or two sentences on what you learned.
figures:
  - type: image
    src: ./showcase.png
    alt: What the image shows, for people who cannot see it
    caption: What the reader should notice, with the conditions
---

What you built, as paragraphs and lists. **Bold** and _italics_ work.
```

- Get the commit hash with `git rev-parse HEAD` in the project's repository. Take every number
  on the page from the repository at that commit.
- The first figure is shown under the header; the others go into a "Results" section.
- Besides `image`, a figure can be a before/after comparison, a small bar chart, a chart of
  scores or a flow diagram:

```yaml
- type: compare
  before: { src: ./before.png, alt: …, label: Course version }
  after: { src: ./after.png, alt: …, label: Fixed }
  control: Divider between the course version and the fixed version
  caption: …
- type: bars
  heading: { label: Bunny triangles stored in, value: Render time }
  unit: s
  rows:
    - { label: A plain list, value: 14.7 }
    - { label: A BVH, value: 0.56 }
  caption: …
- type: scores # scores from 0 to 1, one metric at a time
  heading: Technique
  control: Score # names the switch between the metrics
  categories: [for loop, while loop]
  series: # up to three; each lists, per metric, one score per category
    - label: GPT-4 labels, 4,725 solutions
      scores:
        F1: [0.988, 0.932]
        Precision: [0.978, 0.998]
  caption: …
- type: flow # the steps a request passes through, top to bottom
  steps:
    - { label: Streamlit page, text: What happens in this step. }
    - { label: Injection check, text: …, note: A branch, such as what a failed check does. }
  caption: …
```

A bar chart's `unit` is printed after each value (`14.7 s`); leave it out for plain counts. In a
chart of scores, every series needs the same metrics in the same order, with one score per
category; the first series' metrics become the buttons of the switch, at most four.

The two images of a comparison must have the same size. Images must carry no camera or location
data; screenshots and renders usually have none, and a test tells you if one does.

### The game

The game on the Ultimate Tic-Tac-Toe page is a figure of type `game`. Every text it shows or reads
out to screen readers is under `labels` in that project's `index.md`. Texts with braces, such as
`Board {board}`, keep their placeholders; the check names any that go missing.

The playable engine is built from the game's repository at the commit in that file. After you
change the game's engine or computer player and push the change:

1. Put the new commit in `commit:` (`git rev-parse HEAD` in the game's repository).
2. Run `npm run engine` (needs Git and a JDK, version 17 or newer). It rebuilds `engine/uttt.js`.
3. Run `npm test`, then commit `engine/uttt.js` and `engine/uttt.json` with the page.

## Link previews

LinkedIn and other sites show a preview image when someone shares a link. The site draws one for
the home page and for each project from texts you already have: `hero.eyebrow`, `name` and
`hero.headline` in `site.yaml`, and each project's `title` and `summary`. After a change, run
`npm run build` and open `dist/og/home.png` to see the result. LinkedIn keeps old previews for a
while; its Post Inspector (linkedin.com/post-inspector) fetches a fresh one.

The 404 page's texts are under `notFound` in `site.yaml`.

## Replace the CV

1. Export the public version: English, city only, no phone number, no street address.
2. Save it as `src/content/cv/CV_Amit_Saxena.pdf`, replacing the old file.

The site serves it at `/CV_Amit_Saxena.pdf` and links it once, in the header of every page, where
it opens in a new tab. The button's text is `cv.label` in `site.yaml`. To use another file name,
change `cv.file`; the name stays in the form `CV_First_Last.pdf`, and it is also the name visitors
see when they download it.

Links to other websites open in a new tab everywhere on the site. Links written inside Markdown
texts (project descriptions) do not do that by themselves, and a test fails if one appears, so
put links in the project's front matter (`repo`, figure credits) where the page handles them.

## Replace the photo

Use a square-ish photo at least 400 × 400 pixels, then run:

```bash
npm run photo -- ~/Downloads/new-photo.jpg
```

This crops it to a centred square, scales it to at most 800 × 800 pixels and removes everything a
photo carries besides the picture: camera data, GPS location, editing history. It saves the result
where `photo.src` in `site.yaml` points. If the new photo shows something different, update
`photo.alt`, the description for people who cannot see it.

A test fails if the photo in `src/content/photo/` still contains metadata, so always add photos
with `npm run photo`.

## Email address

`contact.email` in `site.yaml` holds the address in two parts, the text before the `@` (`user`)
and the text after it (`domain`). The site puts them together only when a visitor presses
"Show email address", so address harvesters find no address in the pages or in the repository.

## When you are done

`main` is the live site, and changes reach it through a pull request:

1. Work on a new branch, for example `git switch -c fix/cv-dates` (`feat/…` for something new).
2. Run the quick checks above, commit, and push the branch: `git push -u origin HEAD`.
3. Open a pull request on GitHub. CI runs every check, and a failing check names the file and the
   rule.
4. Merge when all checks pass. CI checks `main` once more and then publishes the site, about five
   minutes after the merge. If a check fails there, nothing is published and the previous
   version stays online.
