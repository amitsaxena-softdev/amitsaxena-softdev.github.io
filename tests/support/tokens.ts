import { fromRoot, read } from './files';

/** Custom properties declared in a stylesheet, in order of appearance (later ones win). */
export function readTokens(css: string): Map<string, string> {
  const tokens = new Map<string, string>();
  for (const match of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    if (match[1] && match[2]) {
      tokens.set(match[1], match[2].trim());
    }
  }
  return tokens;
}

/** Splits `light-dark(#light, #dark)` into its two colours. */
export function themeColour(value: string): { light: string; dark: string } {
  const match = /^light-dark\(\s*(#[0-9a-f]{3,6})\s*,\s*(#[0-9a-f]{3,6})\s*\)$/i.exec(value);
  if (!match?.[1] || !match[2]) {
    throw new Error(`Expected light-dark(#light, #dark), got "${value}"`);
  }
  return { light: match[1], dark: match[2] };
}

/** The design tokens of the site (src/styles/tokens.css). */
export const siteTokens = (): Map<string, string> =>
  readTokens(read(fromRoot('src/styles/tokens.css')));

/** A colour token's light and dark values. */
export function tokenColour(name: string): { light: string; dark: string } {
  const value = siteTokens().get(name);
  if (!value) {
    throw new Error(`${name} is not defined in src/styles/tokens.css`);
  }
  return themeColour(value);
}
