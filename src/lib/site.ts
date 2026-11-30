import { getEntry } from 'astro:content';
import type { Site } from './schemas';

/** Reads src/content/site.yaml, which the build has already validated. */
export async function getSite(): Promise<Site> {
  const entry = await getEntry('site', 'site');
  if (!entry) {
    throw new Error('src/content/site.yaml is missing');
  }
  return entry.data;
}
