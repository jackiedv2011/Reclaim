import { displayMinorUnits, formatMinor } from '@/lib/currency';
// Money and date formatting. Amounts are cents; minus is U+2212 (principle 5).
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** An amount in integer minor units, in its own currency ("$1,200.00", "CA$100.00", "¥12,000", "KWD 1.234").
 *  The currency is required: an amount whose currency isn't established says so, and never gets a "$". */
export function money(minor: number, currency: string): string {
  return formatMinor(minor, currency);
}

/** A chart gridline label: "$1.5k" / "$400" for USD (as before), and the currency's own compact form otherwise
 *  ("¥12K", "CA$1.5K"); never a bare "$" on money that isn't dollars. */
export function moneyAxis(minor: number, currency: string): string {
  if (currency === 'USD') return minor >= 100000 ? `$${minor / 100000}k` : `$${minor / 100}`;
  const major = minor / 10 ** displayMinorUnits(currency);
  try { return new Intl.NumberFormat('en-US', { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(major); }
  catch { return `${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(major)} ${currency}`; }
}

/** An amount for a CSV cell: a plain number in its currency's own decimals (JPY 12000, KWD 1.234), to sit beside a
 *  Currency column. */
export const csvAmount = (minor: number, currency: string) => {
  const digits = displayMinorUnits(currency);
  return (minor / 10 ** digits).toFixed(digits);
};

/** '2026-11-13' -> 'Nov 13' */
export const day = (iso: string) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;

export const MONTH_LABELS = MONTHS;

// Imported text (vendor names, bills) could start a spreadsheet formula, so such cells get a leading ' (negative amounts stay numbers).
export const csvCell = (v: string | number) => {
  const s = typeof v === 'string' && /^[=+@\t\r]|^-(?!\d)/.test(v) ? `'${v}` : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Downloads rows (header first) as a CSV file, client-side. */
export function downloadCsv(name: string, rows: (string | number)[][]) {
  const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(csvCell).join(',')).join('\n')], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
}
