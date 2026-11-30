/**
 * Light and dark theme. Without a saved choice the page follows the system setting through CSS
 * (`color-scheme: light dark`); a click on a theme toggle saves the opposite theme.
 */

export type Theme = 'light' | 'dark';

export const STORAGE_KEY = 'theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

/** The theme in effect: the saved choice if there is a valid one, otherwise the system setting. */
export function effectiveTheme(
  saved: string | null | undefined,
  systemPrefersDark: boolean,
): Theme {
  if (isTheme(saved)) {
    return saved;
  }
  return systemPrefersDark ? 'dark' : 'light';
}

export function nextTheme(current: Theme): Theme {
  return current === 'dark' ? 'light' : 'dark';
}

function storageOf(win: Window): Storage | undefined {
  try {
    return win.localStorage;
  } catch {
    return undefined;
  }
}

function save(storage: Storage | undefined, theme: Theme): void {
  try {
    storage?.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage is unavailable: the choice then lasts until the page is left.
  }
}

/** Connects every `[data-theme-toggle]` button: shows the theme in effect and switches it. */
export function initThemeToggle(doc: Document = document, win: Window = window): void {
  const root = doc.documentElement;
  const system = win.matchMedia(DARK_QUERY);
  const storage = storageOf(win);
  const buttons = Array.from(doc.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]'));

  const current = (): Theme => effectiveTheme(root.dataset['theme'], system.matches);
  const render = (): void => {
    const pressed = String(current() === 'dark');
    for (const button of buttons) {
      button.setAttribute('aria-pressed', pressed);
    }
  };

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const theme = nextTheme(current());
      root.dataset['theme'] = theme;
      save(storage, theme);
      render();
    });
  }
  system.addEventListener('change', render);
  render();
}
