// Reclaim V3 preview: the single source for every name, amount, date, status and AI text.
// Synthetic. Figures follow design-lab/00-reclaim-context.md. Amounts are integer cents. Dates are ISO (2026).
// Screens never hard-code a figure: they read it here, or derive it with ./derive.ts from live state.

/* ---------------------------------------------------------------- types */

export type Cents = number;
export type Track = 'Recoverable' | 'Risk' | 'Prevention';
/** D2 statuses. Recoverable: Needs review → Ready to request (moves to Recoveries) → … → Returned.
 *  Risk and Prevention: Needs review → Investigating → Resolved. Any finding can be Dismissed. No "Confirmed". */
export type Status =
  | 'Needs review' | 'Needs info' | 'Ready to request' | 'Approved' | 'With vendor'
  | 'Vendor agreed' | 'Partly returned' | 'Returned' | 'Closed (nothing returned)' | 'Dismissed'
  | 'Investigating' | 'Resolved';
export type VerdictWord = 'Holds up' | 'Doubtful' | "Can't tell";

/** A sentence that ends in at most one record chip: an invoice, payment, check or bill (amendment 8). `missing` draws dashed. */
export type Sentence = { text: string; chips?: string[]; missing?: string[]; action?: { label: string; href?: string } };

export type Person = { id: string; name: string; full: string; initials: string; email: string; role: string };

export type Vendor = {
  id: string; name: string; short: string; initials: string; category: string; since: number;
  paidThisYear: Cents; bills: number; payments: number; averageBill: Cents; lastPaid: string;
  /** Paid this year beyond what was billed (a second payment or an overpayment); left out of the average bill. */
  paidExtra?: Cents;
  terms: string; contact: { name: string; role: string; email: string };
  /** Paid per month, Jan–Nov 2026. */
  monthly: Cents[];
  discountTaken?: string; note?: string;
};

export type Payment = {
  id: string; // QuickBooks txn id (Geist Mono)
  date: string; vendorId: string; method: string; bill: string; amount: Cents; account: string;
  findingId?: string;
};

export type ProofPair = {
  kind: 'pair';
  heads: [string, string];
  rows: { label: string; a: string; b: string; money?: boolean; missingB?: boolean }[];
  sentence: string;
};
export type ProofFacts = { kind: 'facts'; rows: { label: string; value: string; money?: boolean }[]; sentence: string };
export type Proof = ProofPair | ProofFacts;

export type Event = { date: string; who: string; verb: string; quote?: string };

export type Finding = {
  id: string; vendorId: string; type: string; track: Track; amount: Cents; date: string; status: Status;
  importName: string; recoveryId?: string;
  verdict: { word: VerdictWord; sentence: string; reasons: Sentence[]; checksPassed: number; checks: string[] };
  /** Bank details changed: the one bordered risk box; its decision is "Call to confirm". */
  risk?: { headline: string; lines: Sentence[] };
  proof: Proof;
  quickCheck: { tier: 'Quick check' | 'Standard' | 'Full'; items: { text: string; prefilled: boolean; source?: string; note?: boolean }[] };
  activity: Event[];
};

export type Draft = {
  id: string; recoveryId: string; kind: 'Request' | 'Follow-up' | 'Note';
  from: string; to: { label: string; email: string }; subject: string; body: string[]; attachments: string[];
  state: 'draft' | 'sent'; sentAt?: string; note?: string;
};

export type Recovery = {
  id: string; vendorId: string; findingId: string; status: Status; title: string; sub: string;
  requested: Cents; returned: Cents; outstanding: Cents;
  steps: { label: string; amount: Cents; note: string; done: boolean }[];
  draftId?: string; activity: Event[]; nextStep: string;
};

export type Approval = {
  id: string; recoveryId: string; draftId: string; requestedBy: string; requestedAt: string; waitingDays: number;
  state: 'waiting' | 'approved' | 'rejected'; decidedAt?: string; quickCheck: string;
};

export type Insight = {
  id: string; kind: 'Price creep' | 'Missed discounts' | 'Unusual amount' | 'Changed vendor' | 'Concentration' | 'Duplicate risk';
  vendorId?: string; findingId?: string; headline: string; reading: Sentence[]; reviewed: boolean;
};

export type Answer = {
  id: string; question: string; scopeVendorId?: string; keywords: string[];
  worked: string; lead: string; paragraphs: Sentence[];
  table?: { heads: string[]; rows: string[][]; moneyCols: number[] };
  proposal?: { text: string; chips: string[]; action: string; href?: string };
  sources: string; followUps: string[];
};

/* ---------------------------------------------------------------- company */

export const today = '2026-11-27';

export const company = {
  name: 'Copper Kettle Café',
  todayLabel: 'Friday, November 27',
  source: { name: 'QuickBooks Online', short: 'QuickBooks', synced: '6:00 AM', covers: 'Jan 1 – Nov 27, 2026', payments: 1284, vendors: 61 },
  account: 'Operating ••4410',
  businessHours: 'Mon–Fri, 9 AM–5 PM',
  plan: 'Growth',
};

export const people: Record<'dana' | 'marco', Person> = {
  dana: { id: 'dana', name: 'Dana', full: 'Dana Mills', initials: 'DM', email: 'dana@copperkettle.cafe', role: 'Preparer' },
  marco: { id: 'marco', name: 'Marco', full: 'Marco Reyes', initials: 'MR', email: 'marco@copperkettle.cafe', role: 'Owner, approver' },
};
export const me = people.dana;

/* ---------------------------------------------------------------- vendors */

const flat = (n: number, v: Cents): Cents[] => Array.from({ length: n }, () => v);

/** Paid this year sums the months; the average bill is what was billed, so it leaves out money paid twice or over. */
const withTotals = (list: Omit<Vendor, 'paidThisYear' | 'averageBill'>[]): Vendor[] =>
  list.map((v) => {
    const paidThisYear = v.monthly.reduce((a, b) => a + b, 0);
    return { ...v, paidThisYear, averageBill: Math.round((paidThisYear - (v.paidExtra ?? 0)) / v.bills) };
  });

export const vendors: Vendor[] = withTotals([
  {
    id: 'sierra', name: 'Sierra Coffee Supply', short: 'Sierra', initials: 'SC', category: 'Coffee', since: 2023,
    bills: 44, payments: 45, paidExtra: 680000, lastPaid: '2026-11-20', terms: '2% 10, Net 30',
    contact: { name: 'Priya Natarajan', role: 'Accounts receivable', email: 'ar@sierracoffee.example' },
    monthly: [642000, 618000, 695000, 670000, 704000, 688000, 762000, 801000, 824000, 851250, 2279000],
    discountTaken: '4 of the last 10 bills',
    note: 'Average bill up 18% since June',
  },
  {
    id: 'pacific', name: 'Pacific Produce Co.', short: 'Pacific Produce', initials: 'PP', category: 'Produce', since: 2022,
    bills: 52, payments: 53, paidExtra: 218000, lastPaid: '2026-11-13', terms: '1% 10, Net 30',
    contact: { name: 'Luis Ortega', role: 'Billing', email: 'billing@pacificproduce.example' },
    monthly: [402000, 388000, 431000, 446000, 452000, 438000, 471000, 459000, 447000, 462000, 872000], // Nov = its three Nov ledger payments (incl. the INV-88213 duplicate)
  },
  {
    id: 'harbor', name: 'Harbor Dairy Co.', short: 'Harbor Dairy', initials: 'HD', category: 'Dairy', since: 2021,
    bills: 23, payments: 24, paidExtra: 360000, lastPaid: '2026-11-10', terms: '2% 10, Net 30',
    contact: { name: 'Accounts', role: 'Accounts receivable', email: 'accounts@harbordairy.example' },
    monthly: [318000, 322000, 336000, 341000, 344000, 352000, 349000, 361000, 355000, 362000, 720000], // Nov = HD-20931 paid twice
  },
  {
    id: 'northwind', name: 'Northwind Linen Service', short: 'Northwind', initials: 'NL', category: 'Linen', since: 2024,
    bills: 20, payments: 20, lastPaid: '2026-11-12', terms: '2% 10, Net 30',
    contact: { name: 'Billing', role: 'Billing', email: 'billing@northwindlinen.example' },
    monthly: [...flat(10, 220000), 280000],
  },
  {
    id: 'coastline', name: 'Coastline Paper Goods', short: 'Coastline', initials: 'CP', category: 'Paper goods', since: 2023,
    bills: 11, payments: 11, paidExtra: 71500, lastPaid: '2026-11-06', terms: 'Net 30',
    contact: { name: 'Accounts', role: 'Accounts receivable', email: 'accounts@coastlinepaper.example' },
    monthly: [148000, 0, 162000, 151000, 0, 166000, 158000, 171000, 0, 169000, 321500],
  },
  {
    id: 'golden', name: 'Golden State Packaging', short: 'Golden State', initials: 'GS', category: 'Packaging', since: 2022,
    bills: 11, payments: 11, lastPaid: '2026-11-20', terms: 'Net 30',
    contact: { name: 'Renee Park', role: 'Office manager', email: 'office@goldenstatepack.example' },
    monthly: flat(11, 231500),
  },
  {
    id: 'valley', name: 'Valley Fresh Eggs', short: 'Valley Fresh', initials: 'VF', category: 'Eggs', since: 2024,
    bills: 45, payments: 45, lastPaid: '2026-11-09', terms: 'Net 15',
    contact: { name: 'Sam Whitlock', role: 'Owner', email: 'sam@valleyfresh.example' },
    monthly: [155200, 155200, 155200, 155200, 155200, 155200, 155200, 155200, 155200, 155200, 194000],
  },
  {
    id: 'bayview', name: 'Bayview Equipment Rental', short: 'Bayview', initials: 'BE', category: 'Equipment', since: 2025,
    bills: 11, payments: 11, paidExtra: 46000, lastPaid: '2026-11-13', terms: 'Net 30',
    contact: { name: 'Rentals desk', role: 'Billing', email: 'billing@bayviewrental.example' },
    monthly: [...flat(10, 92000), 138000], // Nov = BER-3391 paid at $1,380.00
  },
  {
    id: 'mission', name: 'Mission Street Bakehouse', short: 'Mission Street', initials: 'MS', category: 'Bakery', since: 2022,
    bills: 47, payments: 47, lastPaid: '2026-11-25', terms: 'Net 15',
    contact: { name: 'Orders', role: 'Billing', email: 'orders@missionbakehouse.example' },
    monthly: [196000, 188000, 201000, 199000, 204000, 202000, 206000, 203000, 205000, 204400, 206000],
  },
  {
    id: 'redwood', name: 'Redwood Waste Services', short: 'Redwood', initials: 'RW', category: 'Utilities', since: 2021,
    bills: 11, payments: 11, lastPaid: '2026-11-16', terms: 'Due on receipt',
    contact: { name: 'Billing', role: 'Billing', email: 'billing@redwoodwaste.example' },
    monthly: [...flat(9, 46000), 0, 92000], // the October bill RW-1026 was paid Nov 2
  },
]);

export const vendorById = (id: string) => vendors.find((v) => v.id === id)!;
// self-check: Sierra's average bill is ($95,342.50 − the $6,800.00 paid twice) / 44 bills (m4)
console.assert(vendorById('sierra').averageBill === 201233 && vendorById('coastline').averageBill === 125000, 'sample: averageBill broke');

/* ---------------------------------------------------------------- payments (dense ledger; a slice of the 1,284) */

const OP = 'Operating ••4410';
export const payments: Payment[] = [
  { id: '18-4410-2291', date: '2026-11-25', vendorId: 'mission', method: 'ACH', bill: '1120', amount: 51500, account: OP },
  { id: '18-4410-2288', date: '2026-11-20', vendorId: 'sierra', method: 'ACH', bill: 'INV-3341', amount: 995000, account: OP, findingId: 'f-sc-unusual' },
  { id: '18-4410-2284', date: '2026-11-20', vendorId: 'golden', method: 'ACH', bill: 'GSP-2208', amount: 231500, account: OP, findingId: 'f-gs-bank' },
  { id: '18-4410-2279', date: '2026-11-18', vendorId: 'mission', method: 'ACH', bill: '1104', amount: 49800, account: OP },
  { id: '18-4410-2271', date: '2026-11-16', vendorId: 'redwood', method: 'Card ••0917', bill: 'RW-1126', amount: 46000, account: OP },
  { id: '18-4410-2266', date: '2026-11-13', vendorId: 'bayview', method: 'ACH', bill: 'BER-3391', amount: 138000, account: OP, findingId: 'f-be-over' },
  { id: '18-4410-2259', date: '2026-11-13', vendorId: 'pacific', method: 'Check 1047', bill: 'INV-88213', amount: 218000, account: OP, findingId: 'f-pp-dup' },
  { id: '18-4410-2257', date: '2026-11-12', vendorId: 'northwind', method: 'ACH', bill: 'NL-4478', amount: 124000, account: OP, findingId: 'f-nl-dup' },
  { id: '18-4410-2251', date: '2026-11-10', vendorId: 'harbor', method: 'Check 1044', bill: 'HD-20931', amount: 360000, account: OP },
  { id: '18-4410-2247', date: '2026-11-09', vendorId: 'valley', method: 'ACH', bill: '1042', amount: 38800, account: OP, findingId: 'f-vf-shared' },
  { id: '18-4410-2244', date: '2026-11-06', vendorId: 'coastline', method: 'ACH', bill: 'CP-5521', amount: 321500, account: OP },
  { id: '18-4410-2240', date: '2026-11-06', vendorId: 'pacific', method: 'ACH', bill: 'INV-88213', amount: 218000, account: OP, findingId: 'f-pp-dup' },
  { id: '18-4410-2238', date: '2026-11-06', vendorId: 'pacific', method: 'ACH', bill: 'INV-88176', amount: 436000, account: OP, findingId: 'f-pp-disc' },
  { id: '18-4410-2236', date: '2026-11-05', vendorId: 'northwind', method: 'ACH', bill: 'NL-4471', amount: 124000, account: OP, findingId: 'f-nl-dup' },
  { id: '18-4410-2233', date: '2026-11-04', vendorId: 'mission', method: 'ACH', bill: '1042', amount: 41200, account: OP, findingId: 'f-vf-shared' },
  { id: '18-4410-2230', date: '2026-11-03', vendorId: 'sierra', method: 'Check 1031', bill: 'INV-3305', amount: 680000, account: OP },
  { id: '18-4410-2229', date: '2026-11-03', vendorId: 'sierra', method: 'ACH', bill: 'INV-3318', amount: 192000, account: OP, findingId: 'f-sc-disc' },
  { id: '18-4410-2227', date: '2026-11-03', vendorId: 'harbor', method: 'ACH', bill: 'HD-20931', amount: 360000, account: OP },
  { id: '18-4410-2220', date: '2026-11-02', vendorId: 'redwood', method: 'Card ••0917', bill: 'RW-1026', amount: 46000, account: OP },
  { id: '18-4410-2214', date: '2026-10-29', vendorId: 'valley', method: 'ACH', bill: '1037', amount: 38800, account: OP },
  { id: '18-4410-2209', date: '2026-10-27', vendorId: 'sierra', method: 'ACH', bill: 'INV-3305', amount: 680000, account: OP },
  { id: '18-4410-2201', date: '2026-10-23', vendorId: 'golden', method: 'ACH', bill: 'GSP-2196', amount: 231500, account: 'Operating ••4410' },
  { id: '18-4410-2195', date: '2026-10-21', vendorId: 'mission', method: 'ACH', bill: '1071', amount: 50200, account: OP },
  { id: '18-4410-2188', date: '2026-10-16', vendorId: 'pacific', method: 'ACH', bill: 'INV-88102', amount: 154000, account: OP },
];

/* ---------------------------------------------------------------- findings */

// D2 tracks (amendment 2): Recoverable 5 (duplicate, possible duplicate, 2 discounts not taken, unusual amount),
// Risk 2 (bank details changed, invoice number shared), Prevention 2 (discount windows missed).
// D2 figures come from track + status (derive.ts), never from the finding type. At load: Flagged for review $3,502.00
// = 2,180.00 + 1,240.00 + 43.60 + 38.40 (Recoverable, Needs review); Payments to verify $2,703.00 = 2,315.00 + 388.00
// (open Risk); Prevention $96.80 = 72.00 + 24.80; Ready to request $4,060.00 = Harbor 3,600.00 + Bayview 460.00.
// The context file's $12,653.00 counted the $9,950.00 unusual amount, which is Recoverable (amendment 2), so it is
// restated here; while that finding sits in Needs info it is in no figure (founder question Q2).

const NOV = 'November import';

export const findings: Finding[] = [
  {
    id: 'f-pp-dup', vendorId: 'pacific', type: 'Duplicate payment', track: 'Recoverable', amount: 218000, date: '2026-11-13',
    status: 'Needs review', importName: NOV,
    verdict: {
      word: 'Holds up', sentence: 'INV-88213 was paid twice, on Nov 6 and again on Nov 13.',
      reasons: [
        { text: 'Same bill number and amount on both payments', chips: ['INV-88213'] },
        { text: 'Paid by ACH on Nov 6, then again a week later by', chips: ['Check 1047'] },
        { text: 'No credit or refund from Pacific Produce since' },
      ],
      checksPassed: 3, checks: ['Both payments cleared the bank', 'The bill was entered once in QuickBooks', 'No credit memo from the vendor after Nov 13'],
    },
    proof: {
      kind: 'pair', heads: ['First payment', 'Second payment'],
      rows: [
        { label: 'Paid', a: 'Nov 6', b: 'Nov 13' },
        { label: 'Method', a: 'ACH', b: 'Check 1047' },
        { label: 'Bill', a: 'INV-88213', b: 'INV-88213' },
        { label: 'Amount', a: '$2,180.00', b: '$2,180.00', money: true },
        { label: 'Account', a: 'Operating ••4410', b: 'Operating ••4410' },
        { label: 'From', a: 'QuickBooks sync', b: 'QuickBooks sync' },
      ],
      sentence: 'Same bill and amount, paid 7 days apart.',
    },
    quickCheck: { tier: 'Quick check', items: [
      { text: 'Both payments cleared the bank', prefilled: true, source: 'Bank feed' },
      { text: 'The vendor billed INV-88213 once', prefilled: true, source: 'QuickBooks' },
      { text: 'No refund arrived outside QuickBooks', prefilled: false },
    ] },
    activity: [
      { date: '2026-11-27', who: 'Reclaim', verb: 'flagged it in the November import' },
      { date: '2026-11-27', who: 'Check result', verb: 'Holds up · suggested by Reclaim' },
    ],
  },
  {
    id: 'f-nl-dup', vendorId: 'northwind', type: 'Possible duplicate', track: 'Recoverable', amount: 124000, date: '2026-11-12',
    status: 'Needs review', importName: NOV,
    verdict: {
      word: 'Doubtful', sentence: 'NL-4471 and NL-4478 are both $1,240.00, but they look like two weeks of linen service.',
      reasons: [
        { text: 'Same amount as NL-4471, under a different invoice number', chips: ['NL-4478'] },
        { text: 'Northwind bills a flat $1,240.00 about every two weeks, 20 bills this year' },
      ],
      checksPassed: 1, checks: ['Same amount', 'Different invoice numbers', 'Service weeks differ'],
    },
    proof: {
      kind: 'pair', heads: ['First payment', 'Second payment'],
      rows: [
        { label: 'Paid', a: 'Nov 5', b: 'Nov 12' },
        { label: 'Method', a: 'ACH', b: 'ACH' },
        { label: 'Bill', a: 'NL-4471', b: 'NL-4478' },
        { label: 'Amount', a: '$1,240.00', b: '$1,240.00', money: true },
        { label: 'Account', a: 'Operating ••4410', b: 'Operating ••4410' },
        { label: 'Service', a: 'Oct 27 – Nov 2', b: 'Nov 3 – Nov 9' },
      ],
      sentence: 'Same amount, different bills and service weeks.',
    },
    quickCheck: { tier: 'Standard', items: [
      { text: 'Both payments cleared the bank', prefilled: true, source: 'Bank feed' },
      { text: 'No refund or credit from Northwind since', prefilled: true, source: 'QuickBooks' },
      { text: 'Not one bill paid in parts: the service weeks overlap', prefilled: false },
      { text: 'Bill NL-4478 is a second charge, not the next week', prefilled: false },
      { text: 'Payment references 18-4410-2236 and 18-4410-2257', prefilled: true, source: 'QuickBooks' },
    ] },
    activity: [{ date: '2026-11-27', who: 'Reclaim', verb: 'flagged it in the November import' }],
  },
  {
    id: 'f-pp-disc', vendorId: 'pacific', type: 'Discount not taken', track: 'Recoverable', amount: 4360, date: '2026-11-06',
    status: 'Needs review', importName: NOV,
    verdict: {
      word: 'Holds up', sentence: 'INV-88176 was paid on day 8 of a 1% 10-day window, without the $43.60 discount.',
      reasons: [
        { text: 'Paid by ACH on Nov 6, inside the discount window', chips: ['INV-88176'] },
        { text: 'Paid the full $4,360.00' },
      ],
      checksPassed: 2, checks: ['Terms on the bill are 1% 10, Net 30', 'Paid within 10 days'],
    },
    proof: {
      kind: 'facts',
      rows: [
        { label: 'Bill', value: 'INV-88176 · Oct 29' },
        { label: 'Terms', value: '1% 10, Net 30' },
        { label: 'Paid', value: 'Nov 6 · ACH' },
        { label: 'Paid amount', value: '$4,360.00', money: true },
        { label: 'Discount', value: '$43.60', money: true },
      ],
      sentence: 'Paid on day 8; the discount applied until day 10.',
    },
    quickCheck: { tier: 'Quick check', items: [
      { text: 'Terms are printed on the invoice', prefilled: true, source: 'QuickBooks attachment' },
      { text: 'Payment date is inside the window', prefilled: true, source: 'QuickBooks' },
      { text: 'No discount credit on a later bill', prefilled: false },
    ] },
    activity: [{ date: '2026-11-27', who: 'Reclaim', verb: 'flagged it in the November import' }],
  },
  {
    id: 'f-sc-disc', vendorId: 'sierra', type: 'Discount not taken', track: 'Recoverable', amount: 3840, date: '2026-11-03',
    status: 'Needs review', importName: NOV,
    verdict: {
      word: 'Holds up', sentence: 'INV-3318 was paid on day 6 of a 2% 10-day window, without the $38.40 discount.',
      reasons: [
        { text: 'Paid by ACH on Nov 3, inside the discount window', chips: ['INV-3318'] },
        { text: 'The discount was taken on only 4 of the last 10 Sierra bills' },
      ],
      checksPassed: 2, checks: ['Terms are 2% 10, Net 30', 'Paid within 10 days'],
    },
    proof: {
      kind: 'facts',
      rows: [
        { label: 'Bill', value: 'INV-3318 · Oct 28' },
        { label: 'Terms', value: '2% 10, Net 30' },
        { label: 'Paid', value: 'Nov 3 · ACH' },
        { label: 'Paid amount', value: '$1,920.00', money: true },
        { label: 'Discount', value: '$38.40', money: true },
      ],
      sentence: 'Paid on day 6; the discount applied until day 10.',
    },
    quickCheck: { tier: 'Quick check', items: [
      { text: 'Terms are printed on the invoice', prefilled: true, source: 'QuickBooks attachment' },
      { text: 'Payment date is inside the window', prefilled: true, source: 'QuickBooks' },
      { text: 'No discount credit on a later bill', prefilled: false },
    ] },
    activity: [{ date: '2026-11-27', who: 'Reclaim', verb: 'flagged it in the November import' }],
  },
  {
    id: 'f-gs-bank', vendorId: 'golden', type: 'Bank details changed', track: 'Risk', amount: 231500, date: '2026-11-20',
    status: 'Needs review', importName: NOV,
    verdict: {
      word: 'Holds up', sentence: 'Golden State’s bank account changed on Nov 18, and $2,315.00 went to the new account on Nov 20.',
      reasons: [
        { text: 'Account changed from ••2276 to ••9031 in QuickBooks on Nov 18' },
        { text: 'The change came by email on Nov 17, not from a known contact' },
        { text: 'The next payment went to the new account', chips: ['GSP-2208'] },
      ],
      checksPassed: 3, checks: ['Bank account differs from the last 10 payments', 'Change made 2 days before a payment', 'Requester not on the vendor contact list'],
    },
    risk: {
      headline: 'Call Golden State on the number you already have before the next payment.',
      lines: [
        { text: 'Use the phone number on file for Renee Park, not one from the email' },
        { text: 'Reclaim never changes bank details. A person does, in QuickBooks.' },
      ],
    },
    proof: {
      kind: 'pair', heads: ['Before Nov 18', 'Since Nov 18'],
      rows: [
        { label: 'Bank', a: 'First Coast Bank', b: 'Meridian Trust' },
        { label: 'Account', a: '••2276', b: '••9031' },
        { label: 'Last paid', a: 'Oct 23', b: 'Nov 20' },
        { label: 'Amount', a: '$2,315.00', b: '$2,315.00', money: true },
        { label: 'Changed by', a: 'Setup, 2022', b: 'Email request' },
      ],
      sentence: 'Same monthly amount, sent to a new bank 2 days after the change.',
    },
    quickCheck: { tier: 'Full', items: [
      { text: 'Payment 18-4410-2284 went to the new account', prefilled: true, source: 'Bank feed' },
      { text: 'The change was made in QuickBooks on Nov 18', prefilled: true, source: 'QuickBooks' },
      { text: 'Called the vendor on the number on file', prefilled: false },
      { text: 'Vendor confirmed the new account in writing', prefilled: false },
      { text: 'A second person reviewed the change', prefilled: false },
      { text: 'Written note on what was checked and where', prefilled: false, note: true },
    ] },
    activity: [
      { date: '2026-11-20', who: 'Reclaim', verb: 'flagged the payment to the new account' },
      { date: '2026-11-18', who: 'QuickBooks', verb: 'vendor bank account edited' },
    ],
  },
  {
    id: 'f-sc-unusual', vendorId: 'sierra', type: 'Unusual amount', track: 'Recoverable', amount: 995000, date: '2026-11-20',
    status: 'Needs info', importName: NOV,
    verdict: {
      word: "Can't tell", sentence: 'INV-3341 is $9,950.00, 4.9× Sierra’s average bill. Its invoice copy is not in QuickBooks.',
      reasons: [
        { text: 'The largest of Sierra’s 44 bills this year by $3,150.00', chips: ['INV-3341'] },
        { text: 'No invoice copy to show what it covers', missing: ['Invoice copy'], action: { label: 'Add the invoice' } },
      ],
      checksPassed: 1, checks: ['Amount is more than 3× the vendor average', 'Invoice attached', 'Matches a purchase order'],
    },
    proof: {
      kind: 'pair', heads: ['INV-3341', 'Sierra average'],
      rows: [
        { label: 'Amount', a: '$9,950.00', b: '$2,012.33', money: true },
        { label: 'Paid', a: 'Nov 20 · ACH', b: '45 payments' },
        { label: 'Invoice', a: 'Not in QuickBooks', b: '43 of 44 attached', missingB: false },
        { label: 'Memo', a: 'Equipment + beans', b: 'Beans' },
      ],
      sentence: 'One bill at 4.9× the average, with no invoice copy.',
    },
    quickCheck: { tier: 'Full', items: [
      { text: 'The payment cleared the bank', prefilled: true, source: 'Bank feed' },
      { text: 'No refund or credit from Sierra since', prefilled: true, source: 'QuickBooks' },
      { text: 'Not one bill paid in parts', prefilled: true, source: 'QuickBooks' },
      { text: 'Bill INV-3341 matches the invoice copy', prefilled: false },
      { text: 'Payment reference 18-4410-2288', prefilled: true, source: 'QuickBooks' },
      { text: 'Written note on what was checked and where', prefilled: false, note: true },
    ] },
    activity: [
      { date: '2026-11-24', who: 'Dana', verb: 'marked it needs info', quote: 'Asked Sierra for the invoice copy.' },
      { date: '2026-11-20', who: 'Reclaim', verb: 'flagged an unusual amount' },
    ],
  },
  {
    id: 'f-vf-shared', vendorId: 'valley', type: 'Invoice number shared', track: 'Risk', amount: 38800, date: '2026-11-09',
    status: 'Needs review', importName: NOV,
    verdict: {
      word: 'Doubtful', sentence: 'Invoice 1042 was paid to Valley Fresh Eggs and to Mission Street Bakehouse, for different amounts.',
      reasons: [
        { text: 'The same number was paid to Mission Street Bakehouse on Nov 4', chips: ['1042 · Mission Street'] },
        { text: 'Both vendors number invoices in sequence from 1000' },
      ],
      checksPassed: 1, checks: ['Same invoice number', 'Different vendors', 'Different amounts'],
    },
    proof: {
      kind: 'pair', heads: ['Valley Fresh Eggs', 'Mission Street'],
      rows: [
        { label: 'Paid', a: 'Nov 9', b: 'Nov 4' },
        { label: 'Bill', a: '1042', b: '1042' },
        { label: 'Amount', a: '$388.00', b: '$412.00', money: true },
        { label: 'Account', a: 'Operating ••4410', b: 'Operating ••4410' },
      ],
      sentence: 'Same invoice number, different vendors and amounts.',
    },
    quickCheck: { tier: 'Quick check', items: [
      { text: 'Both invoices are attached', prefilled: true, source: 'QuickBooks' },
      { text: 'The invoices are for different goods', prefilled: false },
      { text: 'Neither vendor was paid twice', prefilled: true, source: 'QuickBooks' },
    ] },
    activity: [{ date: '2026-11-27', who: 'Reclaim', verb: 'flagged it in the November import' }],
  },
  {
    id: 'f-hd-window', vendorId: 'harbor', type: 'Discount window missed', track: 'Prevention', amount: 7200, date: '2026-11-10',
    status: 'Needs review', importName: NOV,
    verdict: {
      word: 'Holds up', sentence: 'HD-20931 was paid on day 14; the 2% discount, $72.00, ended on day 10.',
      reasons: [
        { text: 'Paid by ACH on Nov 3, 4 days after the window closed', chips: ['HD-20931'] },
        { text: 'Harbor Dairy offers 2% 10 on every bill' },
      ],
      checksPassed: 2, checks: ['Terms are 2% 10, Net 30', 'Paid after day 10'],
    },
    proof: {
      kind: 'facts',
      rows: [
        { label: 'Bill', value: 'HD-20931 · Oct 20' },
        { label: 'Terms', value: '2% 10, Net 30' },
        { label: 'Window ended', value: 'Oct 30' },
        { label: 'Paid', value: 'Nov 3 · ACH' },
        { label: 'Discount', value: '$72.00', money: true },
      ],
      sentence: 'Paying by Oct 30 would have taken the $72.00 discount.',
    },
    quickCheck: { tier: 'Quick check', items: [
      { text: 'Terms are printed on the invoice', prefilled: true, source: 'QuickBooks attachment' },
      { text: 'Payment date is after the window', prefilled: true, source: 'QuickBooks' },
      { text: 'Schedule future Harbor bills inside 10 days', prefilled: false },
    ] },
    activity: [{ date: '2026-11-27', who: 'Reclaim', verb: 'flagged it in the November import' }],
  },
  {
    id: 'f-nl-window', vendorId: 'northwind', type: 'Discount window missed', track: 'Prevention', amount: 2480, date: '2026-11-05',
    status: 'Needs review', importName: NOV,
    verdict: {
      word: 'Holds up', sentence: 'NL-4471 was paid on day 12; the 2% discount, $24.80, ended on day 10.',
      reasons: [{ text: 'Paid by ACH on Nov 5, 2 days after the window closed', chips: ['NL-4471'] }],
      checksPassed: 2, checks: ['Terms are 2% 10, Net 30', 'Paid after day 10'],
    },
    proof: {
      kind: 'facts',
      rows: [
        { label: 'Bill', value: 'NL-4471 · Oct 24' },
        { label: 'Terms', value: '2% 10, Net 30' },
        { label: 'Window ended', value: 'Nov 3' },
        { label: 'Paid', value: 'Nov 5 · ACH' },
        { label: 'Discount', value: '$24.80', money: true },
      ],
      sentence: 'Paying by Nov 3 would have taken the $24.80 discount.',
    },
    quickCheck: { tier: 'Quick check', items: [
      { text: 'Terms are printed on the invoice', prefilled: true, source: 'QuickBooks attachment' },
      { text: 'Payment date is after the window', prefilled: true, source: 'QuickBooks' },
      { text: 'Schedule future Northwind bills inside 10 days', prefilled: false },
    ] },
    activity: [{ date: '2026-11-27', who: 'Reclaim', verb: 'flagged it in the November import' }],
  },
  {
    id: 'f-be-over', vendorId: 'bayview', type: 'Overpayment', track: 'Recoverable', amount: 46000, date: '2026-11-13',
    status: 'Ready to request', importName: NOV, recoveryId: 'r-bayview',
    verdict: {
      word: 'Holds up', sentence: 'BER-3391 was billed at $920.00 and paid at $1,380.00, $460.00 over.',
      reasons: [{ text: 'Paid by ACH on Nov 13, more than the bill', chips: ['BER-3391'] }],
      checksPassed: 2, checks: ['Paid more than billed', 'No later bill absorbed the difference'],
    },
    proof: {
      kind: 'pair', heads: ['Bill', 'Payment'],
      rows: [
        { label: 'Date', a: 'Nov 1', b: 'Nov 13' },
        { label: 'Reference', a: 'BER-3391', b: 'ACH' },
        { label: 'Amount', a: '$920.00', b: '$1,380.00', money: true },
      ],
      sentence: 'Paid $460.00 more than the bill.',
    },
    quickCheck: { tier: 'Standard', items: [
      { text: 'The payment cleared', prefilled: true, source: 'Bank feed' },
      { text: 'No credit on a later Bayview bill', prefilled: true, source: 'QuickBooks' },
      { text: 'Not one bill paid in parts', prefilled: true, source: 'Dana' },
      { text: 'Bill BER-3391 is $920.00', prefilled: true, source: 'QuickBooks attachment' },
      { text: 'Payment reference 18-4410-2266', prefilled: true, source: 'QuickBooks' },
    ] },
    activity: [
      { date: '2026-11-27', who: 'Dana', verb: 'confirmed it' },
      { date: '2026-11-27', who: 'Reclaim', verb: 'flagged it in the November import' },
    ],
  },
  // Earlier findings that became recoveries.
  {
    id: 'f-sc-dup', vendorId: 'sierra', type: 'Duplicate payment', track: 'Recoverable', amount: 680000, date: '2026-11-03',
    status: 'Partly returned', importName: 'October import', recoveryId: 'r-sierra',
    verdict: {
      word: 'Holds up', sentence: 'INV-3305 was paid twice, on Oct 27 and again on Nov 3.',
      reasons: [{ text: 'Paid by ACH on Oct 27, then again a week later by', chips: ['Check 1031'] }],
      checksPassed: 3, checks: ['Both cleared', 'Billed once', 'No credit at the time'],
    },
    proof: {
      kind: 'pair', heads: ['First payment', 'Second payment'],
      rows: [
        { label: 'Paid', a: 'Oct 27', b: 'Nov 3' },
        { label: 'Method', a: 'ACH', b: 'Check 1031' },
        { label: 'Bill', a: 'INV-3305', b: 'INV-3305' },
        { label: 'Amount', a: '$6,800.00', b: '$6,800.00', money: true },
      ],
      sentence: 'Same bill and amount, paid 7 days apart.',
    },
    quickCheck: { tier: 'Quick check', items: [
      { text: 'Both payments cleared the bank', prefilled: true, source: 'Bank feed' },
      { text: 'The vendor billed INV-3305 once', prefilled: true, source: 'QuickBooks' },
      { text: 'No refund arrived outside QuickBooks', prefilled: true, source: 'Dana' },
    ] },
    activity: [{ date: '2026-11-04', who: 'Dana', verb: 'confirmed it' }],
  },
  {
    id: 'f-hd-dup', vendorId: 'harbor', type: 'Duplicate payment', track: 'Recoverable', amount: 360000, date: '2026-11-10',
    status: 'Ready to request', importName: 'November import', recoveryId: 'r-harbor',
    verdict: {
      word: 'Holds up', sentence: 'HD-20931 was paid on Nov 3 and again on Nov 10.',
      reasons: [{ text: 'Paid by ACH on Nov 3, then again a week later by', chips: ['Check 1044'] }],
      checksPassed: 3, checks: ['Both cleared', 'Billed once', 'No credit since'],
    },
    proof: {
      kind: 'pair', heads: ['First payment', 'Second payment'],
      rows: [
        { label: 'Paid', a: 'Nov 3', b: 'Nov 10' },
        { label: 'Method', a: 'ACH', b: 'Check 1044' },
        { label: 'Bill', a: 'HD-20931', b: 'HD-20931' },
        { label: 'Amount', a: '$3,600.00', b: '$3,600.00', money: true },
        { label: 'Account', a: 'Operating ••4410', b: 'Operating ••4410' },
      ],
      sentence: 'Same bill and amount, paid 7 days apart.',
    },
    quickCheck: { tier: 'Quick check', items: [
      { text: 'Both payments cleared the bank', prefilled: true, source: 'Bank feed' },
      { text: 'The vendor billed HD-20931 once', prefilled: true, source: 'QuickBooks' },
      { text: 'No refund arrived outside QuickBooks', prefilled: true, source: 'Dana' },
    ] },
    activity: [{ date: '2026-11-25', who: 'Dana', verb: 'confirmed it and asked Marco to approve the request' }],
  },
  {
    id: 'f-cp-over', vendorId: 'coastline', type: 'Overpayment', track: 'Recoverable', amount: 71500, date: '2026-11-06',
    status: 'With vendor', importName: 'November import', recoveryId: 'r-coastline',
    verdict: {
      word: 'Holds up', sentence: 'CP-5521 was billed at $2,500.00 and paid at $3,215.00, $715.00 over.',
      reasons: [{ text: 'Paid by ACH on Nov 6, more than the bill', chips: ['CP-5521'] }],
      checksPassed: 2, checks: ['Paid more than billed', 'No later credit'],
    },
    proof: {
      kind: 'pair', heads: ['Bill', 'Payment'],
      rows: [
        { label: 'Date', a: 'Oct 30', b: 'Nov 6' },
        { label: 'Reference', a: 'CP-5521', b: 'ACH' },
        { label: 'Amount', a: '$2,500.00', b: '$3,215.00', money: true },
      ],
      sentence: 'Paid $715.00 more than the bill.',
    },
    quickCheck: { tier: 'Standard', items: [
      { text: 'The payment cleared', prefilled: true, source: 'Bank feed' },
      { text: 'No credit on a later bill', prefilled: true, source: 'QuickBooks' },
      { text: 'Not one bill paid in parts', prefilled: true, source: 'Dana' },
      { text: 'Bill CP-5521 is $2,500.00', prefilled: true, source: 'QuickBooks attachment' },
      { text: 'Payment reference 18-4410-2244', prefilled: true, source: 'QuickBooks' },
    ] },
    activity: [{ date: '2026-11-17', who: 'Dana', verb: 'sent the request' }],
  },
];

export const findingById = (id: string) => findings.find((f) => f.id === id);

/** Reasons offered by Dismiss (D, components.md "Pinned decision bar"). */
export const dismissReasons = ['Not a duplicate', 'Already refunded', 'Vendor credit on file', 'Other…'];

/* ---------------------------------------------------------------- drafts (each recovery's draft goes to that recovery's vendor) */

export const drafts: Draft[] = [
  {
    id: 'd-harbor-request', recoveryId: 'r-harbor', kind: 'Request', state: 'draft',
    from: people.dana.email, to: { label: 'Accounts, Harbor Dairy Co.', email: 'accounts@harbordairy.example' },
    subject: 'Duplicate payment, HD-20931',
    body: [
      'Hi, we paid invoice HD-20931 ($3,600.00) twice, by ACH on Nov 3 and by check 1044 on Nov 10.',
      'Could you refund one payment or credit our account? Both payments and the invoice are attached.',
      'Thank you,\nDana Mills, Copper Kettle Café',
    ],
    attachments: ['ACH payment Nov 3', 'check 1044', 'invoice HD-20931'],
  },
  {
    id: 'd-coastline-followup', recoveryId: 'r-coastline', kind: 'Follow-up', state: 'draft',
    from: people.dana.email, to: { label: 'Accounts, Coastline Paper Goods', email: 'accounts@coastlinepaper.example' },
    subject: 'Following up: $715.00 overpayment on invoice CP-5521',
    body: [
      'Hi, following up on our note from Nov 17. We paid invoice CP-5521 at $3,215.00, but the invoice total is $2,500.00, so we overpaid by $715.00.',
      'Could you send a refund or apply a credit to our next invoice? The payment record and invoice are attached.',
      'Thank you,\nDana Mills, Copper Kettle Café',
    ],
    attachments: ['invoice CP-5521', 'ACH payment Nov 6'],
    note: 'No reply in 10 days',
  },
  {
    id: 'd-sierra-second-credit', recoveryId: 'r-sierra', kind: 'Note', state: 'draft',
    from: people.dana.email, to: { label: 'Priya Natarajan, Sierra Coffee Supply', email: 'ar@sierracoffee.example' },
    subject: 'Second $3,400.00 credit on the December invoice (INV-3305)',
    body: [
      'Hi Priya, thank you for CM-1182, which we matched on Nov 25.',
      'Could you confirm the second $3,400.00 credit will appear on our December invoice? That closes the duplicate payment on INV-3305.',
      'Thank you,\nDana Mills, Copper Kettle Café',
    ],
    attachments: ['credit memo CM-1182', 'invoice INV-3305'],
  },
  {
    id: 'd-sierra-followup', recoveryId: 'r-sierra', kind: 'Follow-up', state: 'sent', sentAt: '2026-11-16',
    from: people.dana.email, to: { label: 'Priya Natarajan, Sierra Coffee Supply', email: 'ar@sierracoffee.example' },
    subject: 'Following up: INV-3305 paid twice',
    body: ['Hi Priya, following up on our Nov 4 request. INV-3305 ($6,800.00) was paid on Oct 27 and again on Nov 3. Could you refund or credit one payment?'],
    attachments: ['ACH payment Oct 27', 'check 1031'],
  },
  // The first requests Marco approved (a-sierra, a-coastline); same text as the first message in each thread.
  {
    id: 'd-sierra-request', recoveryId: 'r-sierra', kind: 'Request', state: 'sent', sentAt: '2026-11-04',
    from: people.dana.email, to: { label: 'Priya Natarajan, Sierra Coffee Supply', email: 'ar@sierracoffee.example' },
    subject: 'Duplicate payment, INV-3305',
    body: [
      'Hi Priya, we paid invoice INV-3305 ($6,800.00) twice, by ACH on Oct 27 and by check 1031 on Nov 3.',
      'Could you refund one payment or credit our account? Both payment records are attached.',
      'Thank you,\nDana Mills, Copper Kettle Café',
    ],
    attachments: ['ACH payment Oct 27', 'check 1031'],
  },
  {
    id: 'd-coastline-request', recoveryId: 'r-coastline', kind: 'Request', state: 'sent', sentAt: '2026-11-17',
    from: people.dana.email, to: { label: 'Accounts, Coastline Paper Goods', email: 'accounts@coastlinepaper.example' },
    subject: 'Overpayment on invoice CP-5521',
    body: [
      'Hi, we paid invoice CP-5521 at $3,215.00, but the invoice total is $2,500.00, so we overpaid by $715.00.',
      'Could you send a refund or apply a credit to our next invoice? The payment record and invoice are attached.',
      'Thank you,\nDana Mills, Copper Kettle Café',
    ],
    attachments: ['invoice CP-5521', 'ACH payment Nov 6'],
  },
];

export const draftById = (id: string) => drafts.find((d) => d.id === id);

/* ---------------------------------------------------------------- recoveries */

export const recoveries: Recovery[] = [
  {
    id: 'r-sierra', vendorId: 'sierra', findingId: 'f-sc-dup', status: 'Partly returned',
    title: 'INV-3305 paid twice', sub: 'INV-3305 paid twice, Oct 27 and Nov 3 · Vendor agreed to two credits',
    requested: 680000, returned: 340000, outstanding: 340000,
    steps: [
      { label: 'Requested', amount: 680000, note: 'Nov 4 · approved by Marco', done: true },
      { label: 'Vendor agreed', amount: 680000, note: 'Nov 18 · Priya, Sierra AR', done: true },
      { label: 'Returned', amount: 340000, note: 'CM-1182 matched Nov 25', done: true },
      { label: 'Outstanding', amount: 340000, note: 'Expected on the December invoice', done: false },
    ],
    draftId: 'd-sierra-second-credit',
    nextStep: 'Second credit expected on the December invoice',
    activity: [
      { date: '2026-11-25', who: 'CM-1182', verb: 'matched to the request' },
      { date: '2026-11-18', who: 'Priya, Sierra AR', verb: 'replied', quote: '“We’ll issue two credits of $3,400.00, the second on your December invoice.”' },
      { date: '2026-11-16', who: 'Follow-up', verb: 'suggested by Reclaim · sent by Dana' },
      { date: '2026-11-04', who: 'Request', verb: 'approved by Marco · sent 9:00 AM' },
    ],
  },
  {
    id: 'r-harbor', vendorId: 'harbor', findingId: 'f-hd-dup', status: 'Ready to request',
    title: 'HD-20931 paid twice', sub: 'HD-20931 paid twice, Nov 3 and Nov 10 · Waiting on Marco’s approval',
    requested: 360000, returned: 0, outstanding: 0,
    steps: [
      { label: 'Ready to request', amount: 360000, note: 'Nov 25 · sent to Marco', done: true },
      { label: 'Approved', amount: 360000, note: 'Waiting 2 days', done: false },
      { label: 'Vendor agreed', amount: 0, note: '', done: false },
      { label: 'Returned', amount: 0, note: '', done: false },
    ],
    draftId: 'd-harbor-request',
    nextStep: 'Waiting on Marco for 2 days',
    activity: [
      { date: '2026-11-25', who: 'Request', verb: 'drafted by Reclaim · edited by Dana · sent to Marco for approval' },
      { date: '2026-11-25', who: 'Dana', verb: 'confirmed the finding' },
    ],
  },
  {
    id: 'r-coastline', vendorId: 'coastline', findingId: 'f-cp-over', status: 'With vendor',
    title: 'CP-5521 overpaid', sub: 'CP-5521 paid at $3,215.00 against a $2,500.00 invoice · No reply in 10 days',
    requested: 71500, returned: 0, outstanding: 71500,
    steps: [
      { label: 'Requested', amount: 71500, note: 'Nov 17 · approved by Marco', done: true },
      { label: 'Vendor agreed', amount: 0, note: 'No reply in 10 days', done: false },
      { label: 'Returned', amount: 0, note: '', done: false },
    ],
    draftId: 'd-coastline-followup',
    nextStep: 'Follow-up drafted, no reply in 10 days',
    activity: [
      { date: '2026-11-27', who: 'Follow-up', verb: 'drafted by Reclaim · not sent' },
      { date: '2026-11-17', who: 'Request', verb: 'approved by Marco · sent 9:00 AM' },
    ],
  },
  {
    id: 'r-bayview', vendorId: 'bayview', findingId: 'f-be-over', status: 'Ready to request',
    title: 'BER-3391 overpaid', sub: 'BER-3391 paid at $1,380.00 against a $920.00 bill · Confirmed today',
    requested: 46000, returned: 0, outstanding: 0,
    steps: [
      { label: 'Ready to request', amount: 46000, note: 'Nov 27 · confirmed by Dana', done: true },
      { label: 'Approved', amount: 0, note: '', done: false },
      { label: 'Vendor agreed', amount: 0, note: '', done: false },
      { label: 'Returned', amount: 0, note: '', done: false },
    ],
    nextStep: 'Request not drafted yet',
    activity: [{ date: '2026-11-27', who: 'Dana', verb: 'confirmed the finding' }],
  },
];

export const recoveryById = (id: string) => recoveries.find((r) => r.id === id);

/* ---------------------------------------------------------------- approvals (Marco) */

export const approvals: Approval[] = [
  {
    id: 'a-harbor', recoveryId: 'r-harbor', draftId: 'd-harbor-request', requestedBy: 'dana', requestedAt: '2026-11-25',
    waitingDays: 2, state: 'waiting', quickCheck: 'Quick check by Dana, 3 of 3 confirmed',
  },
  {
    id: 'a-coastline', recoveryId: 'r-coastline', draftId: 'd-coastline-request', requestedBy: 'dana', requestedAt: '2026-11-17',
    waitingDays: 0, state: 'approved', decidedAt: '2026-11-17', quickCheck: 'Standard by Dana, 5 of 5 confirmed',
  },
  {
    id: 'a-sierra', recoveryId: 'r-sierra', draftId: 'd-sierra-request', requestedBy: 'dana', requestedAt: '2026-11-04',
    waitingDays: 0, state: 'approved', decidedAt: '2026-11-04', quickCheck: 'Quick check by Dana, 3 of 3 confirmed',
  },
];

/* ---------------------------------------------------------------- insights (D12, leak-focused only) */

export const insights: Insight[] = [
  {
    id: 'i-sierra-creep', kind: 'Price creep', vendorId: 'sierra', reviewed: false,
    headline: 'Sierra’s average bill is $2,012.33, up 18% since June',
    reading: [
      { text: 'Bills have grown each month since June; across 44 bills the average is now $2,012.33' },
      { text: 'Discount taken on 4 of the last 10 bills', action: { label: 'Review', href: '#/payments?vendor=sierra' } },
      { text: 'One November bill is 4.9× the average', chips: ['INV-3341'], action: { label: 'Open finding', href: '#/findings?open=f-sc-unusual' } },
    ],
  },
  {
    id: 'i-discounts', kind: 'Missed discounts', reviewed: false,
    headline: '$82.00 in discounts not taken and $96.80 in discount windows missed in November', // was $178.80: added two D2 figures
    reading: [
      { text: 'Four bills were paid without a discount their terms allowed: INV-88176, INV-3318, HD-20931 and NL-4471' },
      { text: 'Harbor Dairy and Northwind were paid 2–4 days after the window', action: { label: 'Open findings', href: '#/findings' } },
    ],
  },
  {
    id: 'i-golden-bank', kind: 'Changed vendor', vendorId: 'golden', findingId: 'f-gs-bank', reviewed: false,
    headline: 'Golden State Packaging changed bank accounts 2 days before a payment',
    reading: [{ text: '$2,315.00 went to the new account on Nov 20', chips: ['GSP-2208'], action: { label: 'Open finding', href: '#/findings?open=f-gs-bank' } }],
  },
  {
    id: 'i-concentration', kind: 'Concentration', vendorId: 'sierra', reviewed: true,
    headline: 'Sierra Coffee Supply is the largest vendor this year',
    reading: [{ text: '$95,342.50 paid across 45 payments, more than any other vendor' }],
  },
  {
    id: 'i-dup-risk', kind: 'Duplicate risk', reviewed: true,
    headline: 'Two vendors use the same invoice numbers',
    reading: [{ text: 'Valley Fresh Eggs and Mission Street both number invoices from 1000', chips: ['1042 · Mission Street'] }],
  },
];

/** The reading that sits beside a vendor's chart (vendor page). Dashed until Dana reviews it. */
export const readings: Record<string, { figure: string; sentences: Sentence[]; by: string; flag?: { month: number; amount: Cents; label: string } }> = {
  sierra: {
    figure: 'Average bill $2,012.33, up 18% since June',
    sentences: insights[0].reading,
    by: 'Written by Reclaim from your QuickBooks bills · not yet reviewed',
    flag: { month: 10, amount: 995000, label: 'Nov $22,790.00 · includes INV-3341 ($9,950.00, flagged Nov 20)' },
  },
};

/* ---------------------------------------------------------------- Ask Reclaim answers (pre-written, synthetic) */

export const answers: Answer[] = [
  {
    id: 'q-sierra-november', question: 'Why is Sierra’s November so high?', scopeVendorId: 'sierra', keywords: ['sierra', 'november', 'high'],
    worked: 'Checked 45 payments and 44 bills', lead: 'Two payments explain it.',
    paragraphs: [
      { text: 'November’s $22,790.00 includes a $9,950.00 bill, 4.9× Sierra’s average bill; it is an unusual-amount finding waiting on an invoice copy', chips: ['INV-3341'] },
      { text: 'It also includes the second $6,800.00 payment of a bill paid twice, now an open recovery', chips: ['Check 1031'] },
      { text: 'Without both, November is $6,040.00, lower than any other month this year (January–October average $7,255.25)' },
    ],
    proposal: { text: 'Show Sierra’s payments over $5,000?', chips: ['Vendor: Sierra Coffee Supply', 'Amount: Over $5,000'], action: 'Apply filter', href: '#/payments?vendor=sierra&min=5000' },
    sources: 'Sources: 45 payments, 44 bills, 1 finding, 1 recovery',
    followUps: ['Draft a note asking Sierra for the INV-3341 invoice', 'Compare with last November'],
  },
  {
    id: 'q-waiting', question: 'What is waiting on someone else?', keywords: ['waiting', 'marco', 'approval', 'reply'],
    worked: 'Checked 3 recoveries and 1 approval', lead: 'Two things are waiting: one on Marco, one on Coastline.',
    paragraphs: [
      { text: 'Harbor Dairy’s $3,600.00 request has waited on Marco’s approval for 2 days', chips: ['HD-20931'] },
      { text: 'Coastline has not replied in 10 days to the $715.00 request; a follow-up is drafted', chips: ['CP-5521'] },
    ],
    sources: 'Sources: 3 recoveries, 1 approval',
    followUps: ['Nudge Marco about Harbor Dairy', 'Open the Coastline draft'],
  },
  {
    id: 'q-duplicates', question: 'Have we paid anything else twice this year?', keywords: ['twice', 'duplicate', 'paid twice'],
    worked: 'Checked 1,284 payments · 61 vendors', lead: 'Four bills were paid twice this year; three are already findings.',
    paragraphs: [{ text: 'Each pair has the same bill number and amount, paid 7 days apart' }],
    table: {
      heads: ['Vendor', 'Bill', 'Paid', 'Amount'],
      rows: [
        ['Sierra Coffee Supply', 'INV-3305', 'Oct 27 · Nov 3', '$6,800.00'],
        ['Harbor Dairy Co.', 'HD-20931', 'Nov 3 · Nov 10', '$3,600.00'],
        ['Pacific Produce Co.', 'INV-88213', 'Nov 6 · Nov 13', '$2,180.00'],
        ['Mission Street Bakehouse', '1003', 'Mar 3 · Mar 10', '$486.00'],
      ],
      moneyCols: [3],
    },
    proposal: { text: 'Open Mission Street’s March pair as a finding?', chips: ['Vendor: Mission Street Bakehouse', 'Bill: 1003'], action: 'Open as finding' },
    sources: 'Sources: 8 payments, 4 bills',
    followUps: ['Which vendors raised prices this year?'],
  },
];

/** "No answer" (components.md, AI failure). */
export const noAnswer = `Nothing in your payments answers this. Payments cover ${company.source.covers}.`;
