/**
 * The CV download. The PDF lives with the other content (cv.file in src/content/site.yaml) and
 * is served at the site root under its own file name, which is also the name of the download.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import { getSite } from '../lib/site';
import { fileName } from '../lib/urls';

export const getStaticPaths = (async () => {
  const site = await getSite();
  return [
    {
      params: { file: fileName(site.cv.file).replace(/\.pdf$/i, '') },
      props: { source: path.join(process.cwd(), 'src/content', site.cv.file) },
    },
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ source: string }> = async ({ props }) =>
  new Response(await readFile(props.source), {
    headers: { 'Content-Type': 'application/pdf' },
  });
