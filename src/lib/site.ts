import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { byStartDescending } from './dates';
import type { EntryData, Skills } from './schemas';

/** site.yaml after the build has checked it; `photo.src` is the loaded image. */
export type SiteData = CollectionEntry<'site'>['data'];

/** A project page's entry; in `data`, images are loaded images. */
export type ProjectEntry = CollectionEntry<'projects'>;
export type ProjectFigureData = ProjectEntry['data']['figures'][number];

/** Reads src/content/site.yaml, which the build has already validated. */
export async function getSite(): Promise<SiteData> {
  const entry = await getEntry('site', 'site');
  if (!entry) {
    throw new Error('src/content/site.yaml is missing');
  }
  return entry.data;
}

/** Every project, sorted by its `order` field. */
export async function getProjects(): Promise<ProjectEntry[]> {
  const projects = await getCollection('projects');
  return projects.sort((a, b) => a.data.order - b.data.order);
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
