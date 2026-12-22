export type Theme = 'dark' | 'light';

const THEME_KEY = 'block-clicker-theme';
const THEME_COLORS: Record<Theme, string> = { dark: '#0a0c18', light: '#edf0fb' };

/** Saved preference (defaults to the classic dark deck). */
export function readStoredTheme(): Theme {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === 'light' || v === 'dark' ? v : 'dark';
  } catch {
    return 'dark';
  }
}

export function persistTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* private mode / quota — the theme still applies for this session */
  }
}

/** Mirror the theme onto <html> so CSS and native controls follow it. */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLORS[theme]);
  if (document.body) document.body.style.background = THEME_COLORS[theme];
}
