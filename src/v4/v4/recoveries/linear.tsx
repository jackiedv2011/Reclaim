// Shared by the Recoveries list and the recovery page.
import { payments, type Recovery } from '../../data/sample';

/** The bill number of the payment behind a recovery: Linear's issue-id slot. Empty when the records name no bill. */
export const billOf = (r: Recovery) => payments.find((p) => p.findingIds?.includes(r.findingId) && p.bill !== '—')?.bill ?? '';
