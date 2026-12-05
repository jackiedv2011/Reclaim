// Hand-drawn 16-unit line icons, stroke 1.25 at 16 px; size and colour come from CSS (.i).
// The seven nav icons are Reclaim's own small set (amendment 13): Findings is a lens holding the proof's "=",
// Recoveries is money coming back into a tray. The rest come from token-sheet.html.
import type { ReactNode } from 'react';

const ICONS = {
  // nav set
  home: <path d="M2.5 13.5V7.25L8 3l5.5 4.25v6.25zM6.5 13.5V10h3v3.5" />,
  findings: <><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3M5.25 6.25h3.5M5.25 7.75h3.5" /></>,
  recoveries: <path d="M8 2.5v7M5.25 6.75 8 9.5l2.75-2.75M2.5 9.5v3.5h11V9.5" />,
  approvals: <path d="M4.5 2.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM5.5 8.25 7.25 10l3.25-3.5" />,
  vendors: <path d="M2.5 6h11l-1-3h-9zM3.5 6v7.5h9V6M6.5 13.5V10h3v3.5" />,
  payments: <><rect x="2" y="3.5" width="12" height="9" rx="1.5" /><path d="M2 6.5h12M9.5 10H12" /></>,
  insights: <path d="M2.5 13.5h11M4.5 11V8.5M8 11V6.5M11.5 11V3.5" />,
  settings: <><circle cx="8" cy="8" r="2" /><path d="M8 2v2M8 12v2M2 8h2M12 8h2M3.8 3.8l1.4 1.4M10.8 10.8l1.4 1.4M3.8 12.2l1.4-1.4M10.8 5.2l1.4-1.4" /></>,
  // controls
  search: <><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></>,
  bell: <path d="M4 11.5V7a4 4 0 0 1 8 0v4.5l1 1H3zM6.5 14h3" />,
  up: <path d="m4.5 9.5 3.5-3.5 3.5 3.5" />,
  down: <path d="m4.5 6.5 3.5 3.5 3.5-3.5" />,
  expand: <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" />,
  collapse: <path d="M13.5 6.5h-4v-4M2.5 9.5h4v4M9.5 6.5 14 2M6.5 9.5 2 14" />,
  x: <path d="m4 4 8 8M12 4l-8 8" />,
  chev: <path d="m6 4 4 4-4 4" />,
  back: <path d="m10 4-4 4 4 4" />,
  updown: <path d="m5 6 3-3 3 3M5 10l3 3 3-3" />,
  filter: <path d="M2.5 4h11M4.5 8h7M6.5 12h3" />,
  plus: <path d="M8 3v10M3 8h10" />,
  send: <path d="M8 13V3M4 7l4-4 4 4" />,
  ret: <path d="M4 3v5.5a2 2 0 0 0 2 2h7M10 8l3 2.5-3 2.5" />,
  caret: <path d="m5 6.5 3 3 3-3" />,
  check: <path d="m3.5 8.5 3 3 6-7" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  return <svg className={`i ${className}`} viewBox="0 0 16 16" aria-hidden="true">{ICONS[name]}</svg>;
}
