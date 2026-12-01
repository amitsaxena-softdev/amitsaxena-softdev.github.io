import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { entrySchema, siteSchemaWith, skillsSchema } from './lib/schemas';

/** Site-wide texts and links: one file, src/content/site.yaml. `image()` also loads the photo. */
const site = defineCollection({
  loader: glob({ pattern: 'site.yaml', base: './src/content' }),
  schema: ({ image }) => siteSchemaWith(image()),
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

export const collections = { site, experience, education, skills };
