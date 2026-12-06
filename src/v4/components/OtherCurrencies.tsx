// Other-currency money behind a USD headline, shown beside it and never added to it (Home, Findings).
import { formatTotals } from '@/lib/currency';
import type { CurrencyAmount } from '../data/sample';

export function OtherCurrencies({ list, className = 'h-other' }: { list: CurrencyAmount[]; className?: string }) {
  if (!list.length) return null;
  return <span className={`${className} t-small ink-3`}>Also {formatTotals(list.map((x) => ({ currency: x.currency, amount: x.amount })))}</span>;
}
