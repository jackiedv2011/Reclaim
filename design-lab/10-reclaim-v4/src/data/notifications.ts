// Dana's notifications (the bell, Attio 10's popover). Each one is something the sample data already says happened,
// newest first, and opens the record it is about. Read state lasts for the session, like the Ask history.
import { useSyncExternalStore } from 'react';

export type Note = {
  id: string; who: string; initials?: string; icon?: 'refresh' | 'pencil' | 'clock' | 'coins';
  text: string; quote?: string; when: string; href: string;
};

export const notes: Note[] = [
  { id: 'n-harbor-wait', who: 'Marco Reyes', initials: 'MR', text: 'has not decided on the Harbor Dairy request yet. It has waited 2 days.', when: 'Today, 9:00 AM', href: '#/approvals?id=a-harbor' },
  { id: 'n-coastline-follow', who: 'Reclaim', icon: 'pencil', text: 'drafted a follow-up for Coastline Paper Goods. CP-5521 has had no reply in 10 days.', when: 'Today, 7:12 AM', href: '#/recoveries/r-coastline' },
  { id: 'n-sync', who: 'QuickBooks Online', icon: 'refresh', text: 'synced 1,284 payments. The November import has 8 findings to review.', when: 'Today, 6:00 AM', href: '#/findings' },
  { id: 'n-sierra-cm', who: 'Sierra Coffee Supply', icon: 'coins', text: 'returned $3,400.00. CM-1182 matched the INV-3305 request.', when: 'Nov 25', href: '#/recoveries/r-sierra' },
  { id: 'n-sierra-reply', who: 'Priya, Sierra AR', initials: 'PS', text: 'replied to your request.', quote: '“We’ll issue two credits of $3,400.00, the second on your December invoice.”', when: 'Nov 18', href: '#/recoveries/r-sierra' },
  { id: 'n-coastline-ok', who: 'Marco Reyes', initials: 'MR', text: 'approved the Coastline Paper Goods request. It went out at 9:00 AM.', when: 'Nov 17', href: '#/recoveries/r-coastline' },
];

let read = new Set(['n-sierra-cm', 'n-sierra-reply', 'n-coastline-ok']);
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export const markRead = (...ids: string[]) => { read = new Set([...read, ...ids]); emit(); };
export const useRead = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => read);
