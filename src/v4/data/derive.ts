// Figures and lists derived from the live data (sample.ts bindings) plus session state, so every screen agrees after triage and recovery actions.
import { findings, totals, type Cents, type Finding, type Status, type Track } from './sample';

export type Statuses = Record<string, Status>;

export const initialStatuses = (): Statuses => Object.fromEntries(findings.map((f) => [f.id, f.status]));

/** Waiting on a person's review (the triage queue). */
export const isOpen = (s: Status) => s === 'Needs review' || s === 'Needs info';

export const TRACK_ORDER: Track[] = ['Recoverable', 'Risk', 'Prevention'];

/** Findings that pass `filter`, grouped by track, newest first. */
export function queue(statuses: Statuses, filter: (s: Status, f: Finding) => boolean = isOpen): Finding[] {
  return findings
    .filter((f) => filter(statuses[f.id], f))
    .sort((a, b) => TRACK_ORDER.indexOf(a.track) - TRACK_ORDER.indexOf(b.track) || b.date.localeCompare(a.date));
}

/* ---------------------------------------------------------------- D5 proof before a recoverable finding is confirmed */

/** The proof items still unticked, live from the drawer's checklist (Dana's ticks, else what was pre-filled). */
export function proofLeft(f: Finding, checks: Record<string, boolean[]>): string[] {
  const state = checks[f.id] ?? f.quickCheck.items.map((i) => i.prefilled);
  return f.quickCheck.items.filter((_, i) => !state[i]).map((i) => i.text);
}
/** D5 tiers govern proof before asking a vendor for money, so only Recoverable findings wait on them. */
export const needsProof = (f: Finding) => f.track === 'Recoverable';

/* ---------------------------------------------------------------- D2 figures */

export type FigureName = 'Flagged for review' | 'Payments to verify' | 'Prevention';
/** Open on a Risk or Prevention track: not yet Resolved or Dismissed. */
const OPEN_TRACK: Status[] = ['Needs review', 'Needs info', 'Investigating'];
/** A recovery whose request is approved and not fully returned (D2 Outstanding). */
export const RECOVERING: Status[] = ['Approved', 'With vendor', 'Vendor agreed', 'Partly returned'];

/** The findings each finding-level D2 figure counts, chosen by track + status, never by finding type (M1).
 *  D2 is silent about Needs info. Read closest to its words:
 *  - Flagged for review is "payments on recoverable findings no one has reviewed yet". A Needs info finding has been
 *    reviewed (someone asked for more), so it is left out. Production's legacy fallback in recoveryVisibility.ts
 *    counts needs_info here, so the two disagree until the founder rules (Q2).
 *  - Payments to verify and Prevention count "open" findings. Needs info is still open, so it stays in. */
export function figureFindings(statuses: Statuses): Record<FigureName, Finding[]> {
  return {
    // Live: the same findings the live dashboard counts (selectors.ts figuresOf).
    'Flagged for review': findings.filter((f) => f.counts?.flagged !== undefined),
    'Payments to verify': findings.filter((f) => f.counts?.atRisk !== undefined),
    // USD only, as every headline figure is: an open discount in another currency is shown on its finding, not added here.
    Prevention: findings.filter((f) => f.track === 'Prevention' && f.currency === 'USD' && OPEN_TRACK.includes(statuses[f.id])),
  };
}

type RecoveryMoney = { status: Status; requested: Cents; returned: Cents };
const sum = <T,>(list: T[], of: (x: T) => Cents) => list.reduce((a, x) => a + of(x), 0);

/** D2's money figures. Each is shown alone with its exact name and never added to another.
 *  `recoveries` is the live list (sample recoveries + findings confirmed this session, with recoveryStore statuses). */
export function figures(statuses: Statuses, _recoveries: RecoveryMoney[]): Record<string, Cents> {
  const ff = figureFindings(statuses);
  // The live dashboard's own totals (selectors.ts ladder), so both always show the same money.
  return {
    'Flagged for review': totals.flagged,
    'Payments to verify': totals.atRisk,
    Prevention: sum(ff.Prevention, (f) => f.amount),
    'Ready to request': totals.verified,
    Outstanding: totals.inRecovery,
    Returned: totals.returned,
  };
}

export const counts = (statuses: Statuses) => ({
  /** Nav count = the To review tab, so it agrees with the rows (amendment 4). */
  findings: queue(statuses, (s) => s === 'Needs review').length,
});

/* ---------------------------------------------------------------- words generated from what a figure counts (m7) */

const PLURAL: Record<string, string> = {
  'Duplicate payment': 'duplicate payments', 'Possible duplicate': 'possible duplicates', Overpayment: 'overpayments',
  'Unusual amount': 'unusual amounts', 'Discount not taken': 'discounts not taken', 'Discount window missed': 'discount windows missed',
  'Bank details changed': 'bank details changed', 'Invoice number shared': 'invoice numbers shared',
};
/** "1 duplicate payment · 2 discounts not taken": the finding types a figure counts, in list order. */
export function describeTypes(list: Finding[]): string {
  const n = new Map<string, number>();
  list.forEach((f) => n.set(f.type, (n.get(f.type) ?? 0) + 1));
  return [...n].map(([t, k]) => `${k} ${k === 1 ? t.toLowerCase() : PLURAL[t] ?? t.toLowerCase()}`).join(' · ');
}


/* ---------------------------------------------------------------- plain figure names (demo simplification) */

/** What each finding-level figure is called on screen. The money and what it counts are unchanged; the third name
 *  follows what the figure actually holds (bank details only, or bank details and shared invoice numbers). */
export function figureLabel(name: FigureName, statuses: Statuses): string {
  if (name === 'Flagged for review') return 'Possible payment errors flagged';
  if (name === 'Prevention') return 'Possible discount savings';
  const risk = figureFindings(statuses)['Payments to verify'];
  return risk.every((f) => f.check === 'bank_account_change') ? 'Payments with changed bank details' : 'Payments to verify (bank details, shared invoice numbers)';
}
