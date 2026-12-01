/**
 * Colour tokens from src/styles/tokens.css, for what the build draws without CSS: the favicon and
 * the link preview images. tokens.css stays the only place where colours are set.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

export interface ColourPair {
  light: string;
  dark: string;
}

/** `--color-accent: light-dark(#2346c9, #8fa8ff)` → { accent: { light, dark } } */
export function parseColourTokens(css: string): Record<string, ColourPair> {
  const tokens: Record<string, ColourPair> = {};
  for (const match of css.matchAll(
    /--color-([\w-]+):\s*light-dark\(\s*(#[\da-f]{3,8})\s*,\s*(#[\da-f]{3,8})\s*\)/gi,
  )) {
    const [, name, light, dark] = match;
    if (name && light && dark) {
      tokens[name] = { light, dark };
    }
  }
  return tokens;
}

/** The light theme's value of each colour token, read from src/styles/tokens.css. */
export function lightColours(cssFile = path.join(process.cwd(), 'src', 'styles', 'tokens.css')) {
  const tokens = parseColourTokens(readFileSync(cssFile, 'utf8'));
  const colour = (name: string): string => {
    const value = tokens[name]?.light;
    if (!value) {
      throw new Error(`tokens.css defines no colour token --color-${name}`);
    }
    return value;
  };
  return {
    bg: colour('bg'),
    text: colour('text'),
    muted: colour('muted'),
    rule: colour('rule'),
    accent: colour('accent'),
    onAccent: colour('on-accent'),
  };
}
