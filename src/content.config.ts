import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  entrySchema,
  impressumSchema,
  privacySchema,
  projectSchemaWith,
  siteSchemaWith,
  skillsSchema,
} from './lib/schemas';

/** Site-wide texts and links: one file, src/content/site.yaml. `image()` also loads the photo. */
const site = defineCollection({
  loader: glob({ pattern: 'site.yaml', base: './src/content' }),
  schema: ({ image }) => siteSchemaWith(image()),
});

/** Projects: one folder each in src/content/projects, named like the page's URL. */
const projects = defineCollection({
  loader: glob({
    pattern: '*/index.md',
    base: './src/content/projects',
    generateId: ({ entry }) => entry.split('/')[0] ?? entry,
  }),
  schema: ({ image }) => projectSchemaWith(image()),
});

/** Jobs: one file each in src/content/experience. */
const experience = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/experience' }),
  schema: entrySchema,
});

/** Degrees: one file each in src/content/education. */
const education = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/education' }),
  schema: entrySchema,
});

/** Skills in groups: one file, src/content/skills.yaml. */
const skills = defineCollection({
  loader: glob({ pattern: 'skills.yaml', base: './src/content' }),
  schema: skillsSchema,
});

/** The legal notice: one file, src/content/legal/impressum.yaml. */
const impressum = defineCollection({
  loader: glob({ pattern: 'impressum.yaml', base: './src/content/legal' }),
  schema: impressumSchema,
});

/** The privacy notice: one Markdown file per language in src/content/legal/privacy. */
const privacy = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/legal/privacy' }),
  schema: privacySchema,
});

export const collections = { site, projects, experience, education, skills, impressum, privacy };
