// Payments ledger and vendor profile lists, derived from the live data in sample.ts after every setLive.
import { day } from '../format';
import { findings, onLive, payments, recoveries, vendors, type Cents, type Finding, type Payment, type Vendor } from './sample';

/** Every payment, newest first. */
export let ledger: Payment[] = [];
/** Every finding that uses a payment (one payment can sit in two findings, Payment.findingId holds one). */
let PAYMENT_FINDINGS: Record<string, string[]> = {};

export const paymentById = (id: string) => ledger.find((p) => p.id === id);

export const findingsForPayment = (paymentId: string): Finding[] =>
  (PAYMENT_FINDINGS[paymentId] ?? []).map((id) => findings.find((f) => f.id === id)).filter((f): f is Finding => !!f);

/** The other payments in the same finding (the duplicate's twin, the shared invoice number's other vendor). */
export const pairedPayments = (paymentId: string, findingId: string): Payment[] =>
  ledger.filter((p) => p.id !== paymentId && (PAYMENT_FINDINGS[p.id] ?? []).includes(findingId));

/** Which import added a payment (D1: imports add to one running record). */
export const importOf = (p: Payment) => findingsForPayment(p.id)[0]?.importName ?? 'Imported payment';

/* ---------------------------------------------------------------- vendor bank accounts (a security fact) */

export type BankFact = { account: string; since: string; change?: { on: string; from: string; by: string } };

export let vendorBank: Record<string, BankFact> = {};
/** live.ts passes each vendor's paid-to accounts, oldest first; a change is the newest switch between two. */
export function setBankFacts(byVendor: Record<string, { on: string; last4: string }[]>) {
  vendorBank = Object.fromEntries(Object.entries(byVendor).filter(([, xs]) => xs.length).map(([id, xs]) => {
    const cur = xs[xs.length - 1]!;
    let i = xs.length - 1;
    while (i > 0 && xs[i - 1]!.last4 === cur.last4) i--;
    const prev = i > 0 ? xs[i - 1] : undefined;
    const fact: BankFact = { account: `••${cur.last4}`, since: day(xs[i]!.on) };
    if (prev) fact.change = { on: xs[i]!.on, from: `••${prev.last4}`, by: 'Seen in your payment records' };
    return [id, fact];
  }));
}

/** Where a payment went on that day: the account on file then. Checks and cards carry their own method. */
export function paidTo(p: Payment): { text: string; changedOn?: string } | undefined {
  const b = vendorBank[p.vendorId];
  if (!b) return undefined;
  if (b.change && p.date < b.change.on) return { text: b.change.from };
  return { text: b.account, changedOn: b.change?.on };
}

/* ---------------------------------------------------------------- vendor lists */

/** Vendors list order: most paid this year first. Also the order the profile's ↑ ↓ walks. */
export let vendorOrder: Vendor[] = [];

export const vendorPayments = (vendorId: string) => ledger.filter((p) => p.vendorId === vendorId);

/** Open findings (not yet a recovery) and recoveries for one vendor. */
export const openFindings = (vendorId: string, statusOf: (id: string) => string) =>
  findings.filter((f) => f.vendorId === vendorId && !f.recoveryId && !['Dismissed', 'Resolved'].includes(statusOf(f.id)));
export const vendorRecoveries = (vendorId: string) => recoveries.filter((r) => r.vendorId === vendorId);

/** Bills from the ledger slice, with how many times each was paid (a bill paid twice reads as 2). */
export function vendorBills(vendorId: string): { bill: string; times: number; amount: Cents; currency: string; last: string }[] {
  const by = new Map<string, Payment[]>();
  for (const p of vendorPayments(vendorId)) by.set(p.bill, [...(by.get(p.bill) ?? []), p]);
  return [...by.entries()].map(([bill, ps]) => ({ bill, times: ps.length, amount: ps[0].amount, currency: ps[0].currency, last: ps[0].date }));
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


/** The one D2 figure a recovery row shows: Returned if any came back, else Outstanding, else Ready to request.
 *  "Requested" is not a D2 figure (critique 5). */
export const recoveryFigure = (r: { returned: Cents; outstanding: Cents; requested: Cents; currency: string }) =>
  r.returned > 0 ? { amount: r.returned, currency: r.currency, name: 'returned', returned: true }
    : r.outstanding > 0 ? { amount: r.outstanding, currency: r.currency, name: 'outstanding', returned: false }
      : { amount: r.requested, currency: r.currency, name: 'ready to request', returned: false };

onLive(() => {
  ledger = [...payments];
  PAYMENT_FINDINGS = {};
  for (const p of payments) if (p.findingIds?.length) PAYMENT_FINDINGS[p.id] = p.findingIds.filter((id) => findings.some((f) => f.id === id));
  // Ranked within each currency (USD first, then by code): a yen total is never ranked against a dollar total.
  vendorOrder = [...vendors].sort((a, b) => currencyRank(a.currency, b.currency) || b.paidThisYear - a.paidThisYear);
});

/** Orders currencies for lists: USD first, then by code, Unknown last. */
export const currencyRank = (a: string, b: string) => {
  const r = (c: string) => (c === 'USD' ? 0 : c === 'Unknown' ? 2 : 1);
  return r(a) - r(b) || a.localeCompare(b);
};
/** Whether the vendor list holds more than one currency (lists then say they are ranked per currency). */
export const vendorsMixCurrencies = () => new Set(vendors.map((v) => v.currency)).size > 1;

/** A vendor's bank fact; records without bank details read as not on file. */
export const bankOf = (vendorId: string): BankFact => vendorBank[vendorId] ?? { account: 'Not on file', since: '—' };
