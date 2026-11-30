// Runs inline in <head> before the first paint: marks that scripts run and applies a saved theme.
// The storage key must match STORAGE_KEY in theme.ts (tests/unit/theme.test.ts checks this).
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  try {
    const theme = localStorage.getItem('theme');
    if (theme === 'light' || theme === 'dark') {
      root.dataset.theme = theme;
    }
  } catch {
    // Storage can be blocked by privacy settings; the page then follows the system theme.
  }
})();
