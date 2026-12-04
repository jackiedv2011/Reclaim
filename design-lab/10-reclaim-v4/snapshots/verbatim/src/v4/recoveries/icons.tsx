// Hand-drawn strokes for the Recoveries (Linear 02/04/19) and Approvals (Ramp 39/29/55) copies. Equivalent shapes,
// not the products' icon files. Size and colour come from CSS.
import type { ReactNode } from 'react';

const LINEAR = {
  caret: <path d="M4 6h8l-4 5z" fill="currentColor" stroke="none" />,
  plus: <path d="M8 3.5v9M3.5 8h9" />,
  bell: <path d="M4.5 10.5V7.25a3.5 3.5 0 0 1 7 0v3.25l1 1.25h-9zM6.75 13.5h2.5" />,
  link: <path d="M7 9a2.5 2.5 0 0 0 3.5 0l2-2A2.5 2.5 0 0 0 9 3.5l-.75.75M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.75-.75" />,
  filter: <path d="M3 4.5h10M5 8h6M7 11.5h2" />,
  display: <path d="M3 5.5h4.5M10.5 5.5H13M3 10.5h2M8.5 10.5H13M9 4v3M7 9v3" />,
  chart: <path d="M4.5 12V8.5M8 12V4.5M11.5 12V7" />,
  panel: <><rect x="2.75" y="3.25" width="10.5" height="9.5" rx="2" /><path d="M9.5 3.25v9.5" /></>,
  layers: <path d="m8 3 5 2.5L8 8 3 5.5zM3 8.25 8 10.75l5-2.5M3 11 8 13.5l5-2.5" />,
  star: <path d="m8 2.75 1.6 3.3 3.6.5-2.6 2.5.6 3.6L8 10.95 4.8 12.65l.6-3.6-2.6-2.5 3.6-.5z" />,
  dots: <path d="M3.5 8h.01M8 8h.01M12.5 8h.01" strokeWidth="2.2" />,
  chevR: <path d="m6.5 4.5 3.5 3.5-3.5 3.5" />,
  arrowR: <path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" />,
  diamond: <path d="M8 2.5 13.5 8 8 13.5 2.5 8z" />,
  doc: <path d="M4.5 2.5h4.75L11.5 4.75V13.5h-7zM9 2.5v2.5h2.5" />,
  mail: <><rect x="2.5" y="3.75" width="11" height="8.5" rx="1.5" /><path d="m3 4.5 5 4 5-4" /></>,
  comment: <path d="M8 3c3 0 5 1.8 5 4.25S11 11.5 8 11.5c-.6 0-1.2-.07-1.75-.2L3.5 12.75l.7-2.2C3.45 9.7 3 8.5 3 7.25 3 4.8 5 3 8 3z" />,
  emoji: <><circle cx="8" cy="8" r="5.25" /><path d="M6 9.5c1 1 3 1 4 0M6.25 6.5h.01M9.75 6.5h.01" /></>,
  pulse: <path d="M2.5 8.5h2.25l1.5-3.5 2.5 6 1.5-3h3.25" />,
  check: <path d="m3.5 8.5 3 3 6-7" />,
  user: <><circle cx="8" cy="5.75" r="2.25" /><path d="M3.75 13c.5-2.25 2.25-3.5 4.25-3.5s3.75 1.25 4.25 3.5" /></>,
} satisfies Record<string, ReactNode>;

const RAMP = {
  chevD: <path d="m3.5 6 4.5 4.5L12.5 6" />,
  check: <path d="m2.75 8.5 3.5 3.5 7-7.5" />,
  ban: <><circle cx="8" cy="8" r="6" /><path d="m3.75 3.75 8.5 8.5" /></>,
  bubble: <path d="M8 2.25a5.75 5.4 0 1 1-2.9 10.05L2.25 13.6l.9-2.8A5.4 5.4 0 0 1 8 2.25z" />,
  arrowR: <path d="M2.5 8h10M8.75 4.25 12.5 8l-3.75 3.75" />,
  arrowL: <path d="M13.5 8h-10M7.25 4.25 3.5 8l3.75 3.75" />,
  globe: <><circle cx="8" cy="8" r="6" /><ellipse cx="8" cy="8" rx="2.6" ry="6" /><path d="M2 8h12" /></>,
  entity: <><circle cx="8" cy="3.75" r="1.75" /><circle cx="4.25" cy="11.75" r="1.6" /><circle cx="11.75" cy="11.75" r="1.6" /><path d="M8 5.5v2.75M5.25 10.25 8 8.25l2.75 2" /></>,
  store: <path d="M2.25 3h11.5v3H2.25zM3 6v7.5h10V6M6.25 13.5V9.5h3.5v4" />,
  mail: <><rect x="2" y="3.5" width="12" height="9" /><path d="m2.5 4 5.5 4.5L13.5 4" /></>,
  clock: <><circle cx="8" cy="8" r="6" /><path d="M8 4.75V8l2.25 1.5" /></>,
  status: <><circle cx="8" cy="8" r="6" /><path d="m5.5 8.25 1.75 1.75L10.75 6.5" /></>,
  bell: <path d="M4 11V7.5a4 4 0 0 1 8 0V11l1.25 1.5H2.75zM6.5 14h3" />,
  search: <><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></>,
  eye: <><path d="M1.75 8S4 3.5 8 3.5 14.25 8 14.25 8 12 12.5 8 12.5 1.75 8 1.75 8z" /><circle cx="8" cy="8" r="2" /></>,
  lock: <><rect x="3.5" y="7" width="9" height="6.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></>,
  kebab: <path d="M8 3.25h.01M8 8h.01M8 12.75h.01" strokeWidth="2.5" />,
  doc: <path d="M4 2h5l3 3v9H4zM9 2v3h3" />,
} satisfies Record<string, ReactNode>;

export type LinearIcon = keyof typeof LINEAR;
export type RampIcon = keyof typeof RAMP;

export const LI = ({ n, className = '' }: { n: LinearIcon; className?: string }) => (
  <svg className={`li ${className}`} viewBox="0 0 16 16" aria-hidden="true">{LINEAR[n]}</svg>
);
export const RI = ({ n, className = '' }: { n: RampIcon; className?: string }) => (
  <svg className={`ri ${className}`} viewBox="0 0 16 16" aria-hidden="true">{RAMP[n]}</svg>
);
