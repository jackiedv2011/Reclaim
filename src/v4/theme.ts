// V4's theme menu writes the app's one theme setting (workspace/theme.ts), so the dashboard and the rest of the app agree.
import { applyTheme as applyResolved, loadThemeChoice, resolveTheme, type ThemeChoice } from '@/workspace/theme';

export const THEMES = ['System', 'Light', 'Dark'] as const;
export type Theme = (typeof THEMES)[number];
const KEY = 'reclaim.theme.v1'; // same key as workspace/theme.ts

export function readTheme(): Theme {
  const c = loadThemeChoice();
  return c === 'light' ? 'Light' : c === 'dark' ? 'Dark' : 'System';
}

export function applyTheme(t: Theme) {
  const choice = t.toLowerCase() as ThemeChoice;
  try { localStorage.setItem(KEY, choice); } catch { /* storage blocked: the choice lasts for this page */ }
  applyResolved(resolveTheme(choice), { animate: true });
}
