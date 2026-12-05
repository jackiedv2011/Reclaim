// Small shared pieces: buttons, keycaps, tags, monograms, money. Styles in styles/base.css.
import { useEffect, useSyncExternalStore, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { money } from '../format';
import { Icon, type IconName } from './Icon';

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** primary = the one green action in view; outline = default; text = no border. */
  kind?: 'primary' | 'outline' | 'text';
  size?: 'sm' | 'md' | 'lg' | 'xs';
  keyHint?: string;
  /** false: this primary yields to any other primary in view (Ask's proposals). */
  register?: boolean;
};

/* Green is the one primary in view (principle 4). Mounted primaries register here, so a panel can step back. */
let primaries = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
/** True while another primary button is on screen. */
export const useOtherPrimaryInView = () => useSyncExternalStore(subscribe, () => primaries > 0);

export function Button({ kind = 'outline', size = 'md', keyHint, register = true, className = '', children, ...rest }: BtnProps) {
  const counts = kind === 'primary' && register;
  useEffect(() => {
    if (!counts) return;
    primaries++; emit();
    return () => { primaries--; emit(); };
  }, [counts]);
  return (
    <button type="button" className={`btn ${kind} ${size} ${className}`} {...rest}>
      {children}
      {keyHint && <Kbd>{keyHint}</Kbd>}
    </button>
  );
}

export function IconButton({ icon, label, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string }) {
  return (
    <button type="button" className={`ibtn ${className}`} aria-label={label} title={label} {...rest}>
      <Icon name={icon} />
    </button>
  );
}

/** Key hint: plain grey text after the label, never a boxed keycap (amendment 9). */
export const Kbd = ({ children }: { children: ReactNode }) => <span className="khint">{children}</span>;

export const Tag = ({ tone, children }: { tone: 'risk' | 'caution' | 'info' | 'neutral'; children: ReactNode }) => (
  <span className={`tag ${tone}`}>{children}</span>
);

export const Monogram = ({ initials, size = 'sm' }: { initials: string; size?: 'sm' | 'lg' }) => (
  <span className={`mono ${size}`} aria-hidden="true">{initials}</span>
);

/** Money. `raised` sets cents at 0.7em, only for figures at 20 px and above (principle 5). */
export function Amount({ cents, raised = false, className = '' }: { cents: number; raised?: boolean; className?: string }) {
  const s = money(cents);
  if (!raised) return <span className={`amt ${className}`}>{s}</span>;
  const dot = s.lastIndexOf('.');
  return (
    <span className={`amt ${className}`}>
      {s.slice(0, dot)}
      <span className="cents">{s.slice(dot)}</span>
    </span>
  );
}

/** Placeholder brand mark (no final logo yet). */
export const BrandMark = ({ small = false }: { small?: boolean }) => (
  <span className={`mark ${small ? 'small' : ''}`} aria-hidden="true">
    <svg viewBox="0 0 24 24"><path d="M15.5 8.5a5 5 0 1 0 0 7" fill="none" stroke="var(--on-accent)" strokeWidth="2.25" strokeLinecap="round" /></svg>
  </span>
);
