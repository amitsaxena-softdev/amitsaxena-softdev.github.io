/**
 * Schemas for everything in src/content. The build validates each content file against these,
 * so a typo or a missing field stops the build with a message that names the file and field.
 * The tests in tests/content use the same schemas.
 */
import { z } from 'astro/zod';

const https = (hostname: RegExp) => z.url({ protocol: /^https$/, hostname });

/** src/content/site.yaml: texts and links used across the whole site. */
export const siteSchema = z.strictObject({
  name: z.string().min(1),
  lang: z.literal('en'),
  seo: z.strictObject({
    title: z.string().min(10).max(70, 'seo.title must be at most 70 characters'),
    description: z
      .string()
      .min(50, 'seo.description must be at least 50 characters')
      .max(160, 'seo.description must be at most 160 characters, or search results cut it off'),
  }),
  hero: z.strictObject({
    eyebrow: z.string().min(1),
    headline: z.string().min(20).max(200),
  }),
  links: z.strictObject({
    github: https(/^github\.com$/),
    linkedin: https(/^(www\.)?linkedin\.com$/),
    source: https(/^github\.com$/),
  }),
  labels: z.strictObject({
    skipToContent: z.string().min(1),
    themeToggle: z.string().min(1),
    source: z.string().min(1),
  }),
});

export type Site = z.infer<typeof siteSchema>;
