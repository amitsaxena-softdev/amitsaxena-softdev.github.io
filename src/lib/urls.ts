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
