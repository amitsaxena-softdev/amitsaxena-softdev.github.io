# How the interactive parts work

Plain-language explanations of each interactive piece on the site, to explain in an interview. A
new section is added with each piece.

## Loading only what is on screen (every interactive piece)

A page first downloads only what the visitor sees before scrolling. Each interactive piece is
split in two: a few lines that run with the page and watch the piece's position with the
browser's `IntersectionObserver`, and the piece's real code in its own file. When the piece comes
within 200 pixels of the screen, the watcher loads that file with a dynamic `import()` and starts
it. Vite, the bundler behind Astro, puts each dynamically imported module into a separate file
automatically. Code: `src/scripts/islands.ts`. A browser test checks that the file is not
requested before scrolling and is requested once after.

## Ray Tracer: the before/after slider

Two renders of the same scene lie exactly on top of each other: the course version of the BVH
below, the fixed one above. A CSS `clip-path` cuts away the left part of the top image, so the
bottom image shows through up to the divider. The divider is a normal range input (`<input
type="range">`), so the mouse, touch and the keyboard (arrow keys, Home, End) work without extra
code, and screen readers announce it with its name and value. Moving it changes one CSS custom
property, `--split`, which both the cut and the divider line use. Setting it through
`element.style.setProperty` is allowed by the Content Security Policy, which blocks inline
`style` attributes in the HTML. The slider's own code is 211 bytes. Without JavaScript, the two
images stand next to each other with their labels. Code: `src/components/CompareImages.astro` and
`src/scripts/compare.ts`.

## Ray Tracer: the render-time chart (no script)

The chart is built when the site is built, so it needs no JavaScript. It is an HTML table (the
accessible form of the data, read row by row by screen readers) in which each value cell also
holds a small SVG bar. The bar's width is the value's share of the largest value, written as an
SVG attribute such as `width="3.81%"`. An inline `style` would be blocked by the Content Security
Policy. Every value is printed next to its bar, so the chart needs no tooltip. Code:
`src/components/BarChart.astro` and `src/lib/chart.ts`. A test of the built site checks that the
names, values and bar widths are exactly those in the content file.

## LLM benchmark: the score chart and its switch (no script)

Each metric (F1, precision, recall) is its own HTML table, built with the site: a row per
technique, a column per judge, and in each cell a small SVG bar and the printed score. Above the
tables is a group of radio buttons, one per metric. The switching is pure CSS: a rule with
`:has()` shows the table in the same position as the checked button, for example
`.scores:has(.scores__option:nth-of-type(2) input:checked) .scores__table:nth-of-type(2)`.
Native radio buttons bring the keyboard for free: Tab reaches the group, and the arrow keys move
between the metrics. Each table's caption names its metric. The caption is hidden from sight,
because the buttons already say it, but screen readers still read it as the table's name. In a
browser without `:has()`, an `@supports` rule leaves the buttons hidden and shows all three
tables, one below the other. Bars use an absolute scale: a score of 0.5 fills half the track.
Code: `src/components/ScoresChart.astro`. The built-site tests compare every printed score and
bar width with the content file, and a browser test switches the metrics with the mouse and the
arrow keys.

## NexusOps AI: the flow diagram (no script)

The architecture diagram is an ordered list, so screen readers read the steps in order, and it
needs no drawing tool or image. Each step is a box made with CSS: a hairline border, the step's
name as a label and a short text. The arrows between the boxes are CSS generated content
(`content: '\2193' / ''`), which the empty alternative text after the slash hides from screen
readers. A step's note, such as "a match blocks the email", hangs off it with an accent line.
Code: `src/components/FlowDiagram.astro`.

## Ultimate Tic-Tac-Toe: the Java engine in the browser

The rules (`uttt.engine`) and the computer player (`uttt.ai`) are the game repository's own Java
code. TeaVM, a compiler from Java bytecode to JavaScript, turns them into one JavaScript module
of about 31 KB (12 KB compressed). The only Java written for the site is a small bridge,
`engine/src/main/java/site/WebEngine.java`. It holds one game and offers five functions: start a
game, play a move, let the computer think, describe the position as JSON, and list the levels.

The search runs in a Web Worker, a separate thread of the browser, so the page keeps responding
while the computer plays thousands of random games. The board sends the worker messages ("play
cell 40", "think at Medium") and draws whatever position comes back. The engine checks every move,
so the rules exist only once. The computer's search reports its count every 1,000 simulated games
through a callback, a `SearchListener` in the game repository. The worker forwards each count to
the page, which shows it live.

The worker starts with the visitor's first move, so someone who only reads the page never
downloads the engine. A new game ends the worker instead of asking it to stop, so a search for the
old position can never place a mark on the new board. The desktop app interrupts its search thread
for the same reason.

The board is 81 HTML buttons in nine groups. Only one of them is in the tab order at a time: the
arrow keys move between cells across board borders, and Enter or Space plays. Each cell has a name
such as "Cell 5, X", each board "Board 3, won by O", and the status line ("The computer played
board 5, cell 3, after 5,000 simulations") is announced by screen readers. The level budgets come
from the engine at build time (`Difficulty.maxIterations()` and `timeLimit()`), so the page cannot
drift from the code.

How the browser version differs from the desktop app: `java.util.Random` instead of
`SplittableRandom`, which TeaVM lacks; Hard has the same 1.5 s but runs fewer simulations in a
browser (about 95,000 to 110,000 in V8 on a MacBook Air M1, against about 250,000 on the JVM);
the board is HTML instead of Swing. Code: `src/components/GameBoard.astro`,
`src/scripts/game/` and `engine/`; rebuild the engine with `npm run engine`.
