// Money and date formatting. Amounts are cents; minus is U+2212 (principle 5).
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function money(cents: number): string {
  const abs = Math.abs(cents);
  const s = `$${Math.floor(abs / 100).toLocaleString('en-US')}.${String(abs % 100).padStart(2, '0')}`;
  return cents < 0 ? `−${s}` : s;
}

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
