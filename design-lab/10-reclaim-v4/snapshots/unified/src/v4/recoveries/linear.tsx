// Shared by the Recoveries list and the recovery page.
import type { Recovery } from '../../data/sample';

/** The bill number leads every recovery title ("HD-20931 paid twice"): Linear's issue-id slot. */
export const billOf = (r: Recovery) => /^[A-Z]+-\d+/.exec(r.title)?.[0] ?? '';
