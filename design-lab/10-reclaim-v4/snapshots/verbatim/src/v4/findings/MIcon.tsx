// Mercury-style line icons for Findings and the drawer: the hand-drawn strokes of the Phase 4 Mercury recreations
// (04-coded-recreations/mercury-01-table, mercury-02-drawer), stroke 1.15, size and colour from CSS (.mi-*).
import type { ReactNode } from 'react';

const P: Record<string, [string, ReactNode]> = {
  chev: ['0 0 10 8', <path d="m.6 2.2 4.4 4.1 4.4-4.1" />],
  chevR: ['0 0 7 11', <path d="M1.5 1l4 4.5-4 4.5" />],
  chevL: ['0 0 7 11', <path d="M5.5 1 1.5 5.5 5.5 10" />],
  down: ['0 0 10 10', <path d="M5 1v8M2 6l3 3 3-3" />],
  up: ['0 0 10 10', <path d="M5 9V1M2 4l3-3 3 3" />],
  x: ['0 0 10 10', <path d="m1 1 8 8M9 1 1 9" />],
  spark: ['0 0 13 13', <path d="M5.5 2.2c.4 2.3 1.3 3.2 3.6 3.6-2.3.4-3.2 1.3-3.6 3.6-.4-2.3-1.3-3.2-3.6-3.6 2.3-.4 3.2-1.3 3.6-3.6zM10 .8v2.6M8.7 2.1h2.6M10 9.2v2.8M8.6 10.6h2.8" />],
  receipt: ['0 0 12 12', <path d="M2.6 1.2h6.8v9.6l-1.1-.8-1.1.8-1.2-.8-1.2.8-1.1-.8-1.1.8zM4.4 4h3.2M4.4 6h3.2M4.4 8h2" />],
  dl: ['0 0 12 12', <path d="M6 1.5v6.5M3.4 5.6 6 8.2l2.6-2.6M2 10.5h8" />],
  refresh: ['0 0 12 12', <path d="M10.2 5.2A4.3 4.3 0 0 0 2.4 3.6M1.8 6.8a4.3 4.3 0 0 0 7.8 1.6M2.2 1.4v2.4h2.4M9.8 10.6V8.2H7.4" />],
  rows: ['0 0 13 13', <path d="M1.5 2.5h10M1.5 6.5h10M1.5 10.5h10M1.5 2.5v0M1.5 6.5v0" />],
  bm: ['0 0 12 12', <path d="M3 1.2h6v9.6L6 8.3l-3 2.5z" />],
  filter: ['0 0 12 12', <path d="M1.5 3h9M3 6h6M4.6 9h2.8" />],
  expand: ['0 0 12 12', <path d="M7.2 1.5h3.3v3.3M4.8 10.5H1.5V7.2M10.5 1.5 7 5M1.5 10.5 5 7" />],
  collapse: ['0 0 12 12', <path d="M10.5 4.8H7.2V1.5M1.5 7.2h3.3v3.3M7.2 4.8l3.3-3.3M4.8 7.2l-3.3 3.3" />],
  pin: ['0 0 8 12', <path d="M4 0a4 4 0 0 1 4 4c0 2.6-4 7.5-4 7.5S0 6.6 0 4a4 4 0 0 1 4-4z" />],
  info: ['0 0 12 12', <><circle cx="6" cy="6" r="5.2" /><path d="M6 5.3v3M6 3.6v.1" /></>],
  check: ['0 0 12 12', <path d="m2.5 6.3 2.3 2.3 4.7-5" />],
  ban: ['0 0 12 12', <><circle cx="6" cy="6" r="4.8" /><path d="m2.6 9.4 6.8-6.8" /></>],
  card: ['0 0 14 11', <><rect x=".8" y=".8" width="12.4" height="9.4" rx="1.3" /><path d="M.8 3.6h12.4M2.6 7.6h3" /></>],
  send: ['0 0 12 12', <path d="M10.8 1.2 1.2 5l4 1.8 1.8 4zM5.2 6.8l5.6-5.6" />],
  cheque: ['0 0 14 11', <><rect x=".8" y="1.3" width="12.4" height="8.4" rx="1.2" /><path d="M2.8 4.3h4M2.8 6.8h2.4M8.6 6.8h2.6" /></>],
  doc: ['0 0 12 12', <path d="M2.4 1.2h5l2.2 2.2v7.4H2.4zM4.4 5.5h3.2M4.4 7.6h3.2" />],
  copy: ['0 0 12 12', <><rect x="3.6" y="3.6" width="7" height="7" rx="1.2" /><path d="M8.4 3.6V2.4a1 1 0 0 0-1-1H2.4a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h1.2" /></>],
  cal: ['0 0 12 12', <><rect x="1.4" y="2.2" width="9.2" height="8.4" rx="1.2" /><path d="M1.4 4.8h9.2M4 1.2v2M8 1.2v2" /></>],
  ask: ['0 0 12 12', <><circle cx="6" cy="6" r="5.2" /><path d="M4.6 4.7a1.5 1.5 0 1 1 2 1.4c-.4.2-.6.5-.6.9v.3M6 9v.1" /></>],
};

export type MIconName = keyof typeof P;

export function MIcon({ name, className = '' }: { name: MIconName; className?: string }) {
  const [box, body] = P[name];
  return <svg className={`mfi-${name} mf-i ${className}`} viewBox={box} aria-hidden="true">{body}</svg>;
}
