// Small Linear pieces shared by the Recoveries list and the recovery page.
import { StatusGlyph } from '../../components/StatusGlyph';
import type { Recovery, Status } from '../../data/sample';

/** Linear's 14 px status icon: Reclaim's D2 glyph, coloured per status by scoped CSS (data-s). */
export const LinearStatus = ({ status }: { status: Status }) => (
  <span className="ln-st" data-s={status}><StatusGlyph status={status} word={false} /></span>
);

/** Linear's round avatar: p = Dana, m = Marco, v = a vendor, r = a record (a square tile). */
export const Av = ({ initials, tone = 'p' }: { initials: string; tone?: 'p' | 'm' | 'v' | 'r' }) => (
  <span className={`ln-av ${tone}`} aria-hidden="true">{initials}</span>
);

/** The bill number leads every recovery title ("HD-20931 paid twice"): Linear's issue-id slot. */
export const billOf = (r: Recovery) => /^[A-Z]+-\d+/.exec(r.title)?.[0] ?? '';
