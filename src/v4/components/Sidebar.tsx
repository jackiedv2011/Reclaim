// Sidebar: workspace switcher, four destinations (Home · Findings · Recoveries · Ledger), then a compact Workspace
// menu (Ask Reclaim, Audits, Reports). Past Ask conversations are listed inside Ask, not here. Counts sit right.
import { useOptionalAuth } from '@/lib/auth/AuthContext';
import { ROLE_LABEL } from '@/lib/workspace';
import { useState } from 'react';
import { company } from '../data/sample';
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
/** The main destinations (demo brief, visual restoration 2026-12-06): the overview, the review queue, the money coming
 *  back, the payment patterns (Insights), and the ledger behind them. Approvals, Messages and Calendar live inside
 *  Recoveries (SectionTabs); Payments and Vendors show as secondary links under Ledger. Every old route still resolves. */
export const NAV: NavEntry[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'findings', label: 'Findings', icon: 'findings', count: 'findings' },
  { id: 'recoveries', label: 'Recoveries', icon: 'recoveries', count: 'recoveries' },
  { id: 'insights', label: 'Insights', icon: 'insights' },
  { id: 'ledger', label: 'Ledger', icon: 'payments' },
];
/** Ledger's pages, shown under it as secondary links (the same routes as its tabs, not copies). */
export const LEDGER_SUB = [{ id: 'payments', label: 'Payments' }, { id: 'vendors', label: 'Vendors' }];
/** The compact Workspace menu under NAV (Settings is in the account menu). */
export const WORKSPACE_NAV: NavEntry[] = [
  { id: 'ask', label: 'Ask Reclaim', icon: 'ask' },
  { id: 'audits', label: 'Audits', icon: 'database' },
  { id: 'reports', label: 'Reports', icon: 'doc' },
];
/** Every page, for search: the nav, the pages inside its sections, and the menus' pages. */
export const PAGES: NavEntry[] = [
  ...NAV.filter((n) => n.id !== 'ledger'),
  { id: 'approvals', label: 'Approvals', icon: 'approvals', count: 'approvals' },
  { id: 'payments', label: 'Payments', icon: 'payments' },
  { id: 'vendors', label: 'Vendors', icon: 'vendors' },
  ...WORKSPACE_NAV,
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'plans', label: 'Plans', icon: 'card' },
];

/** The nav item a route belongs to (Ledger and Recoveries hold several routes). */
export const navOf = (top: string | undefined) =>
  top === 'payments' || top === 'vendors' || top === 'ledger' ? 'ledger'
    : top === 'approvals' || top === 'inbox' ? 'recoveries' : top;

/** What each nav count counts; each matches a list on its page (amendment 4). */
const countMeans = (id: string) => ({
  findings: 'Findings to review',
  recoveries: 'Recoveries waiting on you',
} as Record<string, string>)[id];

export function Sidebar() {
  const { route, counts: findingCounts, recoveries } = useStore();
  const counts = { ...findingCounts, ...liveCounts(useRecoveryState(), recoveries) };
  const here = navOf(route.path[0]);
  const inWorkspace = WORKSPACE_NAV.some((n) => n.id === here);
  const [more, setMore] = useState(inWorkspace);
  const item = (id: string, label: string, icon: IconName, count?: number, badge?: number) => (
    <li key={id}>
      <a href={`#/${id}`} className={`nav-item ${here === id ? 'on' : ''}`} aria-current={here === id ? 'page' : undefined}>
        <Icon name={icon} />
        {label}
        {here === id && <span className="nav-hl" aria-hidden="true" />}
        {!!count && <span className="ct" title={countMeans(id)}>{count}</span>}
        {!!badge && <span className="nav-badge" title={`${badge} waiting for approval`}>{badge}</span>}
      </a>
    </li>
  );
  return (
    <aside className="side">
      <CompanyMenu />
      <ul className="nav">
        {NAV.map((n) => [
          item(n.id, n.label, n.icon, n.count && counts[n.count], n.id === 'recoveries' ? counts.approvals : undefined),
          n.id === 'ledger' && LEDGER_SUB.map((s) => {
            const on = route.path[0] === s.id || (s.id === 'payments' && route.path[0] === 'ledger');
            return (
              <li key={s.id}>
                <a href={`#/${s.id}`} className={`nav-sub ${on ? 'on' : ''}`} aria-current={on ? 'page' : undefined}>{s.label}</a>
              </li>
            );
          }),
        ])}
        <li>
          <button type="button" className="nav-group nav-more" aria-expanded={more || inWorkspace} onClick={() => setMore((m) => !m)}>
            Workspace <Icon name={more || inWorkspace ? 'chevU' : 'chevD'} />
          </button>
        </li>
        {(more || inWorkspace) && WORKSPACE_NAV.map((n) => item(n.id, n.label, n.icon))}
      </ul>
    </aside>
  );
}
