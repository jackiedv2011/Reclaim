// Hand-drawn stroke icons for builder E's screens (Ask panel, #/ask, #/insights, #/settings). Equivalent strokes of
// the references' icons, redrawn by Phase 4 (04-coded-recreations); not the products' own icon files.
// `vb` is the drawing grid: Attio and Mercury draw on 12, Linear and Perplexity on 16.
import type { ReactNode } from 'react';

const P: Record<string, [number, ReactNode]> = {
  /* Attio 27 (12 grid) */
  plus: [12, <path d="M6 1.5v9M1.5 6h9" />],
  x: [12, <path d="m2 2 8 8M10 2l-8 8" />],
  expand: [12, <path d="M7 1.5h3.5V5M10.5 1.5 6.8 5.2M5 10.5H1.5V7M1.5 10.5l3.7-3.7" />],
  chevr: [12, <path d="m4.8 3.5 2.5 2.5-2.5 2.5" />],
  chevd: [12, <path d="m3.5 4.8 2.5 2.5 2.5-2.5" />],
  ret: [12, <path d="M2.5 1.5v4.2a1.6 1.6 0 0 0 1.6 1.6h6.4M8.2 5l2.3 2.3-2.3 2.3" />],
  copy: [12, <><rect x="3.6" y="3.6" width="7.2" height="7.2" rx="1.5" /><path d="M8.4 3.6V2.4a1.2 1.2 0 0 0-1.2-1.2H2.4a1.2 1.2 0 0 0-1.2 1.2v4.8a1.2 1.2 0 0 0 1.2 1.2h1.2" /></>],
  up: [12, <path d="M3.4 5.2v5.6H1.4V5.2zM3.4 5.2 5.6 1.2c1 0 1.6.7 1.4 1.7L6.7 4.4h3a1 1 0 0 1 1 1.2l-.9 4.2a1.2 1.2 0 0 1-1.2 1H3.4" />],
  down: [12, <g transform="rotate(180 6 6)"><path d="M3.4 5.2v5.6H1.4V5.2zM3.4 5.2 5.6 1.2c1 0 1.6.7 1.4 1.7L6.7 4.4h3a1 1 0 0 1 1 1.2l-.9 4.2a1.2 1.2 0 0 1-1.2 1H3.4" /></g>],
  retry: [12, <path d="M1.5 4.5h8l-2-2M10.5 7.5h-8l2 2" />],
  arrup: [12, <path d="M6 10V2M2.8 5.2 6 2l3.2 3.2" />],
  filter: [12, <><rect x="1" y="1" width="4" height="4" rx="1" /><circle cx="9" cy="9" r="2" /><path d="M3 5v2.2A1.8 1.8 0 0 0 4.8 9H7" /></>],
  store: [12, <><path d="M1.5 4.6 2.4 1.6h7.2l.9 3" /><path d="M1.5 4.6h9v.4a1.5 1.5 0 0 1-3 0 1.5 1.5 0 0 1-3 0 1.5 1.5 0 0 1-3 0z" /><path d="M2.2 6.4v4h7.6v-4" /></>],
  /* Perplexity 05 (16 grid) */
  back: [16, <path d="M14 8H2.5M7 3.5 2.5 8 7 12.5" />],
  add: [16, <path d="M8 1.5v13M1.5 8h13" />],
  db: [16, <><ellipse cx="8" cy="3.5" rx="5.5" ry="2" /><path d="M2.5 3.5v9c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2v-9M2.5 8c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2" /></>],
  lock: [16, <><rect x="3" y="7" width="10" height="7" rx="1.5" /><path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2" /></>],
  send: [16, <path d="M8 14V2.5M3.5 7 8 2.5 12.5 7" />],
  task: [16, <><rect x="1.5" y="1" width="13" height="10" rx="1.5" /><path d="m5 6 2 2 4-4M0.5 14.5h15" /></>],
  thup: [16, <path d="M1.5 7h3v7.5h-3zM4.5 7l3-5.5c1.5 0 2 1 1.7 2.3L8.7 6h3.8c1 0 1.6.9 1.4 1.8l-1.2 5.3a1.6 1.6 0 0 1-1.6 1.3H4.5" />],
  thdn: [16, <path d="M1.5 1.5h3V9h-3zM4.5 9l3 5.5c1.5 0 2-1 1.7-2.3L8.7 10h3.8c1 0 1.6-.9 1.4-1.8l-1.2-5.3a1.6 1.6 0 0 0-1.6-1.3H4.5" />],
  next: [16, <path d="M6 3l5 5-5 5" />],
  pchev: [16, <path d="M3.5 6l4.5 4.5L12.5 6" />],
  arrow: [16, <path d="M3 13 13 3M5.5 3H13v7.5" />],
  /* Linear 36 settings tiles (16 grid) */
  shield: [16, <><path d="M8 1.5l5.5 2v4.3c0 3.3-2.3 5.6-5.5 6.7-3.2-1.1-5.5-3.4-5.5-6.7V3.5z" /><path d="m5.6 8 1.7 1.7 3.2-3.2" /></>],
  search: [16, <><circle cx="7" cy="7" r="4.6" /><path d="M10.5 10.5 14 14" /></>],
  spark: [16, <path d="M8 1.5v13M1.5 8h13M3.4 3.4l9.2 9.2M12.6 3.4l-9.2 9.2" />],
  agent: [16, <><path d="M13 8.5v-5A1.5 1.5 0 0 0 11.5 2h-8A1.5 1.5 0 0 0 2 3.5v8A1.5 1.5 0 0 0 3.5 13H8" /><path d="M8 7l6.5 2.4-2.8 1.2-1.2 2.8z" /></>],
  person: [16, <><circle cx="8" cy="5.5" r="2.5" /><path d="M3 14c.7-2.3 2.6-3.5 5-3.5s4.3 1.2 5 3.5" /></>],
  mail: [16, <><rect x="1.5" y="3" width="13" height="10" rx="2" /><path d="m2 4 6 4.5L14 4" /></>],
  bell: [16, <><path d="M4 11V7a4 4 0 0 1 8 0v4l1.5 1.5h-11z" /><path d="M6.5 14a1.5 1.5 0 0 0 3 0" /></>],
  clock: [16, <><circle cx="8" cy="8" r="6" /><path d="M8 4.5V8l2.5 1.5" /></>],
  card: [16, <><rect x="1.5" y="3" width="13" height="10" rx="2" /><path d="M1.5 6.5h13M4 10h3" /></>],
  team: [16, <><rect x="2" y="2" width="12" height="12" rx="2" /><circle cx="8" cy="7" r="2" /><path d="M4.5 12.5c.6-1.7 2-2.5 3.5-2.5s2.9.8 3.5 2.5" /></>],
  sun: [16, <><circle cx="8" cy="8" r="3" /><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" /></>],
  sync: [16, <path d="M13.5 6.5A5.5 5.5 0 0 0 3.2 5M2.5 9.5a5.5 5.5 0 0 0 10.3 1.5M3 2v3h3M13 14v-3h-3" />],
  doc: [16, <><path d="M4 1.8h5l3.2 3.2v8.7a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V2.3a.5.5 0 0 1 .5-.5z" /><path d="M9 1.8V5h3.2" /></>],
  hand: [16, <path d="M5 8V3.5a1 1 0 0 1 2 0V7V2.5a1 1 0 0 1 2 0V7V3.5a1 1 0 0 1 2 0V9c0 3-1.8 5-4.5 5-1.8 0-2.8-.8-3.8-2.3L1.8 9a1 1 0 0 1 1.7-1z" />],
  chevleft: [16, <path d="M10 3 5 8l5 5" />],
  clip: [16, <path d="M11.5 7.2 7 11.7a2.6 2.6 0 0 1-3.7-3.7l5-5a1.7 1.7 0 0 1 2.4 2.4L5.9 10.2a.8.8 0 0 1-1.1-1.1l4.3-4.3" />],
  form: [16, <><rect x="2.5" y="2" width="11" height="12" rx="1.5" /><path d="M5 5.5h6M5 8h6M5 10.5h3.5" /></>],
  pencil: [16, <><path d="M10.5 2.5l3 3L6 13H3v-3z" /><path d="M9 4l3 3" /></>],
  tag: [16, <><path d="M2.5 2.5h5l6 6-5 5-6-6z" /><circle cx="5.3" cy="5.3" r="1" /></>],
  eye: [16, <><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" /><circle cx="8" cy="8" r="2" /></>],
  help: [16, <><circle cx="8" cy="8" r="6" /><path d="M6.3 6.3a1.8 1.8 0 0 1 3.5.6c0 1.2-1.8 1.5-1.8 2.6" /><path d="M8 11.4v.1" /></>],
  /* Mercury 25 (12 grid) */
  trend: [12, <path d="M2 10 10 2M4 2h6v6" />],
  star6: [12, <path d="M6 .8v10.4M1.5 3.4l9 5.2M1.5 8.6l9-5.2" />],
  term: [12, <path d="M1.5 3 5 6 1.5 9M6.5 10h4" />],
};

export function I({ n, size, className = '' }: { n: keyof typeof P; size?: number; className?: string }) {
  const [vb, d] = P[n];
  return <svg className={`ei ${className}`} viewBox={`0 0 ${vb} ${vb}`} width={size} height={size} aria-hidden="true">{d}</svg>;
}
