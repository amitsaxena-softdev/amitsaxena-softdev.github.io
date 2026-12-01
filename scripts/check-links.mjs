/**
 * Checks the built site's links to other websites: each must answer with a success, after any
 * redirects. Links within the site are checked on every push (tests/dist/links.test.ts); links to
 * other websites can break without a commit, so .github/workflows/weekly.yml runs this every week.
 *
 * Usage: npm run build && npm run check:links
 *
 * Some sites refuse automated requests although the page exists: LinkedIn answers with the status
 * 999, and any site can answer 429 (too many requests). Such links are listed as "unchecked", not
 * counted as broken.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

/** How long one request may take, in milliseconds. */
const TIMEOUT = 20_000;

/**
 * The links to other websites in one page.
 * @param {string} html the page
 * @param {string} origin the site's own origin; links to it are not checked here
 * @returns {string[]} absolute URLs, in page order
 */
export function externalLinks(html, origin) {
  // Parsed as a browser without scripts would, so that links inside <noscript> count too.
  const $ = cheerio.load(html, { scriptingEnabled: false });
  return $('a[href]')
    .toArray()
    .map((link) => $(link).attr('href') ?? '')
    .filter((href) => /^https?:\/\//.test(href) && new URL(href).origin !== origin);
}

/**
 * Whether a failed answer only means that the site refuses automated checks.
 * @param {string} url the link
 * @param {number | string} status the HTTP status, or the network error
 */
export function refusesChecks(url, status) {
  return status === 429 || (status === 999 && new URL(url).hostname.endsWith('linkedin.com'));
}

/**
 * Asks one link for an answer: HEAD first, then GET for sites that do not answer HEAD properly.
 * @param {string} url the link
 * @returns {Promise<{ result: 'ok' | 'unchecked' | 'broken', status: number | string }>}
 *   `status` is the last HTTP status, or the network error if there was no answer
 */
export async function checkLink(url) {
  /** @type {number | string} */
  let status = 'no answer';
  for (const method of ['HEAD', 'GET']) {
    try {
      const response = await fetch(url, {
        method,
        redirect: 'follow',
        signal: AbortSignal.timeout(TIMEOUT),
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; link check)' },
      });
      if (response.ok) {
        return { result: 'ok', status: response.status };
      }
      status = response.status;
    } catch (error) {
      status = error?.cause?.code ?? error?.name ?? String(error);
    }
  }
  return { result: refusesChecks(url, status) ? 'unchecked' : 'broken', status };
}

/** Every HTML file below `dir`. */
function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return htmlFiles(file);
    }
    return entry.name.endsWith('.html') ? [file] : [];
  });
}

async function main() {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url));
  const home = path.join(dist, 'index.html');
  if (!existsSync(home)) {
    console.error('There is no built site in dist/. Run `npm run build` first.');
    process.exit(1);
  }
  const canonical = cheerio.load(readFileSync(home, 'utf8'))('link[rel="canonical"]').attr('href');
  if (!canonical) {
    throw new Error('dist/index.html has no canonical link, so the site address is unknown.');
  }
  const origin = new URL(canonical).origin;

  /** @type {Map<string, Set<string>>} each link to another website, with the pages that have it */
  const links = new Map();
  for (const file of htmlFiles(dist)) {
    const page = `/${path.relative(dist, file).split(path.sep).join('/')}`.replace(
      /index\.html$/,
      '',
    );
    for (const url of externalLinks(readFileSync(file, 'utf8'), origin)) {
      links.set(url, (links.get(url) ?? new Set()).add(page));
    }
  }

  const results = await Promise.all(
    [...links.keys()].map(async (url) => ({ url, ...(await checkLink(url)) })),
  );
  for (const { url, result, status } of results) {
    console.log(`${result.padEnd(9)} ${String(status).padEnd(12)} ${url}`);
  }
  const broken = results.filter(({ result }) => result === 'broken');
  for (const { url, status } of broken) {
    console.error(`Broken (${status}): ${url}, linked from ${[...links.get(url)].join(', ')}`);
  }
  console.log(`${results.length} links to other websites checked, ${broken.length} broken.`);
  process.exitCode = broken.length > 0 ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
