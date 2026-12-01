import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { fromRoot, read, walk } from './files';

/** The production site: the build output that GitHub Pages serves. */
export const SITE_ORIGIN = 'https://amitsaxena-softdev.github.io';

export const distDir = fromRoot('dist');

export function requireDist(): void {
  if (!existsSync(path.join(distDir, 'index.html'))) {
    throw new Error('dist/ is missing or empty: run `npm run build` first');
  }
}

/** URL path of a built file: dist/index.html → /, dist/a/index.html → /a/, dist/404.html → /404.html */
export function urlPathOf(file: string): string {
  const rel = path.relative(distDir, file).split(path.sep).join('/');
  if (rel === 'index.html') {
    return '/';
  }
  if (rel.endsWith('/index.html')) {
    return `/${rel.slice(0, -'index.html'.length)}`;
  }
  return `/${rel}`;
}

/** The built file a URL path points to, or undefined when nothing would be served. */
export function fileForUrlPath(urlPath: string): string | undefined {
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0] ?? '/');
  const candidates = clean.endsWith('/')
    ? [path.join(distDir, clean, 'index.html')]
    : [path.join(distDir, clean), path.join(distDir, clean, 'index.html')];
  return candidates.find((candidate) => existsSync(candidate));
}

export interface Page {
  file: string;
  url: string;
  html: string;
  $: cheerio.CheerioAPI;
}

export function loadPages(): Page[] {
  requireDist();
  return walk(distDir)
    .filter((file) => file.endsWith('.html'))
    .sort()
    .map((file) => {
      const html = read(file);
      // Parsed as a browser without scripts would, so that the contents of <noscript> are
      // elements too (otherwise its links would escape the link and new-tab checks).
      return {
        file,
        url: urlPathOf(file),
        html,
        $: cheerio.load(html, { scriptingEnabled: false }),
      };
    });
}

/** Pages a visitor reaches by URL (everything except the 404 page). */
export const contentPages = (): Page[] => loadPages().filter((page) => page.url !== '/404.html');

/** Text files in dist/ that browsers download (HTML, CSS, JS and the like). */
export function textAssets(): string[] {
  requireDist();
  return walk(distDir).filter((file) =>
    /\.(html|css|js|mjs|json|xml|txt|svg|webmanifest)$/.test(file),
  );
}

export const bytesOf = (file: string): Buffer => readFileSync(file);
