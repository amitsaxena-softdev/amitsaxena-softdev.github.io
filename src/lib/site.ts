import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { byStartDescending } from './dates';
import type { EntryData, Skills } from './schemas';

/** site.yaml after the build has checked it; `photo.src` is the loaded image. */
export type SiteData = CollectionEntry<'site'>['data'];

/** Reads src/content/site.yaml, which the build has already validated. */
export async function getSite(): Promise<SiteData> {
  const entry = await getEntry('site', 'site');
  if (!entry) {
    throw new Error('src/content/site.yaml is missing');
  }
  return entry.data;
}

/** All jobs or all degrees, latest first. */
export async function getEntries(collection: 'experience' | 'education'): Promise<EntryData[]> {
  const entries = await getCollection(collection);
  return entries.map((entry) => entry.data).sort(byStartDescending);
}

/** Reads src/content/skills.yaml. */
export async function getSkills(): Promise<Skills> {
  const entry = await getEntry('skills', 'skills');
  if (!entry) {
    throw new Error('src/content/skills.yaml is missing');
  }
  return entry.data;
}
