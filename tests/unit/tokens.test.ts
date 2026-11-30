import { describe, expect, test } from 'vitest';
import { contrastRatio } from '../support/contrast';
import { fromRoot, read, relative, walk } from '../support/files';
import { siteTokens, themeColour, tokenColour } from '../support/tokens';

/** Each text colour with the backgrounds it is used on. WCAG 2.2 AA asks for 4.5:1. */
const TEXT_ON_BACKGROUND = [
  ['--color-text', '--color-bg'],
  ['--color-muted', '--color-bg'],
  ['--color-accent', '--color-bg'],
  ['--color-text', '--color-surface'],
  ['--color-muted', '--color-surface'],
  ['--color-accent', '--color-surface'],
  ['--color-text', '--color-accent-soft'],
  ['--color-accent', '--color-accent-soft'],
  ['--color-on-accent', '--color-accent'],
] as const;

describe.each(['light', 'dark'] as const)('%s theme', (theme) => {
  test.each(TEXT_ON_BACKGROUND)('%s on %s has a contrast of at least 4.5:1', (text, background) => {
    const ratio = contrastRatio(tokenColour(text)[theme], tokenColour(background)[theme]);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});

test('every colour token has a light and a dark value', () => {
  const colours = [...siteTokens()].filter(([name]) => name.startsWith('--color-'));
  expect(colours.length).toBeGreaterThan(0);
  for (const [name, value] of colours) {
    expect(() => themeColour(value), name).not.toThrow();
  }
});

test('the type scale grows by a ratio of about 1.25 per step', () => {
  const tokens = siteTokens();
  const largest = (step: string): number =>
    Number(/,\s*([\d.]+)rem\s*\)$/.exec(tokens.get(step) ?? '')?.[1]);
  const sizes = [
    '--step--1',
    '--step-0',
    '--step-1',
    '--step-2',
    '--step-3',
    '--step-4',
    '--step-5',
  ].map(largest);
  for (let index = 1; index < sizes.length; index++) {
    expect((sizes[index] ?? 0) / (sizes[index - 1] ?? 1)).toBeCloseTo(1.25, 1);
  }
});

test('every custom property used in src/ is defined', () => {
  // Astro's font loader defines the font variables named in astro.config.mjs.
  const defined = new Set(
    [...read(fromRoot('astro.config.mjs')).matchAll(/cssVariable:\s*'(--[\w-]+)'/g)].map(
      (match) => match[1],
    ),
  );
  const used = new Map<string, string>();
  for (const file of walk(fromRoot('src')).filter((name) => /\.(css|astro)$/.test(name))) {
    const source = read(file);
    for (const match of source.matchAll(/(--[\w-]+)\s*:/g)) {
      defined.add(match[1]);
    }
    for (const match of source.matchAll(/var\(\s*(--[\w-]+)/g)) {
      if (match[1]) {
        used.set(match[1], relative(file));
      }
    }
  }
  const undefinedTokens = [...used]
    .filter(([name]) => !defined.has(name))
    .map(([name, file]) => `${name} (used in ${file})`);
  expect(undefinedTokens).toEqual([]);
});
