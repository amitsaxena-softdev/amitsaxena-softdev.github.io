// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import bootstrapSource from '../../src/scripts/theme-bootstrap.js?raw';
import {
  STORAGE_KEY,
  effectiveTheme,
  initThemeToggle,
  isTheme,
  nextTheme,
} from '../../src/scripts/theme';

/** A controllable stand-in for `matchMedia('(prefers-color-scheme: dark)')`. */
function systemTheme(prefersDark: boolean) {
  const listeners = new Set<() => void>();
  const query = {
    matches: prefersDark,
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
  };
  vi.spyOn(window, 'matchMedia').mockReturnValue(query as unknown as MediaQueryList);
  return {
    change(dark: boolean) {
      query.matches = dark;
      for (const listener of listeners) {
        listener();
      }
    },
  };
}

const root = () => document.documentElement;
const buttons = () => [...document.querySelectorAll('[data-theme-toggle]')] as HTMLButtonElement[];
const pressed = () => buttons().map((button) => button.getAttribute('aria-pressed'));
const runBootstrap = () => new Function(bootstrapSource)();

beforeEach(() => {
  root().removeAttribute('data-theme');
  root().className = '';
  localStorage.clear();
  document.body.innerHTML =
    '<button data-theme-toggle aria-pressed="false"></button>' +
    '<button data-theme-toggle aria-pressed="false"></button>';
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('theme rules', () => {
  test('only "light" and "dark" are themes', () => {
    expect(isTheme('light')).toBe(true);
    expect(isTheme('dark')).toBe(true);
    expect(isTheme('blue')).toBe(false);
    expect(isTheme(null)).toBe(false);
  });

  test('a saved theme wins over the system setting', () => {
    expect(effectiveTheme('light', true)).toBe('light');
    expect(effectiveTheme('dark', false)).toBe('dark');
  });

  test('without a valid saved theme the system setting decides', () => {
    expect(effectiveTheme(undefined, true)).toBe('dark');
    expect(effectiveTheme(null, false)).toBe('light');
    expect(effectiveTheme('sepia', true)).toBe('dark');
  });

  test('toggling switches between the two themes', () => {
    expect(nextTheme('light')).toBe('dark');
    expect(nextTheme('dark')).toBe('light');
  });
});

describe('theme toggle', () => {
  test('shows the system theme until the visitor chooses', () => {
    systemTheme(true);
    initThemeToggle();
    expect(pressed()).toEqual(['true', 'true']);
    expect(root().dataset['theme']).toBeUndefined();
  });

  test('a click switches the theme, saves it and updates every toggle', () => {
    systemTheme(false);
    initThemeToggle();
    buttons()[0]?.click();
    expect(root().dataset['theme']).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
    expect(pressed()).toEqual(['true', 'true']);
    buttons()[1]?.click();
    expect(root().dataset['theme']).toBe('light');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('light');
    expect(pressed()).toEqual(['false', 'false']);
  });

  test('a saved choice overrides the system setting', () => {
    systemTheme(true);
    root().dataset['theme'] = 'light';
    initThemeToggle();
    expect(pressed()).toEqual(['false', 'false']);
  });

  test('follows system changes while no choice is saved', () => {
    const system = systemTheme(false);
    initThemeToggle();
    system.change(true);
    expect(pressed()).toEqual(['true', 'true']);
  });

  test('still works for the visit when storage refuses to save', () => {
    systemTheme(false);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is full', 'QuotaExceededError');
    });
    initThemeToggle();
    expect(() => buttons()[0]?.click()).not.toThrow();
    expect(root().dataset['theme']).toBe('dark');
  });

  test('still works when storage cannot be reached at all', () => {
    systemTheme(false);
    const blocked = {
      matchMedia: window.matchMedia.bind(window),
      get localStorage(): Storage {
        throw new DOMException('Access denied', 'SecurityError');
      },
    } as unknown as Window;
    initThemeToggle(document, blocked);
    buttons()[0]?.click();
    expect(root().dataset['theme']).toBe('dark');
  });
});

describe('theme bootstrap (inline in <head>)', () => {
  test('marks that scripts run, so the toggle becomes visible', () => {
    runBootstrap();
    expect(root().classList.contains('js')).toBe(true);
  });

  test('applies a saved theme before the first paint', () => {
    localStorage.setItem(STORAGE_KEY, 'dark');
    runBootstrap();
    expect(root().dataset['theme']).toBe('dark');
  });

  test('ignores a saved value that is not a theme', () => {
    localStorage.setItem(STORAGE_KEY, 'sepia');
    runBootstrap();
    expect(root().dataset['theme']).toBeUndefined();
  });

  test('does not throw when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Access denied', 'SecurityError');
    });
    expect(runBootstrap).not.toThrow();
    expect(root().classList.contains('js')).toBe(true);
  });

  test('uses the same storage key as the toggle', () => {
    expect(bootstrapSource).toContain(`localStorage.getItem('${STORAGE_KEY}')`);
  });
});
