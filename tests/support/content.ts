import path from 'node:path';
import type { z } from 'astro/zod';
import { parse } from 'yaml';
import {
  entrySchema,
  projectSchema,
  siteSchema,
  type EntryData,
  type ProjectData,
  type Site,
} from '../../src/lib/schemas';
import { fromRoot, read, relative, walk } from './files';

export const contentDir = fromRoot('src/content');

export const readYaml = (file: string): unknown => parse(read(file));

/** src/content/site.yaml, validated with the same schema the build uses. */
export const loadSite = (): Site => siteSchema.parse(readYaml(fromRoot('src/content/site.yaml')));

/** A Markdown file's front matter (parsed YAML) and the text below it. */
export function readMarkdown(file: string): { frontMatter: unknown; body: string } {
  const source = read(file);
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  return { frontMatter: parse(match?.[1] ?? ''), body: match ? (match[2] ?? '') : source };
}

/** The project pages' sources: src/content/projects/<id>/index.md, sorted by folder name. */
export const projectFiles = (): string[] =>
  walk(fromRoot('src/content/projects'))
    .filter((file) => path.basename(file) === 'index.md')
    .sort();

/** Every project with its folder and its front matter, validated with the build's schema. */
export const loadProjects = (): Array<{ id: string; dir: string; data: ProjectData }> =>
  projectFiles().map((file) => ({
    id: path.basename(path.dirname(file)),
    dir: path.dirname(file),
    data: projectSchema.parse(readMarkdown(file).frontMatter),
  }));

/** The YAML files in a content folder such as "experience", sorted by name. */
export const yamlFiles = (folder: string): string[] =>
  walk(fromRoot('src/content', folder))
    .filter((file) => /\.ya?ml$/.test(file))
    .sort();

/** The jobs or degrees, each validated with the schema the build uses. */
export const loadEntries = (
  folder: 'experience' | 'education',
): Array<{ file: string; data: EntryData }> =>
  yamlFiles(folder).map((file) => ({
    file: relative(file),
    data: entrySchema.parse(readYaml(file)),
  }));

/** The messages a schema reports for a value, each starting with the path of the problem. */
export function problems(schema: z.ZodType, value: unknown): string[] {
  const result = schema.safeParse(value);
  return result.success
    ? []
    : result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
}

export interface ContentText {
  /** Content file, relative to the repository root. */
  file: string;
  /** Where in the file, e.g. `hero.headline` or `body`. */
  at: string;
  text: string;
}

/** Every string value inside parsed YAML, with its dotted path. */
export function stringLeaves(value: unknown, at = ''): Array<{ at: string; text: string }> {
  if (typeof value === 'string') {
    return [{ at, text: value }];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => stringLeaves(item, `${at}[${index}]`));
  }
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) =>
      stringLeaves(item, at ? `${at}.${key}` : key),
    );
  }
  return [];
}

/** Every text in src/content that visitors can read: YAML values, Markdown front matter and body. */
export function contentTexts(): ContentText[] {
  const texts: ContentText[] = [];
  for (const file of walk(contentDir)) {
    const name = relative(file);
    if (/\.ya?ml$/.test(file)) {
      for (const leaf of stringLeaves(readYaml(file))) {
        texts.push({ file: name, ...leaf });
      }
    } else if (file.endsWith('.md')) {
      const source = read(file);
      const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
      const frontMatter = match?.[1] ?? '';
      const body = match ? (match[2] ?? '') : source;
      for (const leaf of stringLeaves(parse(frontMatter))) {
        texts.push({ file: name, ...leaf });
      }
      texts.push({ file: name, at: 'body', text: body });
    }
  }
  return texts;
}
