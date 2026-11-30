import { distDir, requireDist, urlPathOf } from './dist';
import { walk } from './files';

/**
 * The URL paths of all pages in the build, so browser tests cover every page automatically,
 * including pages added later.
 */
export function sitePaths(): string[] {
  requireDist();
  return walk(distDir)
    .filter((file) => file.endsWith('.html'))
    .map(urlPathOf)
    .filter((url) => url !== '/404.html')
    .sort();
}
