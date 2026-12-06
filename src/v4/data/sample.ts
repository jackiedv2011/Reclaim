// V4's single data source. Types are V4's; the values are filled from the live ledger by live.ts (setLive).
// Amounts are integers in the minor units of their own currency (cents for USD, yen for JPY, fils for KWD); every
// money-carrying type names its `currency` (ISO 4217, or 'Unknown'). Amounts in different currencies are never added.
// Dates ISO. Screens read these bindings at render, so a setLive() shows everywhere.

/* ---------------------------------------------------------------- types */

/** Integer minor units of the currency named beside it (the name is historical: not always cents). */
export type Cents = number;
/** ISO 4217 code, or 'Unknown' (src/lib/currency.ts). */
export type CurrencyCode = string;
export type Track = 'Recoverable' | 'Risk' | 'Prevention';
/** D2 statuses. Recoverable: Needs review → Ready to request (moves to Recoveries) → … → Returned.
 *  Risk and Prevention: Needs review → Investigating → Resolved. Any finding can be Dismissed. No "Confirmed". */
export type Status =
  | 'Needs review' | 'Needs info' | 'Ready to request' | 'Approved' | 'With vendor'
  | 'Vendor agreed' | 'Partly returned' | 'Returned' | 'Closed (nothing returned)' | 'Dismissed'
  | 'Investigating' | 'Resolved';
/** How strongly the rule's own checks support a finding (ruleChecklist evidenceStrength: the share of the rule's
 *  conditions that matched, with severity). A signal-quality reading, not a probability, and never recovery eligibility. */
export type VerdictWord = 'Stronger signal' | 'Needs more evidence' | 'Weak signal';

/** A sentence that ends in at most one record chip: an invoice, payment, check or bill (amendment 8). `missing` draws dashed. */
export type Sentence = { text: string; chips?: string[]; missing?: string[]; action?: { label: string; href?: string } };

export type Person = { id: string; name: string; full: string; initials: string; email: string; role: string };

export type Vendor = {
  /** One currency per vendor row (as QuickBooks keeps one per supplier): a supplier paid in two currencies is two rows. */
  currency: CurrencyCode;
  /** The supplier this row belongs to, when it was split by currency. */
  supplierId?: string;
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
  date: string; vendorId: string; method: string; bill: string; amount: Cents; currency: CurrencyCode; account: string;
  findingId?: string;
  /** Every finding that uses this payment (findingId is the first). */
  findingIds?: string[];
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
  id: string; vendorId: string; type: string;
  /** The rule that raised it (FindingType, e.g. exact_duplicate); groups findings by check (data/checks.ts). */
  check?: string;
  track: Track; amount: Cents; currency: CurrencyCode; date: string; status: Status;
  importName: string; recoveryId?: string;
  verdict: { word: VerdictWord; sentence: string; reasons: Sentence[]; checksPassed: number; checks: string[] };
  /** Bank details changed: the one bordered risk box; its decision is "Call to confirm". */
  risk?: { headline: string; lines: Sentence[] };
  proof: Proof;
  quickCheck: { tier: 'Quick check' | 'Standard' | 'Full'; items: { text: string; prefilled: boolean; source?: string; note?: boolean }[] };
  activity: Event[];
  /** What this finding adds to each live headline figure (selectors.ts figuresOf), in USD cents; absent = not counted
   *  (the headline figures are USD; a finding in any other currency counts nowhere here). */
  counts?: { flagged?: Cents; atRisk?: Cents; verified?: Cents; inRecovery?: Cents; returned?: Cents };
  /** Live: flagged for review in its own currency, whatever that is. Counts findings (never money), so the "To review"
   *  count includes a CAD finding the USD figure leaves out (Q17). Absent on sample findings: counts.flagged decides. */
  flaggedAnyCurrency?: boolean;
};

export type Draft = {
  id: string; recoveryId: string; kind: 'Request' | 'Follow-up' | 'Note';
  from: string; to: { label: string; email: string }; subject: string; body: string[]; attachments: string[];
  state: 'draft' | 'sent'; sentAt?: string; note?: string;
};

export type Recovery = {
  id: string; vendorId: string; findingId: string; status: Status; title: string; sub: string;
  requested: Cents; returned: Cents; outstanding: Cents; currency: CurrencyCode;
  steps: { label: string; amount: Cents; note: string; done: boolean }[];
  draftId?: string; activity: Event[]; nextStep: string;
  /** Day of the latest return still counted (not reversed), ISO. */
  returnedOn?: string;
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

/* ---------------------------------------------------------------- live values (set by live.ts) */

export type Company = {
  name: string; todayLabel: string;
  source: { name: string; short: string; synced: string; covers: string; payments: number; vendors: number;
    /** What the import says about currencies Reclaim cannot vouch for (lib/currencyCheck.ts); empty when nothing. */
    currencyNotes?: string[];
    /** What the records leave unchecked, e.g. payments with no invoice reference (audit/dataReadiness.ts, QA Q31). */
    coverageNotes?: string[] };
  account: string; businessHours: string; plan: string;
  /** Findings the plan hides: counted, never described. */
  locked: number;
};

export type LiveData = {
  today: string; company: Company; me: Person; people: Record<string, Person>;
  vendors: Vendor[]; payments: Payment[]; findings: Finding[]; drafts: Draft[]; recoveries: Recovery[];
  approvals: Approval[]; insights: Insight[]; answers: Answer[];
  /** The live dashboard's headline figures (selectors.ts ladder), in USD cents, over every finding the plan counts. */
  totals: Totals;
  readings: Record<string, { figure: string; sentences: Sentence[]; by: string; flag?: { month: number; amount: Cents; label: string } }>;
};

export let today = '';
export let company: Company = { name: '', todayLabel: '', source: { name: '', short: '', synced: '', covers: '', payments: 0, vendors: 0 }, account: '', businessHours: 'Mon–Fri, 9 AM–5 PM', plan: '', locked: 0 };
export let people: Record<string, Person> = {};
export let me: Person = { id: 'me', name: '', full: '', initials: '', email: '', role: '' };
export let vendors: Vendor[] = [];
export let payments: Payment[] = [];
export let findings: Finding[] = [];
export let drafts: Draft[] = [];
export let recoveries: Recovery[] = [];
export let approvals: Approval[] = [];
export let insights: Insight[] = [];
export let readings: LiveData['readings'] = {};
export let answers: Answer[] = [];
export type CurrencyAmount = { currency: CurrencyCode; amount: Cents };
/** Headline figures in USD cents, plus what other currencies hold, each in its own currency and never added in. */
export type Totals = {
  flagged: Cents; atRisk: Cents; verified: Cents; inRecovery: Cents; returned: Cents;
  others: { flagged: CurrencyAmount[]; atRisk: CurrencyAmount[]; returned: CurrencyAmount[] };
};
export let totals: Totals = { flagged: 0, atRisk: 0, verified: 0, inRecovery: 0, returned: 0, others: { flagged: [], atRisk: [], returned: [] } };

const hooks: (() => void)[] = [];
/** Modules that derive lists from these values register here, and recompute after every setLive. */
export const onLive = (fn: () => void) => { hooks.push(fn); };

export function setLive(d: LiveData) {
  ({ today, company, me, people, vendors, payments, findings, drafts, recoveries, approvals, insights, readings, answers, totals } = d);
  hooks.forEach((fn) => fn());
}

export const vendorById = (id: string) => vendors.find((v) => v.id === id)!;
export const findingById = (id: string) => findings.find((f) => f.id === id);
export const draftById = (id: string) => drafts.find((d) => d.id === id);
export const recoveryById = (id: string) => recoveries.find((r) => r.id === id);
/** Reasons offered by Dismiss. */
export const dismissReasons = ['Not a match', 'Intentional (split payment, deposit…)', 'Known vendor exception', 'Reclaim got this wrong', 'Other…'];
/** "No answer" (components.md, AI failure). */
export const noAnswer = () => `Nothing in your payments answers this. Payments cover ${company.source.covers}.`;
