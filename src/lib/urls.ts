/** Helpers for showing links and files on the page. */

/** "https://www.example.com/a/b/" → "example.com/a/b": short, readable link text. */
export function displayUrl(url: string): string {
  const { hostname, pathname } = new URL(url);
  return `${hostname.replace(/^www\./, '')}${pathname}`.replace(/\/+$/, '');
}

/** "./cv/Some_File.pdf" → "Some_File.pdf": a content file's name, which is also its URL. */
export function fileName(contentPath: string): string {
  return contentPath.split('/').at(-1) ?? contentPath;
}

/** The page of the project in src/content/projects/<id>/. */
export const projectUrl = (id: string): string => `/projects/${id}/`;

/**
 * Whether a link should open a new tab: links to other websites, and to files such as the CV. Links
 * between this site's pages, in-page anchors and mailto links stay in the same tab.
 */
export function opensInNewTab(href: string, origin: string): boolean {
  if (/\.pdf$/i.test(href.split(/[?#]/)[0] ?? '')) {
    return true;
  }
  return /^https?:\/\//i.test(href) && new URL(href).origin !== new URL(origin).origin;
}

/** The link preview image of a page: the home page's, or a project's (src/pages/og). */
export const previewImageUrl = (name = 'home'): string => `/og/${name}.png`;
