// Sidebar, copied from Mercury 24: workspace switcher on the band row, seven destinations, a grey group label,
// then the workspace group (Ask Reclaim takes Mercury 48's "Command" slot and icon). Counts sit right, as Mercury 48's Tasks "1".
import { company } from '../data/sample';
import { liveCounts, useRecoveryState } from '../screens/recoveryStore';
import { useStore } from '../store';
import { Icon, type IconName } from './Icon';

export const NAV: { id: string; label: string; icon: IconName; count?: 'findings' | 'recoveries' | 'approvals' }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'findings', label: 'Findings', icon: 'findings', count: 'findings' },
  { id: 'recoveries', label: 'Recoveries', icon: 'recoveries', count: 'recoveries' },
  { id: 'approvals', label: 'Approvals', icon: 'approvals', count: 'approvals' },
  { id: 'vendors', label: 'Vendors', icon: 'vendors' },
  { id: 'payments', label: 'Payments', icon: 'payments' },
  { id: 'insights', label: 'Insights', icon: 'insights' },
];

/** What each nav count counts; each matches a list on its page (amendment 4). */
const COUNT_MEANS: Record<string, string> = {
  findings: 'Findings to review',
  recoveries: 'Recoveries waiting on you',
  approvals: 'Requests waiting on Marco',
};

export function Sidebar() {
  const { route, counts: findingCounts, showToast, recoveries } = useStore();
  const counts = { ...findingCounts, ...liveCounts(useRecoveryState(), recoveries) };
  const here = route.path[0];
  const item = (id: string, label: string, icon: IconName, count?: number) => (
    <li key={id}>
      <a href={`#/${id}`} className={`nav-item ${here === id ? 'on' : ''}`} aria-current={here === id ? 'page' : undefined}>
        <Icon name={icon} />
        {label}
        {!!count && <span className="ct" title={COUNT_MEANS[id]}>{count}</span>}
      </a>
    </li>
  );
  return (
    <aside className="side">
      <button type="button" className="switch" aria-label="Switch company"
        onClick={() => showToast({ message: `${company.name} is the only company in this preview. The product lists every company you belong to here.` })}>
        <span className="ws-mark" aria-hidden="true">{company.name[0]}</span>
        <span className="nm">{company.name}</span>
        <Icon name="updown" className="ud" />
      </button>
      <ul className="nav">
        {NAV.map((n) => item(n.id, n.label, n.icon, n.count && counts[n.count]))}
        <li className="nav-group">Workspace</li>
        {item('ask', 'Ask Reclaim', 'ask')}
        {item('settings', 'Settings', 'settings')}
      </ul>
    </aside>
  );
}
