// #/insights data (D12, leak-focused only), derived from the live data after every setLive.
// Each insight is one sentence with its money figure, one piece of evidence and one next step. A lens the data
// cannot support (too few months, no discount terms, nothing flagged) is left out rather than filled in.
// Money: every figure is in its own currency. Sums over several currencies are given per currency (formatTotals);
// shares, rankings and averages are taken within one currency only, and what is left out is said.
import { formatTotals, totalsPerCurrency, UNKNOWN_CURRENCY } from '@/lib/currency';
import { day, money, MONTH_LABELS } from '../format';
import { describeTypes } from './derive';
import { currencyRank, flaggedParts } from './vendors-extra';
import { findings, onLive, payments, vendors, type Cents, type Finding, type Sentence, type Vendor } from './sample';

export type LeakInsight = {
  id: string;
  /** D12 lens, shown as the row's label. `risk` colours it in risk ink (a passive fact, coloured words, §3). */
  kind: string; risk?: boolean;
  vendorId?: string;
  sentence: string;
  /** One record chip (amendment 8) or a plain link to a set ("44 bills"). */
  evidence: { chip: string } | { link: string; href: string };
  action: { label: string; href: string };
  reviewed: boolean;
};

/** A vendor's average bill, earlier months against its latest three months with bills (this year). */
export type Trend = { vendorId: string; currency: string; pct: number; earlierAvg: Cents; recentAvg: Cents; earlierFrom: number; earlierTo: number; recentFrom: number; bills: number };

export let leakInsights: LeakInsight[] = [];

/** The price-creep lens: the vendor whose average bill rose most (else the largest vendor), with the flagged parts of its latest month. */
export let creep: { vendor?: Vendor; months: Cents[]; flags: { amount: Cents; label: string; href: string }[]; flagMonth: number; trend?: Trend } =
  { months: [], flags: [], flagMonth: 0 };

/** Early-payment discounts lens: per vendor on discount terms, bills this year and how many carry no discount finding. */
export let discountCapture: { vendorId: string; terms: string; taken: number; of: number }[] = [];

/** The sentences a vendor's chart reads beside it (SpendChart), from its trend and open findings. */
export let vendorReadings: Record<string, Sentence[]> = {};

/* ---------- Concentration lens: "Paid to vendors" (a D12 spend figure, never a recovery figure) */
// Shares are taken within one currency: `paidCurrency` (USD, else the only or most common one). Vendors paid in any
// other currency are listed in `otherCurrencyVendors`, never added into the total or ranked against it.
export let paidCurrency = 'USD';
export let paidToVendors: Cents = 0;
export let topVendors: Vendor[] = [];
export let otherVendors = { count: 0, paid: 0 };
export let otherCurrencyVendors: Vendor[] = [];

/** The currency a ranking or share is taken in: USD when present, else the most common known currency. */
export function leadCurrency(rows: readonly { currency: string }[]): string {
  const n = new Map<string, number>();
  rows.forEach((r) => n.set(r.currency, (n.get(r.currency) ?? 0) + 1));
  if (!n.size || n.has('USD')) return 'USD';
  return [...n].sort((a, b) => Number(a[0] === UNKNOWN_CURRENCY) - Number(b[0] === UNKNOWN_CURRENCY) || b[1] - a[1] || currencyRank(a[0], b[0]))[0][0];
}

export const DUPLICATE_TYPES = ['Duplicate payment', 'Possible duplicate', 'Invoice number shared'];
export const DISCOUNT_TYPES = ['Discount not taken', 'Discount window missed'];
const CLOSED = ['Dismissed', 'Resolved', 'Returned', 'Closed (nothing returned)'];
export const isOpenFinding = (f: Finding) => !CLOSED.includes(f.status);
export const findingHref = (id: string) => `#/findings?tab=all&open=${id}`;
/** Matches "2/10 net 30", "2% 10 Net 30", "1/15, n/45". */
export const DISCOUNT_TERMS = /\d+(\.\d+)?\s*[/%]\s*\d+/;

const sum = <T,>(xs: T[], of: (x: T) => number) => xs.reduce((a, x) => a + of(x), 0);
/** A sum over records that may hold several currencies: one figure per currency, never added together. */
const totalOf = <T extends { currency: string },>(xs: T[], of: (x: T) => number) => formatTotals(totalsPerCurrency(xs, of, (x) => x.currency));
/** Largest first within each currency, USD first: amounts in two currencies are never ranked against each other. */
const byCurrencyThen = <T extends { currency: string },>(of: (x: T) => number) => (a: T, b: T) => currencyRank(a.currency, b.currency) || of(b) - of(a);
const pctOf = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;
const name = (id: string) => vendors.find((v) => v.id === id)?.name ?? id;
const paymentOf = (f: Finding) => payments.find((p) => p.findingIds?.includes(f.id) || p.findingId === f.id);
const chipOf = (f: Finding) => { const p = paymentOf(f); return p ? (p.bill !== '—' ? p.bill : p.id) : undefined; };
const evidenceOf = (f: Finding, fallback: { link: string; href: string }) => { const c = chipOf(f); return c ? { chip: c } : fallback; };

/** Price trend per vendor: each bill counted once (a bill paid twice is not a bigger bill), in the month it was first paid. */
export function priceTrend(v: Vendor, year: string): Trend | undefined {
  const firstPaid = new Map<string, { month: number; amount: Cents }>();
  payments
    .filter((p) => p.vendorId === v.id && p.date.startsWith(year))
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((p) => { const k = p.bill !== '—' ? p.bill : p.id; if (!firstPaid.has(k)) firstPaid.set(k, { month: Number(p.date.slice(5, 7)) - 1, amount: p.amount }); });
  const bills = [...firstPaid.values()];
  const months = [...new Set(bills.map((b) => b.month))].sort((a, b) => a - b);
  // shortcut: needs 4 months and 6 bills to call a trend; fewer reads as noise, not creep.
  if (months.length < 4 || bills.length < 6) return undefined;
  const recentFrom = months[months.length - 3];
  const earlier = bills.filter((b) => b.month < recentFrom);
  const recent = bills.filter((b) => b.month >= recentFrom);
  const earlierAvg = Math.round(sum(earlier, (b) => b.amount) / earlier.length);
  const recentAvg = Math.round(sum(recent, (b) => b.amount) / recent.length);
  if (earlierAvg <= 0) return undefined;
  return { vendorId: v.id, currency: v.currency, pct: recentAvg / earlierAvg - 1, earlierAvg, recentAvg, earlierFrom: months[0], earlierTo: months[months.length - 4], recentFrom, bills: bills.length };
}

const monthSpan = (a: number, b: number) => (a === b ? MONTH_LABELS[a] : `${MONTH_LABELS[a]}–${MONTH_LABELS[b]}`);
export const trendSentence = (t: Trend) =>
  `${name(t.vendorId)}’s average bill ${t.pct >= 0 ? 'rose' : 'fell'} ${Math.round(Math.abs(t.pct) * 100)}% to ${money(t.recentAvg, t.currency)} since ${MONTH_LABELS[t.recentFrom]}, from ${money(t.earlierAvg, t.currency)} in ${monthSpan(t.earlierFrom, t.earlierTo)}`;

/** Recomputes every lens from the current bindings. Exported for tests. */
export function computeInsights() {
  const year = payments[0]?.date.slice(0, 4) ?? '';
  // Concentration is measured within one currency; the rest are named beside it, not counted in.
  paidCurrency = leadCurrency(vendors);
  const same = vendors.filter((v) => v.currency === paidCurrency);
  const order = [...same].sort((a, b) => b.paidThisYear - a.paidThisYear);
  otherCurrencyVendors = vendors.filter((v) => v.currency !== paidCurrency && v.paidThisYear > 0).sort(byCurrencyThen((v) => v.paidThisYear));
  paidToVendors = sum(same, (v) => v.paidThisYear);
  topVendors = order.slice(0, 5);
  otherVendors = { count: Math.max(0, same.length - topVendors.length), paid: paidToVendors - sum(topVendors, (v) => v.paidThisYear) };

  const open = findings.filter(isOpenFinding);
  const list: LeakInsight[] = [];

  // Changed bank accounts: each open finding, in risk ink.
  for (const f of open.filter((x) => x.type === 'Bank details changed')) {
    list.push({
      id: `bank-${f.id}`, kind: 'Bank details changed', risk: true, vendorId: f.vendorId,
      sentence: `${name(f.vendorId)} was paid ${money(f.amount, f.currency)} to a new bank account on ${day(f.date)}`,
      evidence: evidenceOf(f, { link: name(f.vendorId), href: `#/vendors/${f.vendorId}` }),
      action: { label: 'Call to confirm', href: findingHref(f.id) }, reviewed: false,
    });
  }

  // Duplicate risk: duplicate, possible duplicate and shared-invoice findings.
  const dups = open.filter((f) => DUPLICATE_TYPES.includes(f.type)).sort(byCurrencyThen((f) => f.amount));
  if (dups.length) {
    const top = dups[0];
    const mixed = new Set(dups.map((f) => f.currency)).size > 1;
    list.push({
      id: 'duplicates', kind: 'Duplicate risk', vendorId: new Set(dups.map((f) => f.vendorId)).size === 1 ? top.vendorId : undefined,
      sentence: `${describeTypes(dups)}, ${totalOf(dups, (f) => f.amount)} flagged, the largest${mixed ? ` in ${top.currency}` : ''} with ${name(top.vendorId)}`,
      evidence: evidenceOf(top, { link: `${dups.length} findings`, href: findingHref(top.id) }),
      action: { label: 'Review', href: findingHref(top.id) }, reviewed: false,
    });
  }

  // Missed discounts: discount findings, plus each discount-terms vendor's bills.
  const disc = open.filter((f) => DISCOUNT_TYPES.includes(f.type)).sort(byCurrencyThen((f) => f.amount));
  if (disc.length) {
    const ids = [...new Set(disc.map((f) => f.vendorId))];
    list.push({
      id: 'discounts', kind: 'Missed discounts', vendorId: ids.length === 1 ? ids[0] : undefined,
      sentence: `${disc.length} early-payment ${disc.length === 1 ? 'discount' : 'discounts'} not taken, ${totalOf(disc, (f) => f.amount)}${ids.length === 1 ? `, all with ${name(ids[0])}` : ` across ${ids.length} vendors`}`,
      evidence: ids.length === 1 ? { link: name(ids[0]), href: `#/vendors/${ids[0]}` } : { link: `${disc.length} findings`, href: findingHref(disc[0].id) },
      action: { label: 'Review', href: findingHref(disc[0].id) }, reviewed: false,
    });
  }
  const discAll = findings.filter((f) => DISCOUNT_TYPES.includes(f.type) && f.status !== 'Dismissed');
  discountCapture = vendors
    .filter((v) => v.bills > 0 && (DISCOUNT_TERMS.test(v.terms) || discAll.some((f) => f.vendorId === v.id)))
    .map((v) => {
      const missed = Math.min(v.bills, discAll.filter((f) => f.vendorId === v.id).length);
      return { vendorId: v.id, terms: DISCOUNT_TERMS.test(v.terms) ? v.terms : 'Discount terms', taken: v.bills - missed, of: v.bills };
    })
    .sort((a, b) => b.of - a.of)
    .slice(0, 5);

  // Price creep: vendors whose average bill rose 10% or more, by the money it adds, ranked within each currency (USD first).
  const trends = new Map(vendors.map((v) => [v.id, priceTrend(v, year)] as const));
  const rising = [...trends.values()]
    .filter((t): t is Trend => !!t && t.pct >= 0.1)
    .sort(byCurrencyThen((t) => t.recentAvg - t.earlierAvg));
  for (const t of rising.slice(0, 3)) {
    list.push({
      id: `creep-${t.vendorId}`, kind: 'Price creep', vendorId: t.vendorId, sentence: trendSentence(t),
      evidence: { link: `${t.bills} bills`, href: `#/vendors/${t.vendorId}` },
      action: { label: 'Open vendor', href: `#/vendors/${t.vendorId}` }, reviewed: false,
    });
  }

  // Concentration: share of this year's spend, once there are enough vendors for a share to mean something.
  // Shares are of the lead currency's total only; vendors paid in other currencies are said to be left out.
  if (same.length >= 3 && paidToVendors > 0) {
    const top = order[0];
    const left = otherCurrencyVendors.length;
    list.push({
      id: 'concentration', kind: 'Concentration', vendorId: top.id,
      sentence: `${top.name} took ${pctOf(top.paidThisYear, paidToVendors)} of the ${money(paidToVendors, paidCurrency)} paid in ${year}${left ? ` in ${paidCurrency}` : ''}, your top 3 vendors ${pctOf(sum(order.slice(0, 3), (v) => v.paidThisYear), paidToVendors)}${left ? ` (${left === 1 ? '1 vendor' : `${left} vendors`} paid in other currencies not counted)` : ''}`,
      evidence: { link: `${vendors.length} vendors`, href: '#/vendors' },
      action: { label: 'See payments', href: '#/payments' }, reviewed: false,
    });
  }
  leakInsights = list;

  const lead = rising[0] ? vendors.find((v) => v.id === rising[0].vendorId) : order[0];
  const flagMonth = lead ? Math.max(0, lead.monthly.findLastIndex((c) => c > 0)) : 0;
  creep = {
    vendor: lead, months: lead?.monthly ?? [], flagMonth, trend: rising[0],
    flags: lead ? flaggedParts(lead.id, flagMonth).map(({ amount, label, href }) => ({ amount, label, href })) : [],
  };

  vendorReadings = Object.fromEntries(vendors.map((v) => {
    const s: Sentence[] = [];
    const t = trends.get(v.id);
    if (t && Math.abs(t.pct) >= 0.1) s.push({ text: trendSentence(t) });
    const mine = open.filter((f) => f.vendorId === v.id).sort(byCurrencyThen((f) => f.amount));
    if (mine.length) s.push({ text: `${describeTypes(mine)} open, ${totalOf(mine, (f) => f.amount)} flagged.`, action: { label: 'Review', href: findingHref(mine[0].id) } });
    return [v.id, s];
  }).filter(([, s]) => s.length));
}

onLive(computeInsights);
