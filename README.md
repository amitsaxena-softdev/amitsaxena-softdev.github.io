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

## More

- [docs/DECISIONS.md](docs/DECISIONS.md): what was decided and why
- [docs/DESIGN.md](docs/DESIGN.md): the design system
- [docs/EDITING.md](docs/EDITING.md): how to change the content
- [docs/SHOWCASES.md](docs/SHOWCASES.md): how the interactive parts work
