// Sidebar, copied from Mercury 24: workspace switcher on the band row, seven destinations, a grey group label,
// then the workspace group (Ask Reclaim takes Mercury 48's "Command" slot and icon), then Claude's Recents as "Recent questions". Counts sit right, as Mercury 48's Tasks "1".
import { threads } from '../data/ask-extra';
import { useAsked } from '../data/askHistory';
import { company } from '../data/sample';
import { liveCounts, useRecoveryState } from '../screens/recoveryStore';
import { useStore } from '../store';
import { Icon, type IconName } from './Icon';
import { BrandMark } from './primitives';
import { useMenu } from './useMenu';
import '../styles/popovers.css';
import { navigate } from '../store';

/** The switcher opens Linear 17's workspace menu: the companies you belong to, then this company's settings. */
function CompanyMenu() {
  const { open, setOpen, ref, toggle } = useMenu();
  const { showToast } = useStore();
  const go = (h: string) => () => { setOpen(false); navigate(h); };
  const say = (message: string) => () => { setOpen(false); showToast({ message }); };
  return (
    <div className="menu-anchor" ref={ref}>
      <button type="button" className="switch" aria-label={`Company: ${company.name}`} {...toggle}>
        <span className="ws-mark" aria-hidden="true"><BrandMark size={22} /></span>
        <span className="nm">{company.name}</span>
        <Icon name="updown" className="ud" />
      </button>
      {open && (
        <div className="pop ws" role="menu" aria-label="Company">
          <div className="acct-grp">
            <p className="menu-label">Companies</p>
            <div className="ws-co"><BrandMark size={20} />{company.name}<Icon name="check" className="kn" /></div>
          </div>
          <div className="acct-grp">
            <button type="button" role="menuitem" onClick={go('#/settings')}>Settings</button>
            <button type="button" role="menuitem" onClick={go('#/settings?tab=team')}>Invite and manage people</button>
            <button type="button" role="menuitem" onClick={go('#/settings?tab=plan')}>Plan &amp; billing</button>
          </div>
          <div className="acct-grp">
            <button type="button" role="menuitem" onClick={say('Add a company would connect another set of books. Bookkeepers keep each client’s company separate here.')}>Add a company</button>
            <button type="button" role="menuitem" onClick={say('Log out would end this session and return to sign in. The preview keeps you signed in.')}>Log out</button>
          </div>
        </div>
      )}
    </div>
  );
}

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
  const { route, counts: findingCounts, recoveries } = useStore();
  const counts = { ...findingCounts, ...liveCounts(useRecoveryState(), recoveries) };
  const here = route.path[0];
  const asked = useAsked();
  // Claude's Recents: every question, newest first, plain text rows that open the thread.
  const recents = [...asked.map((a) => ({ id: a.id, question: a.question })).reverse(), ...threads.map((t) => ({ id: t.id, question: t.question }))];
  const openT = here === 'ask' ? route.query.get('t') : null;
  const item = (id: string, label: string, icon: IconName, count?: number) => (
    <li key={id}>
      <a href={`#/${id}`} className={`nav-item ${here === id && !(id === 'ask' && openT) ? 'on' : ''}`} aria-current={here === id && !(id === 'ask' && openT) ? 'page' : undefined}>
        <Icon name={icon} />
        {label}
        {here === id && !(id === 'ask' && openT) && <span className="nav-hl" aria-hidden="true" />}
        {!!count && <span className="ct" title={COUNT_MEANS[id]}>{count}</span>}
      </a>
    </li>
  );
  return (
    <aside className="side">
      <CompanyMenu />
      <ul className="nav">
        {NAV.map((n) => item(n.id, n.label, n.icon, n.count && counts[n.count]))}
        <li className="nav-group">Workspace</li>
        {item('ask', 'Ask Reclaim', 'ask')}
        {item('settings', 'Settings', 'settings')}
        <li className="nav-group">Recent questions</li>
        {recents.map((q) => (
          <li key={q.id}>
            <a href={`#/ask?t=${q.id}`} className={`nav-recent ${openT === q.id ? 'on' : ''}`} aria-current={openT === q.id ? 'page' : undefined} title={q.question}>{openT === q.id && <span className="nav-hl" aria-hidden="true" />}{q.question}</a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
