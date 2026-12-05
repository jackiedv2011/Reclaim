// Light/dark is a user preference (D9). System follows the OS through tokens.css's prefers-color-scheme block;
// Light or Dark sets data-theme on <html>. Remembered per device; the page works the same if storage is blocked.
export const THEMES = ['System', 'Light', 'Dark'] as const;
export type Theme = (typeof THEMES)[number];
const KEY = 'reclaim-v3-theme';

export function readTheme(): Theme {
  try {
    const t = localStorage.getItem(KEY);
    return (THEMES as readonly string[]).includes(t ?? '') ? (t as Theme) : 'System';
  } catch { return 'System'; }
}

export function applyTheme(t: Theme) {
  const el = document.documentElement;
  if (t === 'System') delete el.dataset.theme;
  else el.dataset.theme = t.toLowerCase();
  try { localStorage.setItem(KEY, t); } catch { /* storage blocked: the choice lasts for this page */ }
}
