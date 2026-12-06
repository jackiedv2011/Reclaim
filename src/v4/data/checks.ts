// Findings by check: the eight configured rules (src/lib/labels.ts FINDING_TYPE_ORDER) shown as seven groups.
// Mapping (one line each, documented in docs/overnight/DEMO_SIMPLIFICATION.md):
//   exact_duplicate + near_duplicate → Duplicate payments (both ask "was this invoice paid twice?")
//   overpayment → Overpayments · unclaimed_discount → Discount not taken · missed_discount → Discount window missed
//   bank_account_change → Bank details changed · amount_outlier → Unusual amounts · shared_invoice_number → Invoice number shared
// Display grouping only: no rule, threshold or figure changes here.
import type { Finding, Track } from './sample';

export type CheckGroup = { id: string; label: string; types: string[]; track: Track; what: string };

export const CHECK_GROUPS: CheckGroup[] = [
  { id: 'duplicates', label: 'Duplicate payments', types: ['exact_duplicate', 'near_duplicate'], track: 'Recoverable', what: 'The same invoice looks paid more than once.' },
  { id: 'overpayments', label: 'Overpayments', types: ['overpayment'], track: 'Recoverable', what: 'More was paid than the invoice asked for.' },
  { id: 'unusual', label: 'Unusual amounts', types: ['amount_outlier'], track: 'Recoverable', what: 'A payment far from this vendor’s usual amounts.' },
  { id: 'bank', label: 'Bank details changed', types: ['bank_account_change'], track: 'Risk', what: 'Money went to a new bank account for this vendor.' },
  { id: 'shared-invoice', label: 'Invoice number shared', types: ['shared_invoice_number'], track: 'Risk', what: 'Two vendors billed the same invoice number.' },
  { id: 'discount-not-taken', label: 'Discount not taken', types: ['unclaimed_discount'], track: 'Prevention', what: 'Paid in the discount window without taking the discount.' },
  { id: 'discount-missed', label: 'Discount window missed', types: ['missed_discount'], track: 'Prevention', what: 'Paid after the early-payment discount ran out.' },
];

const BY_TYPE = new Map(CHECK_GROUPS.flatMap((g) => g.types.map((t) => [t, g] as const)));

/** The group a finding's rule belongs to (undefined for a finding without a recorded rule). */
export const checkGroupOf = (f: Pick<Finding, 'check'>): CheckGroup | undefined => (f.check ? BY_TYPE.get(f.check) : undefined);

export const checkGroupById = (id: string | null | undefined) => CHECK_GROUPS.find((g) => g.id === id);

/** Every group with its count, in CHECK_GROUPS order (groups with none included, so the list is always the same seven). */
export function countByCheck(list: Pick<Finding, 'check'>[]): { group: CheckGroup; count: number }[] {
  return CHECK_GROUPS.map((group) => ({ group, count: list.filter((f) => checkGroupOf(f) === group).length }));
}

/** Plain names for the three tracks (the data keeps Recoverable / Risk / Prevention). */
export const TRACK_LABEL: Record<Track, string> = {
  Recoverable: 'Possible payment errors',
  Risk: 'Bank details and invoice alerts',
  Prevention: 'Discount opportunities',
};
