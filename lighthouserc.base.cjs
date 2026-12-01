/**
 * Shared Lighthouse CI settings: every page in dist/, three runs each (the median counts), and a
 * score of at least 0.95 in all four categories. The legal pages ask search engines not to index
 * them, which the SEO audit "is-crawlable" counts against them; they must pass every other SEO
 * audit instead. Reports stay on this machine (no uploads).
 */

/** At least 0.95 in performance, accessibility and best practices, on every page. */
const categories = {
  'categories:performance': ['error', { minScore: 0.95 }],
  'categories:accessibility': ['error', { minScore: 0.95 }],
  'categories:best-practices': ['error', { minScore: 0.95 }],
};

/** The audits that make up the SEO score in Lighthouse 13, except "is-crawlable". */
const SEO_AUDITS = [
  'document-title',
  'meta-description',
  'http-status-code',
  'link-text',
  'crawlable-anchors',
  'image-alt',
  'hreflang',
  'canonical',
  'robots-txt',
];

/** The pages that ask not to be indexed (docs/DECISIONS.md). */
const LEGAL = '/(impressum|datenschutz)/';

/** @param {'mobile' | 'desktop'} formFactor */
module.exports = (formFactor) => ({
  ci: {
    collect: {
      staticDistDir: './dist',
      maxAutodiscoverUrls: 0,
      numberOfRuns: 3,
      settings: {
        ...(formFactor === 'desktop' ? { preset: 'desktop' } : {}),
        chromeFlags: '--headless=new --no-sandbox',
      },
    },
    assert: {
      assertMatrix: [
        {
          matchingUrlPattern: `^(?!.*${LEGAL}).*$`,
          assertions: { ...categories, 'categories:seo': ['error', { minScore: 0.95 }] },
        },
        {
          matchingUrlPattern: LEGAL,
          assertions: {
            ...categories,
            ...Object.fromEntries(SEO_AUDITS.map((audit) => [audit, 'error'])),
          },
        },
      ],
    },
    upload: {
      target: 'filesystem',
      outputDir: `.lighthouseci/${formFactor}`,
    },
  },
});
