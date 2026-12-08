// Shared pieces drawn with the system classes in styles/system.css (SYSTEM.md "Components").
import { useEffect, useId, useState, useSyncExternalStore, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { money } from '../format';
import { Icon, type IconName } from './Icon';

export type ButtonKind = 'primary' | 'secondary' | 'ghost' | 'danger' | 'icon';
/** Old kinds, still accepted: outline → secondary, text → ghost (the old class stays too, for screen sheets). */
type LegacyKind = 'outline' | 'text';
const KIND: Record<ButtonKind | LegacyKind, ButtonKind> = {
  primary: 'primary', secondary: 'secondary', ghost: 'ghost', danger: 'danger', icon: 'icon', outline: 'secondary', text: 'ghost',
};

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  kind?: ButtonKind | LegacyKind;
  /** Every button is 32 (SYSTEM.md); sm/md/xs only stay as class hooks. lg = the 44 phone full-width button. */
  size?: 'sm' | 'md' | 'lg' | 'xs';
  keyHint?: string;
  /** false: this primary yields to any other primary in view (Ask's proposals). */
  register?: boolean;
};

/* One primary per view. Mounted primaries register here, so a panel can step back. */
let primaries = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
/** True while another primary button is on screen. */
export const useOtherPrimaryInView = () => useSyncExternalStore(subscribe, () => primaries > 0);

export function Button({ kind = 'secondary', size = 'md', keyHint, register = true, className = '', children, ...rest }: BtnProps) {
  const k = KIND[kind];
  const counts = k === 'primary' && register;
  useEffect(() => {
    if (!counts) return;
    primaries++; emit();
    return () => { primaries--; emit(); };
  }, [counts]);
  return (
    <button type="button" className={`btn ${k} ${kind === k ? '' : kind} ${size} ${className}`} {...rest}>
      {children}
      {keyHint && <Kbd>{keyHint}</Kbd>}
    </button>
  );
}

/** A 32 circle, ghost. `ibtn` stays for screen sheets that still size it. */
export function IconButton({ icon, label, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string }) {
  return (
    <button type="button" className={`btn icon ibtn ${className}`} aria-label={label} title={label} {...rest}>
      <Icon name={icon} />
    </button>
  );
}

/** Key hint: the small keycap. */
export const Kbd = ({ children }: { children: ReactNode }) => <span className="khint">{children}</span>;

export type TagTone = 'risk' | 'caution' | 'positive' | 'neutral';
/** Status tag: plain text, no icons. Old tone `info` → neutral. */
export const Tag = ({ tone = 'neutral', children }: { tone?: TagTone | 'info'; children: ReactNode }) => (
  <span className={`tag ${tone === 'info' ? 'neutral' : tone}`}>{children}</span>
);

/** Filter or picker chip: optional leading icon, trailing ⌄; `on` = applied. */
export function Chip({ icon, on = false, caret = true, className = '', children, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { icon?: IconName; on?: boolean; caret?: boolean }) {
  return (
    <button type="button" className={`chip ${on ? 'on' : ''} ${className}`} aria-pressed={on} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
      {caret && <Icon name="chevD" className="chip-caret" />}
    </button>
  );
}

export type TabItem = { id: string; label: ReactNode; count?: number; href?: string };
/** Pill tabs. Links when an item has `href`, buttons calling `onSelect` otherwise. */
export function Tabs({ items, current, onSelect, label, className = '' }:
  { items: TabItem[]; current: string; onSelect?: (id: string) => void; label?: string; className?: string }) {
  return (
    <div className={`tabs ${className}`} role="tablist" aria-label={label}>
      {items.map((t) => {
        const on = t.id === current;
        const inner = <>{t.label}{t.count !== undefined && <span className="ct">{t.count}</span>}</>;
        return t.href
          ? <a key={t.id} href={t.href} role="tab" aria-selected={on}>{inner}</a>
          : <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => onSelect?.(t.id)}>{inner}</button>;
      })}
    </div>
  );
}

/** Card: canvas, --r-card, --ring, 24 padding; heading in --t-heading. */
export const Card = ({ title, children, className = '', ...rest }: HTMLAttributes<HTMLElement> & { title?: ReactNode }) => (
  <section className={`card ${className}`} {...rest}>
    {title && <h2 className="card-title">{title}</h2>}
    {children}
  </section>
);

/** Field rows: label column 120, value, pitch --row. */
export const Fields = ({ rows, className = '' }: { rows: [ReactNode, ReactNode][]; className?: string }) => (
  <dl className={`fields ${className}`}>
    {rows.map(([l, v], i) => <div key={i}><dt>{l}</dt><dd>{v}</dd></div>)}
  </dl>
);

/** Avatar: one look for people and vendors. 24 in rows, 32 (lg) in headers. */
/** People stay grey; a vendor passes its `vendorHue` so it wears the same ledger ink on every screen. */
export const Avatar = ({ initials, size = 'sm', hue }: { initials: string; size?: 'sm' | 'lg'; hue?: Hue }) => (
  <span className={`avatar ${size === 'lg' ? 'lg' : ''} ${hue ? `tinted hue-${hue}` : ''}`} aria-hidden="true">{initials}</span>
);

/** Old name for Avatar; `mono` stays for screen sheets that still size it. */
export const Monogram = ({ initials, size = 'sm', hue }: { initials: string; size?: 'sm' | 'lg'; hue?: Hue }) => (
  <span className={`avatar mono ${size === 'lg' ? 'lg' : ''} ${hue ? `tinted hue-${hue}` : ''}`} aria-hidden="true">{initials}</span>
);

export type Hue = 'clay' | 'ochre' | 'plum' | 'slate' | 'green' | 'risk';
const VENDOR_HUES: Hue[] = ['slate', 'plum', 'ochre', 'clay'];
/** A vendor keeps one tint wherever it appears: picked from its id, so it never changes between screens. */
// shortcut: multiplier 46 picked so Home's four open vendors get four different inks; with real vendors, store a hue per vendor.
/** One meaning per ink (SYSTEM.md, Ledger inks): a finding by its track, a pattern by its kind. */
export const trackHue = (f: { track: string; risk?: unknown }): Hue => f.risk || f.track === 'Risk' ? 'risk' : f.track === 'Prevention' ? 'ochre' : 'clay';
export const LEAK_HUE: Record<string, Hue> = { 'Price creep': 'plum', 'Missed discounts': 'ochre', 'Unusual amount': 'clay', 'Changed vendor': 'risk', 'Bank details changed': 'risk', Concentration: 'slate', 'Duplicate risk': 'clay', 'Discount window missed': 'ochre', 'Discounts not taken': 'ochre' };
export const vendorHue = (id: string): Hue => VENDOR_HUES[[...id].reduce((a, c) => (a * 46 + c.charCodeAt(0)) % 1000003, 0) % VENDOR_HUES.length];

/** Money, in its own currency (required: there is no default). The minor units sit on the baseline (--cents, --cents-raise);
 *  `raised` is kept for callers and changes nothing. A zero-decimal currency (JPY) has no minor units. */
export function Amount({ cents, currency, className = '' }: { cents: number; currency: string; raised?: boolean; className?: string }) {
  const s = money(cents, currency);
  const m = /^(.*?\d)(\.\d+)(.*)$/.exec(s);
  return (
    <span className={`amt ${className}`}>
      {m ? <>{m[1]}<span className="cents">{m[2]}</span>{m[3]}</> : s}
    </span>
  );
}

/** Amount that counts up to its value on arrival and to any new value after (Apple's counters: expo-out, ~1.1 s).
 *  Home's headline figures only; tables keep plain <Amount>. */
export function CountAmount({ cents, currency, className }: { cents: number; currency: string; className?: string }) {
  const [shown, setShown] = useState(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? cents : 0));
  useEffect(() => {
    const from = shown, t0 = performance.now() + 180, dur = 1100;
    if (from === cents) return;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / dur));
      setShown(Math.round(from + (cents - from) * (1 - Math.pow(2, -10 * p)) / (1 - Math.pow(2, -10))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cents]); // eslint-disable-line react-hooks/exhaustive-deps -- counts from wherever it is now
  return <Amount cents={shown} currency={currency} className={className} />;
}

/** A USD money string from the data ("$2,180.00", "−$40.00") drawn as <Amount>; any other text (other currencies
 *  included, already formatted in their own currency) as it is. */
export function MoneyText({ text }: { text: string }) {
  const cents = parseMoney(text);
  return cents === undefined ? <>{text}</> : <Amount cents={cents} currency="USD" />;
}

/** "$2,180.00" → 218000, "−$40.05" → −4005; anything else → undefined. */
export function parseMoney(text: string): number | undefined {
  const m = /^(−?)\$([\d,]+)\.(\d\d)$/.exec(text);
  if (!m) return undefined;
  const cents = Number(m[2].replace(/,/g, '')) * 100 + Number(m[3]);
  return m[1] ? -cents : cents;
}
console.assert(parseMoney('$2,180.00') === 218000 && parseMoney('−$40.05') === -4005 && parseMoney('43 of 44') === undefined
  && money(parseMoney('$9,950.00')!, 'USD') === '$9,950.00', 'parseMoney');

/** Prose with money in it ("…paid $6,800.00 twice"): each amount drawn as <Amount>, the words as they are. */
export const WithAmounts = ({ text }: { text: string }) => (
  <>{text.split(/(−?\$[\d,]+\.\d\d)/).map((part, i) => (i % 2 ? <MoneyText key={i} text={part} /> : part))}</>
);

/** Placeholder brand mark (no final logo yet). */
/** The Reclaim mark from the landing page (landing-site/assets/favicon.svg): three stacked ledger slabs, the R cut
 *  through the top, the recovered layer in green. Ink slabs follow currentColor. */
export const BrandMark = ({ size = 24, word = false }: { size?: number; small?: boolean; word?: boolean }) => {
  // One mask id per mark: the mark appears more than once on some screens (Q13, duplicate id).
  const mask = `brand-r-${useId().replace(/[^\w-]/g, '')}`;
  return (
  <span className="brand" aria-label={word ? undefined : 'Reclaim'}>
    <svg className="brand-mark" viewBox="7 7 106 98" width={size} height={Math.round(size * 98 / 106)} aria-hidden="true">
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120"><rect width="120" height="120" fill="#fff" /><path transform="matrix(.5 -.25 .5 .25 10 35)" d="M29 80V22h22a15.5 15.5 0 0 1 0 31H29m20 0 22 27" fill="none" stroke="#000" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" /></mask>
      <g strokeWidth="5" strokeLinejoin="round" mask={`url(#${mask})`}>
        <path d="M10 35 60 10l50 25-50 25Z" fill="currentColor" stroke="currentColor" />
        <path d="M10 45 60 70l50-25v4L60 74 10 49Z" fill="currentColor" stroke="currentColor" />
        <path d="M10 59 60 84l50-25v4L60 88 10 63Z" fill="#00E487" stroke="#00E487" />
        <path d="M10 73 60 98l50-25v4L60 102 10 77Z" fill="currentColor" stroke="currentColor" />
      </g>
    </svg>
    {word && <span className="brand-word">Reclaim</span>}
  </span>
  );
};
