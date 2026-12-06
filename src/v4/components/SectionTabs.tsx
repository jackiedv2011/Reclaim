// The tabs that hold a nav section's pages: Ledger (Payments · Vendors) and Recoveries (Cases · Approvals · Messages ·
// Calendar). Each tab is its old route, so old links keep working and land on the right tab. Recoveries carries its title
// above the tabs (visual restoration 2026-12-06), aligned with Findings' title, with what is waiting on you beside it.
import { liveCounts, useRecoveryState } from '../screens/recoveryStore';
import { useStore } from '../store';
import { Tabs } from './primitives';

type Section = 'ledger' | 'recoveries';

export const sectionOf = (top: string | undefined, id: string | undefined): Section | null =>
  top === 'payments' || (top === 'vendors' && !id) ? 'ledger'
    : (top === 'recoveries' && !id) || top === 'approvals' || top === 'inbox' ? 'recoveries' : null;

export function SectionTabs({ section }: { section: Section }) {
  const { route, recoveries } = useStore();
  const counts = liveCounts(useRecoveryState(), recoveries);
  const [top] = route.path;
  if (section === 'ledger') {
    return (
      <nav className="sec-tabs" aria-label="Ledger">
        <Tabs label="Ledger" current={top === 'ledger' ? 'payments' : top!} items={[
          { id: 'payments', label: 'Payments', href: '#/payments' },
          { id: 'vendors', label: 'Vendors', href: '#/vendors' },
        ]} />
      </nav>
    );
  }
  const inboxTab = route.query.get('tab') === 'calendar' ? 'calendar' : 'messages';
  return (
    <nav className="sec-tabs sec-rc" aria-label="Recoveries">
      <div className="sec-title">
        <h1>Recoveries</h1>
        <span className="sub">{counts.recoveries.toLocaleString('en-US')} waiting on you</span>
      </div>
      <Tabs label="Recoveries" current={top === 'inbox' ? inboxTab : top!} items={[
        { id: 'recoveries', label: 'Cases', href: '#/recoveries' },
        { id: 'approvals', label: 'Approvals', href: '#/approvals', count: counts.approvals || undefined },
        { id: 'messages', label: 'Messages', href: '#/inbox' },
        { id: 'calendar', label: 'Calendar', href: '#/inbox?tab=calendar' },
      ]} />
    </nav>
  );
}
