// Hand-drawn line icons for the V4 record screens (Mercury 01/03 toolbars and panel, Attio 34 record), drawn to the
// references' strokes, not copied. 16-unit box; size and stroke come from CSS (.ri).
import type { ReactNode } from 'react';

const P = {
  up: <path d="m4 10 4-4 4 4" />,
  down: <path d="m4 6 4 4 4-4" />,
  caret: <path d="m4.5 6.5 3.5 3.5 3.5-3.5" />,
  x: <path d="m4 4 8 8M12 4l-8 8" />,
  chevR: <path d="m6.5 3.5 4.5 4.5-4.5 4.5" />,
  arrR: <path d="M2.5 8h11M9.5 4l4 4-4 4" />,
  arrD: <path d="M8 2.5v11M4 9.5l4 4 4-4" />,
  ext: <path d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5M12 9.5v3a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3" />,
  expand: <path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />,
  chat: <path d="M8 2.5c3.3 0 5.5 2 5.5 4.75S11.3 12 8 12c-.7 0-1.4-.1-2-.3L3 13l.8-2.4C3 9.7 2.5 8.6 2.5 7.25 2.5 4.5 4.7 2.5 8 2.5zM5.5 7.25h5" />,
  link: <path d="M6.5 9.5 9.5 6.5M7 4.5l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1M9 11.5l-1 1A2.5 2.5 0 0 1 4.5 9l1-1" />,
  card: <><rect x="1.75" y="3.5" width="12.5" height="9" rx="1.5" /><path d="M1.75 6.5h12.5M4 10h3" /></>,
  sparkle: <path d="M6.5 2.5c.5 2.6 1.4 3.5 4 4-2.6.5-3.5 1.4-4 4-.5-2.6-1.4-3.5-4-4 2.6-.5 3.5-1.4 4-4zM12 1.5v3M10.5 3h3M12.5 10v3M11 11.5h3" />,
  info: <><circle cx="8" cy="8" r="5.75" /><path d="M8 7.25V11M8 5v.1" /></>,
  filter: <path d="M2.5 4.5h11M4.5 8h7M6.5 11.5h3" />,
  list: <path d="M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.5M2.5 8h.5M2.5 12h.5" />,
  sort: <path d="M5 13V3M2.5 5.5 5 3l2.5 2.5M11 3v10M8.5 10.5 11 13l2.5-2.5" />,
  dl: <path d="M8 2.5v8M4.75 7.5 8 10.75l3.25-3.25M2.5 13.5h11" />,
  cols: <><rect x="2" y="2.5" width="12" height="11" rx="1.5" /><path d="M6 2.5v11M10 2.5v11" /></>,
  sliders: <><path d="M2 4.5h12M2 8h12M2 11.5h12" /><circle cx="10.5" cy="4.5" r="1.5" fill="var(--knob, #fff)" /><circle cx="5" cy="8" r="1.5" fill="var(--knob, #fff)" /><circle cx="9.5" cy="11.5" r="1.5" fill="var(--knob, #fff)" /></>,
  bookmark: <path d="M4.5 2.5h7v11L8 10.75 4.5 13.5z" />,
  receipt: <path d="M3.5 2h9v12l-1.5-1-1.5 1-1.5-1-1.5 1-1.5-1-1.5 1zM6 5.5h4M6 8h4M6 10.5h2.5" />,
  plus: <path d="M8 3v10M3 8h10" />,
  // Attio record set
  grid: <><rect x="2.5" y="2.5" width="4.25" height="4.25" rx="1" /><rect x="9.25" y="2.5" width="4.25" height="4.25" rx="1" /><rect x="2.5" y="9.25" width="4.25" height="4.25" rx="1" /><rect x="9.25" y="9.25" width="4.25" height="4.25" rx="1" /></>,
  pulse: <path d="M1.5 8.5h3l1.5-4 3 8 1.5-4h4" />,
  doc: <path d="M4 1.75h5.5l3 3v9.5H4zM9.5 1.75v3h3M6 8.5h4.5M6 11h4.5" />,
  bill: <><rect x="2.5" y="2" width="11" height="12" rx="1.5" /><path d="M5 5.5h6M5 8h6M5 10.5h3.5" /></>,
  lens: <><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></>,
  tray: <path d="M8 2.5v7M5.25 6.75 8 9.5l2.75-2.75M2.5 9.5v3.5h11V9.5" />,
  person: <><circle cx="8" cy="5.5" r="2.75" /><path d="M2.75 13.5c.6-2.4 2.7-4 5.25-4s4.65 1.6 5.25 4" /></>,
  bank: <path d="M2 6 8 2.75 14 6zM3.5 7.5v4.5M6.5 7.5v4.5M9.5 7.5v4.5M12.5 7.5v4.5M2 13.5h12" />,
  calendar: <><rect x="2.25" y="3" width="11.5" height="10.75" rx="1.5" /><path d="M2.25 6.5h11.5M5.5 1.75v2.5M10.5 1.75v2.5" /></>,
  coins: <><ellipse cx="8" cy="4.5" rx="5" ry="2" /><path d="M3 4.5v3.5c0 1.1 2.2 2 5 2s5-.9 5-2V4.5M3 8v3.5c0 1.1 2.2 2 5 2s5-.9 5-2V8" /></>,
  at: <><circle cx="8" cy="8" r="2.5" /><path d="M10.5 8v1a2 2 0 0 0 4 0V8A6.5 6.5 0 1 0 12 13.2" /></>,
  tag: <path d="M2.5 2.5h5.25l6 6-5.25 5.25-6-6zM5.25 5.25v.1" />,
  clock: <><circle cx="8" cy="8" r="5.75" /><path d="M8 4.75V8l2 1.5" /></>,
  idcard: <><rect x="1.75" y="3" width="12.5" height="10" rx="1.5" /><circle cx="5.75" cy="7.25" r="1.5" /><path d="M3.5 11c.4-1.1 1.2-1.6 2.25-1.6S7.6 9.9 8 11M9.5 6.5h3M9.5 9h3" /></>,
  pencil: <path d="M10.5 2.75 13.25 5.5 5.5 13.25H2.75V10.5z" />,
};

export type RIcon = keyof typeof P;

export const RI = ({ name, className = '' }: { name: RIcon; className?: string }): ReactNode => (
  <svg className={`ri ${className}`} viewBox="0 0 16 16" aria-hidden="true">{P[name]}</svg>
);
