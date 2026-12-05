// #/insights data (D12, leak-focused only), derived from the live data after every setLive.
// Each insight is one sentence with its money figure, one piece of evidence and one next step. A lens the data
// cannot support (too few months, no discount terms, nothing flagged) is left out rather than filled in.
import { day, money, MONTH_LABELS } from '../format';
import { describeTypes } from './derive';
import { flaggedParts } from './vendors-extra';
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
export type Trend = { vendorId: string; pct: number; earlierAvg: Cents; recentAvg: Cents; earlierFrom: number; earlierTo: number; recentFrom: number; bills: number };

export let leakInsights: LeakInsight[] = [];

/** The price-creep lens: the vendor whose average bill rose most (else the largest vendor), with the flagged parts of its latest month. */
export let creep: { vendor?: Vendor; months: Cents[]; flags: { amount: Cents; label: string; href: string }[]; flagMonth: number; trend?: Trend } =
  { months: [], flags: [], flagMonth: 0 };

/** Early-payment discounts lens: per vendor on discount terms, bills this year and how many carry no discount finding. */
export let discountCapture: { vendorId: string; terms: string; taken: number; of: number }[] = [];

/** The sentences a vendor's chart reads beside it (SpendChart), from its trend and open findings. */
export let vendorReadings: Record<string, Sentence[]> = {};

/* ---------- Concentration lens: "Paid to vendors" (a D12 spend figure, never a recovery figure) */
export let paidToVendors: Cents = 0;
export let topVendors: Vendor[] = [];
export let otherVendors = { count: 0, paid: 0 };

export const DUPLICATE_TYPES = ['Duplicate payment', 'Possible duplicate', 'Invoice number shared'];
export const DISCOUNT_TYPES = ['Discount not taken', 'Discount window missed'];
const CLOSED = ['Dismissed', 'Resolved', 'Returned', 'Closed (nothing returned)'];
export const isOpenFinding = (f: Finding) => !CLOSED.includes(f.status);
export const findingHref = (id: string) => `#/findings?tab=all&open=${id}`;
/** Matches "2/10 net 30", "2% 10 Net 30", "1/15, n/45". */
export const DISCOUNT_TERMS = /\d+(\.\d+)?\s*[/%]\s*\d+/;

const sum = <T,>(xs: T[], of: (x: T) => number) => xs.reduce((a, x) => a + of(x), 0);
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
  return { vendorId: v.id, pct: recentAvg / earlierAvg - 1, earlierAvg, recentAvg, earlierFrom: months[0], earlierTo: months[months.length - 4], recentFrom, bills: bills.length };
}

const monthSpan = (a: number, b: number) => (a === b ? MONTH_LABELS[a] : `${MONTH_LABELS[a]}–${MONTH_LABELS[b]}`);
export const trendSentence = (t: Trend) =>
  `${name(t.vendorId)}’s average bill ${t.pct >= 0 ? 'rose' : 'fell'} ${Math.round(Math.abs(t.pct) * 100)}% to ${money(t.recentAvg)} since ${MONTH_LABELS[t.recentFrom]}, from ${money(t.earlierAvg)} in ${monthSpan(t.earlierFrom, t.earlierTo)}`;

/** Recomputes every lens from the current bindings. Exported for tests. */
export function computeInsights() {
  const year = payments[0]?.date.slice(0, 4) ?? '';
  const order = [...vendors].sort((a, b) => b.paidThisYear - a.paidThisYear);
  paidToVendors = sum(vendors, (v) => v.paidThisYear);
  topVendors = order.slice(0, 5);
  otherVendors = { count: Math.max(0, vendors.length - topVendors.length), paid: paidToVendors - sum(topVendors, (v) => v.paidThisYear) };

  const open = findings.filter(isOpenFinding);
  const list: LeakInsight[] = [];

  // Changed bank accounts: each open finding, in risk ink.
  for (const f of open.filter((x) => x.type === 'Bank details changed')) {
    list.push({
      id: `bank-${f.id}`, kind: 'Bank details changed', risk: true, vendorId: f.vendorId,
      sentence: `${name(f.vendorId)} was paid ${money(f.amount)} to a new bank account on ${day(f.date)}`,
      evidence: evidenceOf(f, { link: name(f.vendorId), href: `#/vendors/${f.vendorId}` }),
      action: { label: 'Call to confirm', href: findingHref(f.id) }, reviewed: false,
    });
  }

  // Duplicate risk: duplicate, possible duplicate and shared-invoice findings.
  const dups = open.filter((f) => DUPLICATE_TYPES.includes(f.type)).sort((a, b) => b.amount - a.amount);
  if (dups.length) {
    const top = dups[0];
    list.push({
      id: 'duplicates', kind: 'Duplicate risk', vendorId: new Set(dups.map((f) => f.vendorId)).size === 1 ? top.vendorId : undefined,
      sentence: `${describeTypes(dups)}, ${money(sum(dups, (f) => f.amount))} flagged, the largest with ${name(top.vendorId)}`,
      evidence: evidenceOf(top, { link: `${dups.length} findings`, href: findingHref(top.id) }),
      action: { label: 'Review', href: findingHref(top.id) }, reviewed: false,
    });
  }

  // Missed discounts: discount findings, plus each discount-terms vendor's bills.
  const disc = open.filter((f) => DISCOUNT_TYPES.includes(f.type)).sort((a, b) => b.amount - a.amount);
  if (disc.length) {
    const ids = [...new Set(disc.map((f) => f.vendorId))];
    list.push({
      id: 'discounts', kind: 'Missed discounts', vendorId: ids.length === 1 ? ids[0] : undefined,
      sentence: `${disc.length} early-payment ${disc.length === 1 ? 'discount' : 'discounts'} not taken, ${money(sum(disc, (f) => f.amount))}${ids.length === 1 ? `, all with ${name(ids[0])}` : ` across ${ids.length} vendors`}`,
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

  // Price creep: vendors whose average bill rose 10% or more, by the dollars it adds.
  const trends = new Map(vendors.map((v) => [v.id, priceTrend(v, year)] as const));
  const rising = [...trends.values()]
    .filter((t): t is Trend => !!t && t.pct >= 0.1)
    .sort((a, b) => (b.recentAvg - b.earlierAvg) - (a.recentAvg - a.earlierAvg));
  for (const t of rising.slice(0, 3)) {
    list.push({
      id: `creep-${t.vendorId}`, kind: 'Price creep', vendorId: t.vendorId, sentence: trendSentence(t),
      evidence: { link: `${t.bills} bills`, href: `#/vendors/${t.vendorId}` },
      action: { label: 'Open vendor', href: `#/vendors/${t.vendorId}` }, reviewed: false,
    });
  }

  // Concentration: share of this year's spend, once there are enough vendors for a share to mean something.
  if (vendors.length >= 3 && paidToVendors > 0) {
    const top = order[0];
    list.push({
      id: 'concentration', kind: 'Concentration', vendorId: top.id,
      sentence: `${top.name} took ${pctOf(top.paidThisYear, paidToVendors)} of the ${money(paidToVendors)} paid in ${year}, your top 3 vendors ${pctOf(sum(order.slice(0, 3), (v) => v.paidThisYear), paidToVendors)}`,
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
    const mine = open.filter((f) => f.vendorId === v.id).sort((a, b) => b.amount - a.amount);
    if (mine.length) s.push({ text: `${describeTypes(mine)} open, ${money(sum(mine, (f) => f.amount))} flagged.`, action: { label: 'Review', href: findingHref(mine[0].id) } });
    return [v.id, s];
  }).filter(([, s]) => s.length));
}

onLive(computeInsights);
