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
