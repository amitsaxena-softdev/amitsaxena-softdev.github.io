// cspell:ignore rockstar
/**
 * The writing rules from the brief, checked on every text in src/content:
 * plain language without buzzwords or exclamation marks, and no claims the brief rules out.
 */
import { describe, expect, test } from 'vitest';
import { contentTexts, type ContentText } from '../support/content';

const texts = contentTexts();

const BUZZWORDS = [
  'passionate',
  'cutting-edge',
  'cutting edge',
  'synergy',
  'synergies',
  'rockstar',
  'ninja',
  'guru',
  'world-class',
  'best-in-class',
  'game-changer',
  'game-changing',
  'revolutionary',
  'disruptive',
  'innovative',
  'leverage',
  'seamless',
  'seamlessly',
  'unleash',
  'supercharge',
  'visionary',
  'thought leader',
];

/** Statements the brief rules out, with the reason shown when one appears. */
const RULED_OUT: Array<[RegExp, string]> = [
  [
    /\b4[67](?:[.,]\d+)?\s?%/,
    'the benchmark’s 47 % figure must not be used (see docs/DECISIONS.md)',
  ],
  [/hallucination rate/i, 'the benchmark’s “hallucination rate” framing must not be used'],
  [/\bAI Engineer\b/, 'the Generali title is “Working Student”, never “AI Engineer”'],
];

const where = (text: ContentText) => `${text.file} (${text.at})`;

test('there is content to check', () => {
  expect(texts.length).toBeGreaterThan(0);
});

describe('writing rules', () => {
  test('no exclamation marks', () => {
    const offending = texts.filter(({ text }) => /!(?!\[)/.test(text)).map(where);
    expect(offending).toEqual([]);
  });

  test('no buzzwords', () => {
    const offending = texts.flatMap((text) =>
      BUZZWORDS.filter((word) => new RegExp(`\\b${word}\\b`, 'i').test(text.text)).map(
        (word) => `${where(text)}: "${word}"`,
      ),
    );
    expect(offending).toEqual([]);
  });

  test('no statements the brief rules out', () => {
    const offending = texts.flatMap((text) =>
      RULED_OUT.filter(([pattern]) => pattern.test(text.text)).map(
        ([, reason]) => `${where(text)}: ${reason}`,
      ),
    );
    expect(offending).toEqual([]);
  });
});
