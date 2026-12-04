// The one icon set (SYSTEM.md §9): 16 px on a 16 grid, 1.5 stroke in currentColor, round caps and joins (.i in
// system.css). One drawing per meaning. Merged from the five V4 modules; the old names live on as ALIAS entries so
// every caller keeps compiling. Prefer the canonical name (a DRAW key) in new code.
import type { CSSProperties, ReactNode } from 'react';

const dot = (cx: number, cy: number) => <circle cx={cx} cy={cy} r="1.1" fill="currentColor" stroke="none" />;

const DRAW = {
  // places (the nav set, Mercury 24 shapes)
  home: <path d="M2.5 7 8 2.5 13.5 7v6.5h-3.5v-4h-4v4H2.5z" />,
  list: <path d="M2.5 4h.5M2.5 8h.5M2.5 12h.5M5.5 4h8M5.5 8h8M5.5 12h8" />,
  swap: <path d="M3 5.5h10l-2.5-2.5M13 10.5H3l2.5 2.5" />,
  checkCircle: <><circle cx="8" cy="8" r="5.5" /><path d="m5.75 8.1 1.6 1.6 2.9-3.1" /></>,
  bank: <path d="M2 6 8 2.5 14 6zM3.5 6.5v5M6.5 6.5v5M9.5 6.5v5M12.5 6.5v5M2 13.5h12" />,
  card: <><rect x="2" y="3.5" width="12" height="9" rx="1.5" /><path d="M2 6.5h12M4 10h3" /></>,
  chart: <path d="M2.5 2.5v11h11M4.5 10.5l3-3.5 2 2 3.5-4" />,
  gear: <><circle cx="8" cy="8" r="2" /><path d="M8 1.75l1.15 1.5 1.85-.45.45 1.85 1.5 1.15-.8 1.7.8 1.7-1.5 1.15-.45 1.85-1.85-.45L8 14.25l-1.15-1.5-1.85.45-.45-1.85-1.5-1.15.8-1.7-.8-1.7 1.5-1.15.45-1.85 1.85.45z" /></>,
  prompt: <path d="M2.5 4.5 6 8l-3.5 3.5M8 12h5.5" />,
  // controls
  search: <><circle cx="7" cy="7" r="4.75" /><path d="m10.5 10.5 3 3" /></>,
  bell: <path d="M3.5 11V7.25a4.5 4.5 0 0 1 9 0V11l1 1.25h-11zM6.75 14.25h2.5" />,
  eye: <><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" /><circle cx="8" cy="8" r="2" /></>,
  eyeOff: <><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" /><circle cx="8" cy="8" r="2" /><path d="M2.5 2 13.5 14" /></>,
  kebab: <>{dot(8, 3.5)}{dot(8, 8)}{dot(8, 12.5)}</>,
  more: <>{dot(3.5, 8)}{dot(8, 8)}{dot(12.5, 8)}</>,
  info: <><circle cx="8" cy="8" r="5.75" /><path d="M8 7.25V11M8 5v.01" /></>,
  help: <><circle cx="8" cy="8" r="5.75" /><path d="M6.3 6.3a1.8 1.8 0 0 1 3.5.6c0 1.2-1.8 1.5-1.8 2.6M8 11.4v.01" /></>,
  chevU: <path d="m4.5 9.75 3.5-3.5 3.5 3.5" />,
  chevD: <path d="m4.5 6.25 3.5 3.5 3.5-3.5" />,
  chevR: <path d="m6.25 4.5 3.5 3.5-3.5 3.5" />,
  chevL: <path d="m9.75 4.5-3.5 3.5 3.5 3.5" />,
  updown: <path d="m5 6 3-3 3 3M5 10l3 3 3-3" />,
  sort: <path d="M5 13V3M2.5 5.5 5 3l2.5 2.5M11 3v10M8.5 10.5 11 13l2.5-2.5" />,
  arrowU: <path d="M8 13V3M4 7l4-4 4 4" />,
  arrowD: <path d="M8 3v10M4 9l4 4 4-4" />,
  arrowR: <path d="M3 8h10M9 4l4 4-4 4" />,
  arrowL: <path d="M13 8H3M7 4 3 8l4 4" />,
  arrowUR: <path d="M5 11 11 5M6.5 5H11v4.5" />,
  ext: <path d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5M12 9.5v3a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3" />,
  expand: <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" />,
  collapse: <path d="M13.5 6.5h-4v-4M2.5 9.5h4v4M9.5 6.5 14 2M6.5 9.5 2 14" />,
  x: <path d="m4 4 8 8M12 4l-8 8" />,
  plus: <path d="M8 3v10M3 8h10" />,
  check: <path d="m3.5 8.5 3 3 6-7" />,
  ban: <><circle cx="8" cy="8" r="5.75" /><path d="m3.95 12.05 8.1-8.1" /></>,
  filter: <path d="M2.5 4.5h11M4.5 8h7M6.5 11.5h3" />,
  sliders: <><path d="M2 4.5h12M2 8h12M2 11.5h12" /><circle cx="10.5" cy="4.5" r="1.5" fill="var(--canvas)" /><circle cx="5" cy="8" r="1.5" fill="var(--canvas)" /><circle cx="9.5" cy="11.5" r="1.5" fill="var(--canvas)" /></>,
  columns: <><rect x="2" y="2.5" width="12" height="11" rx="1.5" /><path d="M6 2.5v11M10 2.5v11" /></>,
  grid: <><rect x="2.5" y="2.5" width="4.25" height="4.25" rx="1" /><rect x="9.25" y="2.5" width="4.25" height="4.25" rx="1" /><rect x="2.5" y="9.25" width="4.25" height="4.25" rx="1" /><rect x="9.25" y="9.25" width="4.25" height="4.25" rx="1" /></>,
  panel: <><rect x="2.5" y="3" width="11" height="10" rx="2" /><path d="M9.5 3v10" /></>,
  layers: <path d="m8 3 5 2.5L8 8 3 5.5zM3 8.25 8 10.75l5-2.5M3 11 8 13.5l5-2.5" />,
  ret: <path d="M4 3v5.5a2 2 0 0 0 2 2h7M10 8l3 2.5-3 2.5" />,
  refresh: <path d="M13.5 6.5A5.5 5.5 0 0 0 3.2 5M2.5 9.5a5.5 5.5 0 0 0 10.3 1.5M3 2v3h3M13 14v-3h-3" />,
  download: <path d="M8 2.5v8M4.75 7.5 8 10.75l3.25-3.25M2.5 13.5h11" />,
  inbox: <path d="M8 2.5v7M5.25 6.75 8 9.5l2.75-2.75M2.5 9.5v3.5h11V9.5" />,
  copy: <><rect x="5.5" y="5.5" width="8" height="8" rx="1.5" /><path d="M10.5 5.5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" /></>,
  link: <path d="M6.5 9.5 9.5 6.5M7 4.5l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1M9 11.5l-1 1A2.5 2.5 0 0 1 4.5 9l1-1" />,
  clip: <path d="M11.5 7.2 7 11.7a2.6 2.6 0 0 1-3.7-3.7l5-5a1.7 1.7 0 0 1 2.4 2.4L5.9 10.2a.8.8 0 0 1-1.1-1.1l4.3-4.3" />,
  pencil: <path d="M10.5 2.75 13.25 5.5 5.5 13.25H2.75V10.5zM9 4.25 11.75 7" />,
  lock: <><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></>,
  // things
  doc: <path d="M4 1.75h5.5l3 3v9.5H4zM9.5 1.75v3h3M6 8.5h4.5M6 11h4.5" />,
  form: <><rect x="2.5" y="2" width="11" height="12" rx="1.5" /><path d="M5 5.5h6M5 8h6M5 10.5h3.5" /></>,
  receipt: <path d="M3.5 2h9v12l-1.5-1-1.5 1-1.5-1-1.5 1-1.5-1-1.5 1zM6 5.5h4M6 8h4M6 10.5h2.5" />,
  cheque: <><rect x="1.75" y="3.5" width="12.5" height="9" rx="1.5" /><path d="M4 7h4.5M4 10h2.5M10 10h2.5" /></>,
  transfer: <path d="M13.5 2.5 2.5 7l4.75 1.75L9 13.5zM7.25 8.75 13.5 2.5" />,
  coins: <><ellipse cx="8" cy="4.5" rx="5" ry="2" /><path d="M3 4.5v3.5c0 1.1 2.2 2 5 2s5-.9 5-2V4.5M3 8v3.5c0 1.1 2.2 2 5 2s5-.9 5-2V8" /></>,
  calendar: <><rect x="2.25" y="3" width="11.5" height="10.75" rx="1.5" /><path d="M2.25 6.5h11.5M5.5 1.75v2.5M10.5 1.75v2.5" /></>,
  clock: <><circle cx="8" cy="8" r="5.75" /><path d="M8 4.75V8l2 1.5" /></>,
  bookmark: <path d="M4.5 2.5h7v11L8 10.75 4.5 13.5z" />,
  pin: <path d="M8 14s4.5-4.25 4.5-7.75a4.5 4.5 0 0 0-9 0C3.5 9.75 8 14 8 14zM8 7.75v-.01" />,
  tag: <><path d="M2.5 2.5h5l6 6-5 5-6-6z" /><circle cx="5.25" cy="5.25" r=".75" /></>,
  star: <path d="m8 2.75 1.6 3.3 3.6.5-2.6 2.5.6 3.6L8 10.95 4.8 12.65l.6-3.6-2.6-2.5 3.6-.5z" />,
  diamond: <path d="M8 2.5 13.5 8 8 13.5 2.5 8z" />,
  sparkle: <path d="M6.5 2.5c.5 2.6 1.4 3.5 4 4-2.6.5-3.5 1.4-4 4-.5-2.6-1.4-3.5-4-4 2.6-.5 3.5-1.4 4-4zM12 1.5v3M10.5 3h3M12.5 10v3M11 11.5h3" />,
  pulse: <path d="M1.5 8.5h3l1.5-4 3 8 1.5-4h4" />,
  database: <><ellipse cx="8" cy="3.75" rx="5.5" ry="2" /><path d="M2.5 3.75v8.5c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2v-8.5M2.5 8c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2" /></>,
  task: <><rect x="2" y="2" width="12" height="9" rx="1.5" /><path d="m5.5 6.5 1.75 1.75 3.25-3.25M2 14h12" /></>,
  mail: <><rect x="2" y="3.5" width="12" height="9" rx="1.5" /><path d="m2.5 4.5 5.5 4 5.5-4" /></>,
  chat: <path d="M8 2.5c3.3 0 5.5 2 5.5 4.75S11.3 12 8 12c-.7 0-1.4-.1-2-.3L3 13l.8-2.4C3 9.7 2.5 8.6 2.5 7.25 2.5 4.5 4.7 2.5 8 2.5z" />,
  emoji: <><circle cx="8" cy="8" r="5.75" /><path d="M6 9.5c1 1 3 1 4 0M6.25 6.5h.01M9.75 6.5h.01" /></>,
  thumbUp: <path d="M2 7h2.5v6.5H2zM4.5 7l2.75-4.75c1.25 0 1.75.9 1.5 2L8.4 6h3.6c.9 0 1.5.8 1.3 1.7l-1.1 4.6a1.5 1.5 0 0 1-1.5 1.2H4.5" />,
  thumbDown: <path d="M2 2.5h2.5V9H2zM4.5 9l2.75 4.75c1.25 0 1.75-.9 1.5-2L8.4 10h3.6c.9 0 1.5-.8 1.3-1.7l-1.1-4.6a1.5 1.5 0 0 0-1.5-1.2H4.5" />,
  person: <><circle cx="8" cy="5.5" r="2.75" /><path d="M2.75 13.5c.6-2.4 2.7-4 5.25-4s4.65 1.6 5.25 4" /></>,
  team: <><rect x="2" y="2" width="12" height="12" rx="2" /><circle cx="8" cy="7" r="2" /><path d="M4.5 12.5c.6-1.7 2-2.5 3.5-2.5s2.9.8 3.5 2.5" /></>,
  idcard: <><rect x="1.75" y="3" width="12.5" height="10" rx="1.5" /><circle cx="5.75" cy="7.25" r="1.5" /><path d="M3.5 11c.4-1.1 1.2-1.6 2.25-1.6S7.6 9.9 8 11M9.5 6.5h3M9.5 9h3" /></>,
  at: <><circle cx="8" cy="8" r="2.5" /><path d="M10.5 8v1a2 2 0 0 0 4 0V8A6.5 6.5 0 1 0 12 13.2" /></>,
  globe: <><circle cx="8" cy="8" r="5.75" /><ellipse cx="8" cy="8" rx="2.5" ry="5.75" /><path d="M2.25 8h11.5" /></>,
  entity: <><circle cx="8" cy="3.75" r="1.75" /><circle cx="4.25" cy="11.75" r="1.75" /><circle cx="11.75" cy="11.75" r="1.75" /><path d="M8 5.5v2.75M5.25 10.25 8 8.25l2.75 2" /></>,
  store: <path d="M2.5 3h11v3h-11zM3 6v7.5h10V6M6.25 13.5V9.5h3.5v4" />,
  shield: <><path d="M8 1.75l5.25 2v4c0 3.1-2.2 5.3-5.25 6.4-3.05-1.1-5.25-3.3-5.25-6.4v-4z" /><path d="m5.75 8 1.6 1.6 2.9-3" /></>,
  agent: <><path d="M13 8.5v-5A1.5 1.5 0 0 0 11.5 2h-8A1.5 1.5 0 0 0 2 3.5v8A1.5 1.5 0 0 0 3.5 13H8" /><path d="m8.5 7.5 5.5 2-2.5 1-1 2.5z" /></>,
  sun: <><circle cx="8" cy="8" r="2.75" /><path d="M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1.05 1.05M11.35 11.35l1.05 1.05M3.6 12.4l1.05-1.05M11.35 4.65l1.05-1.05" /></>,
  hand: <path d="M5 8V3.5a1 1 0 0 1 2 0V7V2.5a1 1 0 0 1 2 0V7V3.5a1 1 0 0 1 2 0V9c0 3-1.8 5-4.5 5-1.8 0-2.8-.8-3.8-2.3L1.8 9a1 1 0 0 1 1.7-1z" />,
} satisfies Record<string, ReactNode>;

/** Old names (from Icon, MIcon, records/icons, recoveries/icons, ai/icons) → the one drawing for that meaning. */
const ALIAS = {
  findings: 'list', rows: 'list', recoveries: 'swap', retry: 'swap', approvals: 'checkCircle', status: 'checkCircle',
  vendors: 'bank', payments: 'card', insights: 'chart', bars: 'chart', settings: 'gear', ask: 'prompt', term: 'prompt',
  lens: 'search', up: 'chevU', down: 'chevD', caret: 'chevD', chev: 'chevR', next: 'chevR', back: 'chevL',
  send: 'arrowU', arrup: 'arrowU', trend: 'arrowUR', dl: 'download', tray: 'inbox', bill: 'form', bm: 'bookmark',
  cal: 'calendar', db: 'database', bubble: 'chat', comment: 'chat', user: 'person', display: 'sliders', cols: 'columns',
  dots: 'more', add: 'plus', sync: 'refresh', spark: 'sparkle', star6: 'sparkle', thup: 'thumbUp', thdn: 'thumbDown',
} as const satisfies Record<string, keyof typeof DRAW>;

export type IconDrawing = keyof typeof DRAW;
export type IconName = IconDrawing | keyof typeof ALIAS;
export const ICON_DRAWINGS = Object.keys(DRAW) as IconDrawing[];
export const ICON_ALIASES: Readonly<Record<string, IconDrawing>> = ALIAS;

/** The drawing a name resolves to (undefined for an unknown name). */
export const iconDrawing = (name: string): IconDrawing | undefined =>
  name in DRAW ? (name as IconDrawing) : (ALIAS as Record<string, IconDrawing>)[name];

/** `viewBox` crops the 16 grid; only the MIcon adapter uses it, to keep old tight-box sizes until Findings migrates. */
export function Icon({ name, className = '', size, viewBox = '0 0 16 16' }: { name: IconName; className?: string; size?: number; viewBox?: string }) {
  const d = iconDrawing(name);
  const style: CSSProperties | undefined = size ? { width: size, height: size } : undefined;
  return <svg className={`i ${className}`} viewBox={viewBox} style={style} aria-hidden="true">{d && DRAW[d]}</svg>;
}
