/**
 * The sitemap for search engines: every page meant to be found. The legal pages ask not to be
 * indexed, and the 404 page is not a page of its own, so neither is listed; a test of the built
 * site checks that the list matches the pages.
 */
import type { APIRoute } from 'astro';
import { getProjects } from '../lib/site';
import { projectUrl } from '../lib/urls';

export const GET: APIRoute = async ({ site }) => {
  const paths = ['/', ...(await getProjects()).map(({ id }) => projectUrl(id))];
  const urls = paths
    .map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`)
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
