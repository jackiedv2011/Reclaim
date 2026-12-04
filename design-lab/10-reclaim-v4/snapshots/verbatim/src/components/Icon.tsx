// 16-unit line icons; size and colour come from CSS (.i). V4: the nav set is redrawn after Mercury 24's sidebar
// strokes (04-coded-recreations/mercury-24-home-shell): equivalent strokes, not Mercury's files.
import type { ReactNode } from 'react';

const ICONS = {
  // nav set (Mercury 24 / 48 shapes, mapped to Reclaim's destinations)
  home: <path d="M2.5 7 8 2.5 13.5 7v6.5h-3.5v-4h-4v4H2.5z" />,
  findings: <path d="M2.5 4h.5M2.5 8h.5M2.5 12h.5M5.5 4h8M5.5 8h8M5.5 12h8" />,
  recoveries: <path d="M3 5.5h10l-2.5-2.5M13 10.5H3l2.5 2.5" />,
  approvals: <><circle cx="8" cy="8" r="5.5" /><path d="m5.75 8.1 1.6 1.6 2.9-3.1" /></>,
  vendors: <path d="M2 6 8 2.5 14 6zM3.5 6.5v5M6.5 6.5v5M9.5 6.5v5M12.5 6.5v5M2 13.5h12" />,
  payments: <><rect x="2" y="3.5" width="12" height="9" rx="1.2" /><path d="M2 6.5h12M4 10h3" /></>,
  insights: <path d="M2.5 2.5v11h11M4.5 10.5l3-3.5 2 2 3.5-4" />,
  settings: <><circle cx="8" cy="8" r="2" /><path d="M8 1.75l1.15 1.5 1.85-.45.45 1.85 1.5 1.15-.8 1.7.8 1.7-1.5 1.15-.45 1.85-1.85-.45L8 14.25l-1.15-1.5-1.85.45-.45-1.85-1.5-1.15.8-1.7-.8-1.7 1.5-1.15.45-1.85 1.85.45z" /></>,
  ask: <path d="M2.5 4.5 6 8l-3.5 3.5M8 12h5.5" />,
  // controls
  search: <><circle cx="7" cy="7" r="4.9" /><path d="m10.75 10.75 3.25 3.25" /></>,
  bell: <path d="M3.5 11V7.25a4.5 4.5 0 0 1 9 0V11l1 1.25h-11zM6.75 14.25h2.5" />,
  eyeOff: <><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" /><circle cx="8" cy="8" r="2.2" /><path d="M2.5 2 13.5 14" /></>,
  kebab: <path d="M8 3.5v.01M8 8v.01M8 12.5v.01" />,
  arrowUR: <path d="M5 11 11 5M6.5 5H11v4.5" />,
  info: <><circle cx="8" cy="8" r="5.5" /><path d="M8 7.5v3M8 5.5v.01" /></>,
  up: <path d="m4.5 9.5 3.5-3.5 3.5 3.5" />,
  down: <path d="m4.5 6.5 3.5 3.5 3.5-3.5" />,
  expand: <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" />,
  collapse: <path d="M13.5 6.5h-4v-4M2.5 9.5h4v4M9.5 6.5 14 2M6.5 9.5 2 14" />,
  x: <path d="m4 4 8 8M12 4l-8 8" />,
  chev: <path d="m6.5 4.5 3.5 3.5-3.5 3.5" />,
  back: <path d="m9.5 4.5-3.5 3.5 3.5 3.5" />,
  updown: <path d="m5 6 3-3 3 3M5 10l3 3 3-3" />,
  filter: <path d="M2.5 4h11M4.5 8h7M6.5 12h3" />,
  plus: <path d="M8 3v10M3 8h10" />,
  send: <path d="M8 13V3M4 7l4-4 4 4" />,
  ret: <path d="M4 3v5.5a2 2 0 0 0 2 2h7M10 8l3 2.5-3 2.5" />,
  caret: <path d="m4 6 4 4 4-4" />,
  check: <path d="m3.5 8.5 3 3 6-7" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  return <svg className={`i ${className}`} viewBox="0 0 16 16" aria-hidden="true">{ICONS[name]}</svg>;
}
