// Sidebar, copied from Mercury 24: workspace switcher on the band row, seven destinations, a grey group label,
// then the workspace group (Ask Reclaim takes Mercury 48's "Command" slot and icon), then Claude's Recents as "Recent questions". Counts sit right, as Mercury 48's Tasks "1".
import { useOptionalAuth } from '@/lib/auth/AuthContext';
import { ROLE_LABEL } from '@/lib/workspace';
import { threads } from '../data/ask-extra';
import { useAsked } from '../data/askHistory';
import { company, me, people } from '../data/sample';
import { liveCounts, useRecoveryState } from '../screens/recoveryStore';
import { useStore } from '../store';
import { Icon, type IconName } from './Icon';
import { BrandMark } from './primitives';
import { useMenu } from './useMenu';
import '../styles/popovers.css';
import { navigate } from '../store';

/** The switcher: the open audit and its plan; the menu lists your workspaces (team accounts), then this one's pages. */
function CompanyMenu() {
  const { open, setOpen, ref, toggle } = useMenu();
  const auth = useOptionalAuth();
  const user = auth?.user && !auth.user.isGuest ? auth.user : null;
  const current = user?.workspace ?? null;
  const choices = user?.workspaces ?? [];
  const go = (h: string) => () => { setOpen(false); navigate(h); };
  return (
    <div className="menu-anchor" ref={ref}>
      <button type="button" className="switch" aria-label={`Audit: ${company.name}${company.plan ? `, ${company.plan} plan` : ''}`} {...toggle}>
        <span className="ws-mark" aria-hidden="true"><BrandMark size={22} /></span>
        <span className="nm">{company.name}</span>
        {company.plan && <span className="side-plan">{company.plan}</span>}
        <Icon name="updown" className="ud" />
      </button>
      {open && (
        <div className="pop ws" role="menu" aria-label="Workspace">
          {choices.length > 1 && (
            <div className="acct-grp">
              <p className="menu-label">Workspaces</p>
              {choices.map((w) => (
                <button key={w.id} type="button" role="menuitem" aria-current={w.id === current?.id ? 'true' : undefined}
                  onClick={() => { setOpen(false); if (w.id !== current?.id) void auth?.switchWorkspace(w.id); }}>
                  {w.personal ? `${w.name} (yours)` : w.name}
                  {w.id === current?.id ? <Icon name="check" className="kn" /> : <small className="kn">{ROLE_LABEL[w.role]}</small>}
                </button>
              ))}
            </div>
          )}
          <div className="acct-grp">
            <p className="menu-label">{current && !current.personal ? current.name : 'This workspace'}</p>
            <button type="button" role="menuitem" onClick={go('#/audits')}>All audits</button>
            <button type="button" role="menuitem" onClick={go('#/settings')}>Settings</button>
            {user && <button type="button" role="menuitem" onClick={go('#/settings?tab=team')}>Invite and manage people</button>}
            <button type="button" role="menuitem" onClick={go('#/plans')}>Plans</button>
          </div>
        </div>
      )}
    </div>
  );
}

export type NavEntry = { id: string; label: string; icon: IconName; count?: 'findings' | 'recoveries' | 'approvals' };
export const NAV: NavEntry[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'findings', label: 'Findings', icon: 'findings', count: 'findings' },
  { id: 'recoveries', label: 'Recoveries', icon: 'recoveries', count: 'recoveries' },
  { id: 'approvals', label: 'Approvals', icon: 'approvals', count: 'approvals' },
  { id: 'vendors', label: 'Vendors', icon: 'vendors' },
  { id: 'payments', label: 'Payments', icon: 'payments' },
  { id: 'insights', label: 'Insights', icon: 'insights' },
];
/** The workspace group, under NAV. */
export const WORKSPACE_NAV: NavEntry[] = [
  { id: 'ask', label: 'Ask Reclaim', icon: 'ask' },
  { id: 'audits', label: 'Audits', icon: 'database' },
  { id: 'reports', label: 'Reports', icon: 'doc' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];
/** Every page, for search: both groups and Plans (reached from the menus). */
export const PAGES: NavEntry[] = [...NAV, ...WORKSPACE_NAV, { id: 'plans', label: 'Plans', icon: 'card' }];

/** What each nav count counts; each matches a list on its page (amendment 4). */
const countMeans = (id: string) => ({
  findings: 'Findings to review',
  recoveries: 'Recoveries waiting on you',
  // Without a named approver, people.approver is a copy of you.
  approvals: people.approver && people.approver.email !== me.email ? `Requests waiting on ${people.approver.name}` : 'Requests waiting for approval',
} as Record<string, string>)[id];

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
        {!!count && <span className="ct" title={countMeans(id)}>{count}</span>}
      </a>
    </li>
  );
  return (
    <aside className="side">
      <CompanyMenu />
      <ul className="nav">
        {NAV.map((n) => item(n.id, n.label, n.icon, n.count && counts[n.count]))}
        <li className="nav-group">Workspace</li>
        {WORKSPACE_NAV.map((n) => item(n.id, n.label, n.icon))}
        {recents.length > 0 && <li className="nav-group">Recent questions</li>}
        {recents.map((q) => (
          <li key={q.id}>
            <a href={`#/ask?t=${q.id}`} className={`nav-recent ${openT === q.id ? 'on' : ''}`} aria-current={openT === q.id ? 'page' : undefined} title={q.question}>{openT === q.id && <span className="nav-hl" aria-hidden="true" />}{q.question}</a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
