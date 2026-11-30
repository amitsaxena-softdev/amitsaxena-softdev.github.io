import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { siteSchema } from './lib/schemas';

/** Site-wide texts and links: one file, src/content/site.yaml. */
const site = defineCollection({
  loader: glob({ pattern: 'site.yaml', base: './src/content' }),
  schema: siteSchema,
});

export const collections = { site };
