// D2 workflow status: a 12 px drawn circle that fills as the recovery advances, then the word. Never green.
import type { Status } from '../data/sample';

const RING = <circle cx="6" cy="6" r="4.75" fill="none" stroke="currentColor" strokeWidth="1.25" />;

function shape(s: Status) {
  switch (s) {
    case 'Needs review': return RING;
    case 'Needs info': return RING; // coloured by .g-info
    case 'Ready to request':
    case 'Approved':
      return <>{RING}<path d="M6 6V2.75A3.25 3.25 0 0 1 9.25 6z" fill="currentColor" /></>;
    case 'With vendor':
    case 'Investigating': return <>{RING}<path d="M6 2.75a3.25 3.25 0 0 1 0 6.5z" fill="currentColor" /></>;
    case 'Vendor agreed': return <>{RING}<path d="M6 2.75a3.25 3.25 0 0 1 0 6.5z" fill="currentColor" /><circle cx="4" cy="6" r="1" fill="currentColor" /></>;
    case 'Partly returned': return <>{RING}<path d="M6 6V2.75A3.25 3.25 0 1 1 2.75 6z" fill="currentColor" /></>;
    case 'Returned':
    case 'Resolved':
      return <><circle cx="6" cy="6" r="5.4" fill="var(--ink-1)" /><path d="m3.8 6.1 1.5 1.5 2.9-3" fill="none" stroke="var(--canvas)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></>;
    default: return <>{RING}<path d="M3 9 9 3" stroke="currentColor" strokeWidth="1.25" /></>; // Dismissed, Closed
  }
}

const tone = (s: Status) => (s === 'Needs info' ? 'g-info' : s === 'Dismissed' || s.startsWith('Closed') ? 'g-off' : '');

export function StatusGlyph({ status, word = true }: { status: Status; word?: boolean }) {
  return (
    <span className="status">
      <svg className={`g ${tone(status)}`} viewBox="0 0 12 12" aria-hidden="true">{shape(status)}</svg>
      {word && status}
    </span>
  );
}
