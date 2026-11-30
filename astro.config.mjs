// @ts-check
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig, fontProviders } from 'astro/config';

/**
 * The theme bootstrap runs inline in <head> before the first paint, so the page never flashes
 * the wrong theme. Its hash goes into the Content Security Policy; tests/dist/csp.test.ts checks
 * that every inline script on every page is covered by a hash.
 */
const themeBootstrap = readFileSync(
  new URL('./src/scripts/theme-bootstrap.js', import.meta.url),
  'utf8',
);
const themeBootstrapHash = `sha256-${createHash('sha256').update(themeBootstrap).digest('base64')}`;

/** Fonts are bundled from the @fontsource npm packages and served from this site only. */
const plexSans = (/** @type {string} */ variant) =>
  `./node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-${variant}.woff2`;
const plexMono = (/** @type {string} */ variant) =>
  `./node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-${variant}.woff2`;

export default defineConfig({
  site: 'https://amitsaxena-softdev.github.io',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  // Shiki colours code with inline styles, which the CSP blocks; code blocks stay plain mono text.
  markdown: { syntaxHighlight: false },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'IBM Plex Sans',
      cssVariable: '--font-plex-sans',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          { src: [plexSans('400-normal')], weight: 400, style: 'normal' },
          { src: [plexSans('400-italic')], weight: 400, style: 'italic' },
          { src: [plexSans('600-normal')], weight: 600, style: 'normal' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'IBM Plex Mono',
      cssVariable: '--font-plex-mono',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [
          { src: [plexMono('400-normal')], weight: 400, style: 'normal' },
          { src: [plexMono('500-normal')], weight: 500, style: 'normal' },
        ],
      },
    },
  ],
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self'",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
      ],
      scriptDirective: { hashes: [/** @type {`sha256-${string}`} */ (themeBootstrapHash)] },
    },
  },
});
