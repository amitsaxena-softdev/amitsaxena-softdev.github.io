import { parse } from 'yaml';
import { siteSchema, type Site } from '../../src/lib/schemas';
import { fromRoot, read, relative, walk } from './files';

export const contentDir = fromRoot('src/content');

export const readYaml = (file: string): unknown => parse(read(file));

/** src/content/site.yaml, validated with the same schema the build uses. */
export const loadSite = (): Site => siteSchema.parse(readYaml(fromRoot('src/content/site.yaml')));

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
