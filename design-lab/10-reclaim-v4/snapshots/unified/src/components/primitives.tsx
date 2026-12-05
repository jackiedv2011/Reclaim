// Shared pieces drawn with the system classes in styles/system.css (SYSTEM.md "Components").
import { useEffect, useSyncExternalStore, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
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
export const Avatar = ({ initials, size = 'sm' }: { initials: string; size?: 'sm' | 'lg' }) => (
  <span className={`avatar ${size === 'lg' ? 'lg' : ''}`} aria-hidden="true">{initials}</span>
);

/** Old name for Avatar; `mono` stays for screen sheets that still size it. */
export const Monogram = ({ initials, size = 'sm' }: { initials: string; size?: 'sm' | 'lg' }) => (
  <span className={`avatar mono ${size === 'lg' ? 'lg' : ''}`} aria-hidden="true">{initials}</span>
);

/** Money. Cents are raised (--cents, --cents-raise); `raised` is kept for callers and changes nothing. */
export function Amount({ cents, className = '' }: { cents: number; raised?: boolean; className?: string }) {
  const s = money(cents);
  const dot = s.lastIndexOf('.');
  return (
    <span className={`amt ${className}`}>
      {s.slice(0, dot)}
      <span className="cents">{s.slice(dot)}</span>
    </span>
  );
}

/** A money string from the data ("$2,180.00", "−$40.00") drawn as <Amount>; any other text as it is. */
export function MoneyText({ text }: { text: string }) {
  const cents = parseMoney(text);
  return cents === undefined ? <>{text}</> : <Amount cents={cents} />;
}

/** "$2,180.00" → 218000, "−$40.05" → −4005; anything else → undefined. */
export function parseMoney(text: string): number | undefined {
  const m = /^(−?)\$([\d,]+)\.(\d\d)$/.exec(text);
  if (!m) return undefined;
  const cents = Number(m[2].replace(/,/g, '')) * 100 + Number(m[3]);
  return m[1] ? -cents : cents;
}
console.assert(parseMoney('$2,180.00') === 218000 && parseMoney('−$40.05') === -4005 && parseMoney('43 of 44') === undefined
  && money(parseMoney('$9,950.00')!) === '$9,950.00', 'parseMoney');

/** Prose with money in it ("…paid $6,800.00 twice"): each amount drawn as <Amount>, the words as they are. */
export const WithAmounts = ({ text }: { text: string }) => (
  <>{text.split(/(−?\$[\d,]+\.\d\d)/).map((part, i) => (i % 2 ? <MoneyText key={i} text={part} /> : part))}</>
);

/** Placeholder brand mark (no final logo yet). */
export const BrandMark = ({ small = false }: { small?: boolean }) => (
  <span className={`mark ${small ? 'small' : ''}`} aria-hidden="true">
    <svg viewBox="0 0 24 24"><path d="M15.5 8.5a5 5 0 1 0 0 7" fill="none" stroke="var(--on-accent)" strokeWidth="2.25" strokeLinecap="round" /></svg>
  </span>
);
