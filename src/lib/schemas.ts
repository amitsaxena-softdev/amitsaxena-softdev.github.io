/**
 * Schemas for everything in src/content. The build validates each content file against these,
 * so a typo or a missing field stops the build with a message that names the file and field.
 * The tests in tests/content use the same schemas.
 */
import { z } from 'astro/zod';

const https = (hostname: RegExp) => z.url({ protocol: /^https$/, hostname });

const MONTH = /^\d{4}-(?:0[1-9]|1[0-2])$/;

/** A month written as YYYY-MM, for example 2025-10. */
export const yearMonth = z.string().regex(MONTH, 'write months as YYYY-MM, for example 2025-10');

/** A file inside src/content, written relative to it, such as ./photo/your-photo.jpg. */
const contentFile = (extension: string, example: string) =>
  z
    .string()
    .regex(
      new RegExp(`^\\./(?:[\\w-]+/)*[\\w-]+\\.(?:${extension})$`, 'i'),
      `must be a file inside src/content, written like ${example}`,
    );

/** A page's tab title and search result description. */
const pageTexts = z.strictObject({
  title: z.string().min(10).max(70, 'title must be at most 70 characters'),
  description: z
    .string()
    .min(50, 'description must be at least 50 characters')
    .max(160, 'description must be at most 160 characters, or search results cut it off'),
});

/** The photo as written in site.yaml. The build swaps this for Astro's `image()` check. */
export const photoPath = contentFile('jpe?g', './photo/your-photo.jpg');

/**
 * src/content/site.yaml: texts and links used across the whole site. `photoSource` checks the
 * photo path: the build passes Astro's `image()`, which also loads the image; the tests pass
 * `photoPath`.
 */
export function siteSchemaWith<PhotoSource extends z.ZodType>(photoSource: PhotoSource) {
  return z.strictObject({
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
      intro: z.string().min(20).max(300),
      availability: z.string().min(20).max(200),
    }),
    photo: z.strictObject({
      src: photoSource,
      alt: z.string().min(5, 'photo.alt describes the photo for people who cannot see it'),
    }),
    cv: z.strictObject({
      file: contentFile('pdf', './cv/CV_First_Last.pdf'),
      label: z.string().min(1),
    }),
    sections: z.strictObject({
      projects: z.string().min(1),
      experience: z.string().min(1),
      education: z.string().min(1),
      skills: z.string().min(1),
      contact: z.string().min(1),
    }),
    project: z.strictObject({
      allProjects: z.string().min(1),
      otherRepositories: z.string().min(1),
      figure: z.string().min(1),
      source: z.string().min(1),
      sections: z.strictObject({
        how: z.string().min(1),
        built: z.string().min(1),
        results: z.string().min(1),
        limits: z.string().min(1),
      }),
    }),
    contact: z.strictObject({
      text: z.string().min(10),
      email: z.strictObject({
        user: z.string().regex(/^[\w.+-]+$/, 'contact.email.user is the part before the @'),
        domain: z
          .string()
          .regex(
            /^[\w-]+(?:\.[\w-]+)+$/,
            'contact.email.domain is the part after the @, such as example.com',
          ),
      }),
      reveal: z.string().min(1),
      noScript: z.string().min(1),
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
      email: z.string().min(1),
      linkedin: z.string().min(1),
      github: z.string().min(1),
      cv: z.string().min(1),
    }),
    legal: z.strictObject({
      impressum: pageTexts.extend({ link: z.string().min(1) }),
      privacy: pageTexts.extend({ heading: z.string().min(1), link: z.string().min(1) }),
    }),
    notFound: pageTexts.extend({
      heading: z.string().min(1),
      text: z.string().min(10),
      home: z.string().min(1),
    }),
  });
}

/** site.yaml as the tests read it: the photo is a path. */
export const siteSchema = siteSchemaWith(photoPath);

export type Site = z.infer<typeof siteSchema>;

/**
 * src/content/legal/impressum.yaml: the legal notice German law asks for, in German and English.
 * The page is the only one with the postal address.
 */
export const impressumSchema = z.strictObject({
  heading: z.string().min(1),
  address: z.array(z.string().min(2)).min(2, 'the address needs at least a street and a town'),
  versions: z
    .array(
      z.strictObject({
        lang: z.enum(['de', 'en']),
        heading: z.string().min(5),
        country: z.string().min(2),
        contact: z.string().min(2),
        email: z.string().min(2),
        reveal: z.string().min(2),
        noScript: z.string().min(10),
      }),
    )
    .min(1),
});

export type ImpressumData = z.infer<typeof impressumSchema>;

/** src/content/legal/privacy/<lang>.md: the privacy notice in one language. */
export const privacySchema = z.strictObject({
  lang: z.enum(['de', 'en']),
  heading: z.string().min(5),
});

/**
 * One job (src/content/experience/*.yaml) or one degree (src/content/education/*.yaml).
 * It ends either in a month (`end`) or with a text such as "present" (`endText`).
 */
export const entrySchema = z
  .strictObject({
    title: z.string().min(2),
    organisation: z.string().min(2),
    location: z.string().min(2),
    start: yearMonth,
    end: yearMonth.optional(),
    endText: z.string().min(1).optional(),
    points: z.array(z.string().min(10)).min(1, 'add at least one point'),
  })
  .refine((entry) => (entry.end === undefined) !== (entry.endText === undefined), {
    message: 'give either end (a month, YYYY-MM) or endText (for example "present"), not both',
    path: ['end'],
  })
  // Zod runs this check even when a month is malformed; compare only two valid months, so a
  // typo in one month gives one message, not two.
  .refine(({ start, end }) => !end || !MONTH.test(start) || !MONTH.test(end) || end >= start, {
    message: 'end must not be before start',
    path: ['end'],
  });

export type EntryData = z.infer<typeof entrySchema>;

/** src/content/skills.yaml: skills in named groups, shown in the order of the file. */
export const skillsSchema = z.strictObject({
  groups: z
    .array(
      z.strictObject({
        name: z.string().min(2),
        items: z.array(z.string().min(1)).min(1, 'a group needs at least one skill'),
      }),
    )
    .min(1),
});

export type Skills = z.infer<typeof skillsSchema>;

/** An image next to a project's index.md, written like ./screenshot.png. */
export const imagePath = contentFile('png|jpe?g|webp|avif', './screenshot.png');

/** Sentences in a text: a full stop, question or exclamation mark, then a space and a capital. */
export const sentenceCount = (text: string): number =>
  text.trim().split(/(?<=[.?!])\s+(?=\p{Lu})/u).length;

/** A text with placeholders such as {board}, which the page fills in; each one must be there. */
const template = (...names: string[]) =>
  z
    .string()
    .min(1)
    .refine((text) => names.every((name) => text.includes(`{${name}}`)), {
      message: `must contain ${names.map((name) => `{${name}}`).join(', ')}`,
    });

const text = z.string().min(1);

/** Every text the game board shows or reads out. */
export const gameLabelsSchema = z.strictObject({
  board: text,
  numbering: text,
  side: text,
  sideX: text,
  sideO: text,
  level: text,
  perMove: template('count'),
  perTime: template('seconds'),
  newGame: text,
  subboard: template('board'),
  subboardWon: template('board', 'player'),
  subboardDrawn: template('board'),
  cell: template('cell', 'mark'),
  empty: text,
  simulations: text,
  loading: text,
  yourMoveForced: template('board'),
  yourMoveAny: text,
  thinking: text,
  computerMoved: template('board', 'cell', 'count'),
  won: text,
  lost: text,
  draw: text,
  failed: text,
  noScript: text,
  download: text,
});

export type GameLabels = z.infer<typeof gameLabelsSchema>;

/**
 * src/content/projects/<name>/index.md: one project page. The front matter holds the facts and
 * the figures; the Markdown below it tells what was built. `imageSource` works as in
 * `siteSchemaWith`: Astro's `image()` in the build, `imagePath` in the tests.
 */
export function projectSchemaWith<ImageSource extends z.ZodType>(imageSource: ImageSource) {
  const alt = z.string().min(10, 'alt describes the image for people who cannot see it');
  const caption = z.string().min(10);

  const imageFigure = z.strictObject({
    type: z.literal('image'),
    src: imageSource,
    alt,
    caption,
    credit: z.strictObject({ text: z.string().min(5), url: https(/./) }).optional(),
  });

  /** Two images of the same size, compared with a divider the visitor moves. */
  const compareFigure = z.strictObject({
    type: z.literal('compare'),
    before: z.strictObject({ src: imageSource, alt, label: z.string().min(1) }),
    after: z.strictObject({ src: imageSource, alt, label: z.string().min(1) }),
    control: z.string().min(5, 'control names the divider for screen readers'),
    caption,
  });

  /** A small bar chart of measured values, shown as a table with bars. */
  const barsFigure = z.strictObject({
    type: z.literal('bars'),
    heading: z.strictObject({ label: z.string().min(1), value: z.string().min(1) }),
    unit: z.string().min(1),
    rows: z
      .array(z.strictObject({ label: z.string().min(1), value: z.number().positive() }))
      .min(2, 'a chart needs at least two rows'),
    caption,
  });

  /** The playable game board, with the engine built from the project's commit. */
  const gameFigure = z.strictObject({
    type: z.literal('game'),
    caption,
    /** The desktop version's download page, linked for browsers that run no scripts. */
    release: https(/^github\.com$/),
    labels: gameLabelsSchema,
  });

  return z.strictObject({
    title: z.string().min(2),
    summary: z.string().min(40).max(220),
    description: z
      .string()
      .min(50, 'description must be at least 50 characters')
      .max(160, 'description must be at most 160 characters, or search results cut it off'),
    order: z.number().int().min(1),
    period: z.string().min(4),
    stack: z.array(z.string().min(1)).min(1),
    repo: https(/^github\.com$/),
    commit: z
      .string()
      .regex(/^[0-9a-f]{40}$/, 'commit is the full 40-character hash the page describes'),
    how: z
      .string()
      .min(40)
      .refine(
        (text) => sentenceCount(text) <= 2,
        'how explains the project in at most two sentences',
      ),
    limits: z.array(z.string().min(10)).min(1, 'name at least one limit'),
    learned: z.string().min(20),
    figures: z
      .array(z.discriminatedUnion('type', [imageFigure, compareFigure, barsFigure, gameFigure]))
      .min(1, 'a project page starts with at least one figure'),
  });
}

/** A project's front matter as the tests read it: images are paths. */
export const projectSchema = projectSchemaWith(imagePath);

export type ProjectData = z.infer<typeof projectSchema>;
export type BarsData = Extract<ProjectData['figures'][number], { type: 'bars' }>;
