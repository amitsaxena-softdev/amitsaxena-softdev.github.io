/**
 * Interactive pieces load only when they come near the screen: a page's first visit downloads
 * no code for figures further down. `load` runs once, when the element is within 200 px of the
 * viewport, or straight away in browsers without IntersectionObserver.
 */
export function whenVisible(
  element: Element,
  load: () => void,
  win: Window & typeof globalThis = window,
): void {
  if (!('IntersectionObserver' in win)) {
    load();
    return;
  }
  const observer = new win.IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    },
    { rootMargin: '200px 0px' },
  );
  observer.observe(element);
}
