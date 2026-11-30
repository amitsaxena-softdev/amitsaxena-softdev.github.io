import { defineConfig } from 'vitest/config';

/** Checks of the built site in dist/. Run `npm run build` first. */
export default defineConfig({
  test: {
    include: ['tests/dist/**/*.test.ts'],
    testTimeout: 60_000,
  },
});
