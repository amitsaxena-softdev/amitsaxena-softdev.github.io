/**
 * Shared Lighthouse CI settings: every page in dist/, three runs each (the median counts), and a
 * score of at least 0.95 in all four categories. Reports stay on this machine (no uploads).
 * @param {'mobile' | 'desktop'} formFactor
 */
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
      assertions: {
        'categories:performance': ['error', { minScore: 0.95 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
        'categories:seo': ['error', { minScore: 0.95 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: `.lighthouseci/${formFactor}`,
    },
  },
});
