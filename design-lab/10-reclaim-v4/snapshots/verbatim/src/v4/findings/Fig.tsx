// Mercury money in Inter: tabular figures (Inter has tnum), cents raised at .73em with their tops aligned (mercury/01,
// 02). `flat` keeps the cents on the line, as 01's summary strip does.
import { money } from '../../format';

export function Fig({ cents, flat = false, className = '' }: { cents: number; flat?: boolean; className?: string }) {
  const s = money(cents);
  if (flat) return <span className={`mf-fig ${className}`}>{s}</span>;
  const dot = s.lastIndexOf('.');
  return <span className={`mf-fig ${className}`}>{s.slice(0, dot)}<sup>{s.slice(dot)}</sup></span>;
}

/** Masked numbers ("Operating ••4410"): Mercury spaces the two bullets wider than the font does. */
export const Masked = ({ text }: { text: string }) => {
  const i = text.indexOf('••');
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<span className="bl">••</span>{text.slice(i + 2)}</>;
};
