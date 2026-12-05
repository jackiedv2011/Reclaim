// #/insights data (D12, leak-focused only). Figures come from sample.ts where it has them; the rest is synthetic and
// stated here once. Each insight is one sentence with its money figure, one piece of evidence and one next step.
import { findingById, vendorById, vendors, type Cents } from './sample';

export type LeakInsight = {
  id: string;
  /** D12 lens, shown as the row's label. `risk` colours it in risk ink (a passive fact, coloured words, §3). */
  kind: string; risk?: boolean;
  sentence: string;
  /** One record chip (amendment 8) or a plain link to a set ("44 bills"). */
  evidence: { chip: string } | { link: string; href: string };
  action: { label: string; href: string };
  reviewed: boolean;
};

export const leakInsights: LeakInsight[] = [
  {
    id: 'li-sierra-unusual', kind: 'Unusual amount', reviewed: false,
    sentence: 'Sierra Coffee Supply billed $9,950.00 on Nov 20, 4.9× its average bill, and the invoice copy is not in QuickBooks',
    evidence: { chip: 'INV-3341' }, action: { label: 'Open finding', href: '#/findings?tab=info&open=f-sc-unusual' },
  },
  {
    id: 'li-golden-bank', kind: 'Bank details changed', risk: true, reviewed: false,
    sentence: 'Golden State Packaging’s bank account changed on Nov 18, and $2,315.00 went to the new account two days later',
    evidence: { chip: 'GSP-2208' }, action: { label: 'Open finding', href: '#/findings?tab=risk&open=f-gs-bank' },
  },
  {
    id: 'li-sierra-creep', kind: 'Price creep', reviewed: false,
    sentence: 'Sierra’s average bill is $2,012.33, up 18% since June, while it still bills about four times a month',
    evidence: { link: '44 bills', href: '#/vendors/sierra' }, action: { label: 'Ask why', href: '#/ask?t=q-sierra-november' },
  },
  {
    id: 'li-discounts', kind: 'Discounts not taken', reviewed: false,
    sentence: '$82.00 in early-payment discounts was not taken on two November bills paid inside their window',
    evidence: { chip: 'INV-88176' }, action: { label: 'Open findings', href: '#/findings' },
  },
  {
    id: 'li-windows', kind: 'Discount window missed', reviewed: false,
    sentence: '$96.80 in discounts lapsed on two bills paid 2 to 4 days after the 10-day window',
    evidence: { chip: 'HD-20931' }, action: { label: 'Open findings', href: '#/findings?tab=prevention' },
  },
  {
    id: 'li-shared-number', kind: 'Duplicate risk', reviewed: true,
    sentence: 'Valley Fresh Eggs and Mission Street Bakehouse both billed invoice 1042 in November, for $388.00 and $412.00',
    evidence: { chip: '1042 · Mission Street' }, action: { label: 'Open finding', href: '#/findings?tab=risk&open=f-vf-shared' },
  },
  {
    id: 'li-concentration', kind: 'Concentration', reviewed: true,
    sentence: 'Sierra Coffee Supply was paid $95,342.50 this year, more than any other vendor',
    evidence: { link: '45 payments', href: '#/vendors/sierra' }, action: { label: 'Open vendor', href: '#/vendors/sierra' },
  },
];

/* ---------- Price creep lens: Sierra, paid per month, with only the flagged parts of November marked */

const sierra = vendorById('sierra');
const dup = findingById('f-sc-dup')!; // second payment of INV-3305, Nov 3, in recovery
const unusual = findingById('f-sc-unusual')!; // INV-3341, Nov 20

export const creep = {
  vendor: sierra,
  months: sierra.monthly,
  /** Marked segments of November (index 10), each linking to its own case (critique 3). */
  flags: [
    { amount: dup.amount, label: 'Second payment of INV-3305, in recovery', href: '#/recoveries/r-sierra' },
    { amount: unusual.amount, label: 'INV-3341, unusual amount, waiting on an invoice copy', href: '#/findings?tab=info&open=f-sc-unusual' },
  ],
  flagMonth: 10,
};
// Check (amendment 12): November without both flagged items = $6,040.00; Jan–Oct average = $7,255.25.
const novRest = creep.months[10] - creep.flags.reduce((a, f) => a + f.amount, 0);
const janOct = creep.months.slice(0, 10).reduce((a, b) => a + b, 0) / 10;
console.assert(novRest === 604000 && janOct === 725525, 'Sierra November reading no longer matches sample.ts');

/* ---------- Early-payment discounts lens: capture per vendor with discount terms (synthetic counts) */

export const discountCapture: { vendorId: string; terms: string; taken: number; of: number }[] = [
  { vendorId: 'sierra', terms: '2% 10, Net 30', taken: 4, of: 10 },
  { vendorId: 'northwind', terms: '2% 10, Net 30', taken: 6, of: 10 },
  { vendorId: 'harbor', terms: '2% 10, Net 30', taken: 7, of: 10 },
  { vendorId: 'pacific', terms: '1% 10, Net 30', taken: 8, of: 10 },
];

/* ---------- Concentration lens: "Paid to vendors" (a D12 spend figure, never a recovery figure) */

/** Paid to all 61 vendors, Jan 1 – Nov 27 (synthetic; the 10 vendors in sample.ts are a slice of it). */
export const paidToVendors: Cents = 41238640;
export const topVendors = [...vendors].sort((a, b) => b.paidThisYear - a.paidThisYear).slice(0, 5);
export const otherVendors = {
  count: 61 - topVendors.length,
  paid: paidToVendors - topVendors.reduce((a, v) => a + v.paidThisYear, 0),
};
