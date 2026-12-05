// Payments ledger and vendor profile data that sample.ts does not carry. Same conventions: integer cents, ISO dates.
// Extra payments fit inside each vendor's monthly totals; with them, Sierra's November ledger adds up to its
// $22,790.00 (9,950.00 + 6,800.00 + 2,060.00 + 2,060.00 + 1,920.00) and its October to $8,512.50.
import { day } from '../format';
import { findings, payments, recoveries, vendors, type Cents, type Finding, type Payment, type Vendor } from './sample';

const OP = 'Operating ••4410';

const extraPayments: Payment[] = [
  { id: '18-4410-2262', date: '2026-11-13', vendorId: 'sierra', method: 'ACH', bill: 'INV-3329', amount: 206000, account: OP },
  { id: '18-4410-2253', date: '2026-11-10', vendorId: 'sierra', method: 'ACH', bill: 'INV-3324', amount: 206000, account: OP },
  { id: '18-4410-2269', date: '2026-11-16', vendorId: 'valley', method: 'ACH', bill: '1046', amount: 38800, account: OP },
  { id: '18-4410-2286', date: '2026-11-23', vendorId: 'valley', method: 'ACH', bill: '1049', amount: 38800, account: OP },
  { id: '18-4410-2255', date: '2026-11-11', vendorId: 'mission', method: 'ACH', bill: '1112', amount: 63500, account: OP },
  { id: '18-4410-2216', date: '2026-10-30', vendorId: 'pacific', method: 'ACH', bill: 'INV-88158', amount: 198000, account: OP },
  { id: '18-4410-2213', date: '2026-10-29', vendorId: 'northwind', method: 'ACH', bill: 'NL-4465', amount: 124000, account: OP },
  { id: '18-4410-2211', date: '2026-10-28', vendorId: 'mission', method: 'ACH', bill: '1078', amount: 49800, account: OP },
  { id: '18-4410-2186', date: '2026-10-14', vendorId: 'sierra', method: 'ACH', bill: 'INV-3296', amount: 171250, account: OP },
  { id: '18-4410-2184', date: '2026-10-14', vendorId: 'bayview', method: 'ACH', bill: 'BER-3360', amount: 92000, account: OP },
  { id: '18-4410-2180', date: '2026-10-13', vendorId: 'harbor', method: 'ACH', bill: 'HD-20894', amount: 181000, account: OP },
  { id: '18-4410-2172', date: '2026-10-08', vendorId: 'coastline', method: 'ACH', bill: 'CP-5490', amount: 169000, account: OP },
];

/** The ledger slice the preview shows: 36 payments, newest first (ties keep QuickBooks id order). */
export const ledger: Payment[] = [...payments, ...extraPayments].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

export const paymentById = (id: string) => ledger.find((p) => p.id === id);

/** Every finding that uses a payment. Explicit, because one payment can sit in two findings
 *  (HD-20931's ACH is both a duplicate and a missed discount window) and Payment.findingId holds one. */
const PAYMENT_FINDINGS: Record<string, string[]> = {
  '18-4410-2288': ['f-sc-unusual'],
  '18-4410-2284': ['f-gs-bank'],
  '18-4410-2266': ['f-be-over'],
  '18-4410-2259': ['f-pp-dup'],
  '18-4410-2240': ['f-pp-dup'],
  '18-4410-2238': ['f-pp-disc'],
  '18-4410-2257': ['f-nl-dup'],
  '18-4410-2236': ['f-nl-dup', 'f-nl-window'],
  '18-4410-2251': ['f-hd-dup'],
  '18-4410-2227': ['f-hd-dup', 'f-hd-window'],
  '18-4410-2247': ['f-vf-shared'],
  '18-4410-2233': ['f-vf-shared'],
  '18-4410-2244': ['f-cp-over'],
  '18-4410-2230': ['f-sc-dup'],
  '18-4410-2209': ['f-sc-dup'],
  '18-4410-2229': ['f-sc-disc'],
};

export const findingsForPayment = (paymentId: string): Finding[] =>
  (PAYMENT_FINDINGS[paymentId] ?? []).map((id) => findings.find((f) => f.id === id)!);

/** The other payments in the same finding (the duplicate's twin, the shared invoice number's other vendor). */
export const pairedPayments = (paymentId: string, findingId: string): Payment[] =>
  ledger.filter((p) => p.id !== paymentId && (PAYMENT_FINDINGS[p.id] ?? []).includes(findingId));

/** Which import added a payment (D1: imports add to one running record). */
export const importOf = (p: Payment) => `${p.date.slice(5, 7) === '11' ? 'November' : 'October'} import · QuickBooks sync`;

/* ---------------------------------------------------------------- vendor bank accounts (a security fact) */

export type BankFact = { account: string; since: string; change?: { on: string; from: string; by: string } };

export const vendorBank: Record<string, BankFact> = {
  sierra: { account: 'Bank of Marin ••6612', since: '2023' },
  pacific: { account: 'Wells Fargo ••3390', since: '2022' },
  harbor: { account: 'Five Star Bank ••1187', since: '2021' },
  northwind: { account: 'Chase ••7045', since: '2024' },
  coastline: { account: 'US Bank ••5528', since: '2023' },
  golden: {
    account: 'Meridian Trust ••9031', since: 'Nov 18',
    change: { on: '2026-11-18', from: 'First Coast Bank ••2276', by: 'Edited in QuickBooks after an email request on Nov 17' },
  },
  valley: { account: 'Mechanics Bank ••4402', since: '2024' },
  bayview: { account: 'Chase ••8816', since: '2025' },
  mission: { account: 'Bank of America ••2259', since: '2022' },
  redwood: { account: 'Wells Fargo ••0917', since: '2021' },
};

/** Where an ACH went on that day: the account on file then. Checks and cards carry their own method. */
export function paidTo(p: Payment): { text: string; changedOn?: string } | undefined {
  if (p.method !== 'ACH') return undefined;
  const b = vendorBank[p.vendorId];
  if (b.change && p.date < b.change.on) return { text: b.change.from };
  return { text: b.account, changedOn: b.change?.on };
}

/* ---------------------------------------------------------------- vendor lists */

/** Vendors list order: most paid this year first. Also the order the profile's ↑ ↓ walks. */
export const vendorOrder: Vendor[] = [...vendors].sort((a, b) => b.paidThisYear - a.paidThisYear);

export const vendorPayments = (vendorId: string) => ledger.filter((p) => p.vendorId === vendorId);

/** Open findings (not yet a recovery) and recoveries for one vendor. */
export const openFindings = (vendorId: string, statusOf: (id: string) => string) =>
  findings.filter((f) => f.vendorId === vendorId && !f.recoveryId && !['Dismissed', 'Resolved'].includes(statusOf(f.id)));
export const vendorRecoveries = (vendorId: string) => recoveries.filter((r) => r.vendorId === vendorId);

/** Bills from the ledger slice, with how many times each was paid (a bill paid twice reads as 2). */
export function vendorBills(vendorId: string): { bill: string; times: number; amount: Cents; last: string }[] {
  const by = new Map<string, Payment[]>();
  for (const p of vendorPayments(vendorId)) by.set(p.bill, [...(by.get(p.bill) ?? []), p]);
  return [...by.entries()].map(([bill, ps]) => ({ bill, times: ps.length, amount: ps[0].amount, last: ps[0].date }));
}

/* ---------------------------------------------------------------- the flagged parts of a month (vendor chart) */

export type FlagPart = { amount: Cents; label: string; href: string; kind: 'finding' | 'recovery' };

/** Open findings and recoveries inside a month's paid total. An explanation of a figure accounts for every one
 *  of them (critique change 3), so the chart marks all of them, not only the largest. */
export function flaggedParts(vendorId: string, month: number): FlagPart[] {
  const mm = String(month + 1).padStart(2, '0');
  const parts: FlagPart[] = [];
  for (const p of vendorPayments(vendorId).filter((q) => q.date.slice(5, 7) === mm)) {
    for (const f of findingsForPayment(p.id)) {
      const href = f.recoveryId ? `#/recoveries/${f.recoveryId}` : `#/findings?tab=all&open=${f.id}`;
      const where = f.recoveryId ? 'in recovery' : 'a finding';
      const kind = f.recoveryId ? 'recovery' : 'finding';
      if (f.type === 'Unusual amount') parts.push({ amount: p.amount, kind, href, label: `${p.bill}, an unusual amount flagged ${day(f.date)}` });
      else if (f.type === 'Bank details changed') parts.push({ amount: p.amount, kind, href, label: `${p.bill}, paid to a new bank account` });
      else if (f.type === 'Overpayment') parts.push({ amount: f.amount, kind, href, label: `paid over ${p.bill}, ${where}` });
      else if (f.type === 'Duplicate payment' && pairedPayments(p.id, f.id).some((q) => q.date < p.date))
        parts.push({ amount: p.amount, kind, href, label: `second payment of ${p.bill}, ${where}` });
    }
  }
  return parts.sort((x, y) => y.amount - x.amount);
}

/* self-check: Sierra's November ledger equals its monthly total, and the two flagged parts leave $6,040.00 */
{
  const s = vendors.find((v) => v.id === 'sierra')!;
  const nov = vendorPayments('sierra').filter((p) => p.date.startsWith('2026-11')).reduce((a, p) => a + p.amount, 0);
  const rest = s.monthly[10] - flaggedParts('sierra', 10).reduce((a, f) => a + f.amount, 0);
  console.assert(ledger.length === 36 && nov === s.monthly[10] && rest === 604000 && s.paidThisYear === 9534250, 'vendors-extra: Sierra figures disagree');
}

/** The one D2 figure a recovery row shows: Returned if any came back, else Outstanding, else Ready to request.
 *  "Requested" is not a D2 figure (critique 5). */
export const recoveryFigure = (r: { returned: Cents; outstanding: Cents; requested: Cents }) =>
  r.returned > 0 ? { amount: r.returned, name: 'returned', returned: true }
    : r.outstanding > 0 ? { amount: r.outstanding, name: 'outstanding', returned: false }
      : { amount: r.requested, name: 'ready to request', returned: false };
