/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

/**
 * Fast tests that need no build: unit, component (Astro container API), content and repository
 * checks. Tests of the built site live in vitest.dist.config.ts; browser tests in Playwright.
 */
export default getViteConfig({
  test: {
    include: ['tests/{unit,components,content,repo}/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/lib/**/*.ts', 'src/scripts/**/*.ts'],
      // site.ts reads content through astro:content (covered by the build and the dist tests);
      // the game's worker only connects the engine to its messages (covered by the browser tests).
      exclude: ['src/lib/site.ts', 'src/scripts/game/worker.ts'],
      reporter: ['text', 'html'],
      thresholds: { lines: 95, functions: 95, branches: 90, statements: 95 },
    },
  },
});
