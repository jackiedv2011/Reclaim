// #/settings on live data, in V4's settings layout (settings.css: the settings nav, a rounded page, .card groups of rows).
// Only settings the app really keeps: the account (with the business name vendor letters carry), appearance,
// team, plan and billing, connected accounts, your data and this audit. Team, billing, connections and account data
// reuse the live components (in a .wk frame) so their server calls and dialogs stay exactly as they are.
import { useState, type ReactNode } from 'react';
import { overviewSummary } from '@/ledger/views';
import type { LedgerEnvironment } from '@/ledger/store';
import { useOptionalAuth } from '@/lib/auth/AuthContext';
import { TERMS_VERSION } from '@/legal/terms';
import { PlanBilling } from '@/components/plan/PlanBilling';
import { QuickBooksSettings } from '@/components/audit/QuickBooksSource';
import { GmailSettings } from '@/components/gmail/Gmail';
import { AiSettings } from '@/components/ai/AiSettings';
import { AccountData } from '@/workspace/views/AccountData';
import { TeamSettings } from '@/workspace/views/Team';
import { ladder } from '@/workspace/selectors';
import type { ResolvedTheme, ThemeChoice } from '@/workspace/theme';
import { Icon, type IconName } from '../../components/Icon';
import { Button } from '../../components/primitives';
import { useStore } from '../../store';
import { saveBusinessName } from './Setup';
import '../../styles/settings.css';

export interface AccountSettingsProps {
  /** Null before the first audit: the account settings still work, the audit's own parts are left out. */
  env: LedgerEnvironment | null;
  onClear: () => void;
  theme: ThemeChoice;
  resolvedTheme: ResolvedTheme;
  onThemeChange: (choice: ThemeChoice) => void;
}

const when = (ts: number | null | undefined) =>
  ts ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(ts)) : '—';
const THEMES: { value: ThemeChoice; label: string }[] = [{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }];

const TABS: { id: string; label: string; icon: IconName; signedIn?: boolean }[] = [
  { id: 'account', label: 'Account', icon: 'person' },
  { id: 'team', label: 'Team', icon: 'team', signedIn: true },
  { id: 'plan', label: 'Plan & billing', icon: 'card' },
  { id: 'connections', label: 'Connected accounts', icon: 'link', signedIn: true },
  { id: 'data', label: 'Your data', icon: 'database' },
];

/** One settings row: tile, title and description, then whatever sits at the right. */
const Row = ({ icon, title, desc, children }: { icon: IconName; title: ReactNode; desc?: ReactNode; children?: ReactNode }) => (
  <div className="srow">
    <span className="tile"><Icon name={icon} /></span>
    <div className="txt"><b>{title}</b>{desc && <span>{desc}</span>}</div>
    {children}
  </div>
);

/** The name vendor letters are signed with: the one set at setup, else the sign-up company. Save shows once it changes. */
function BusinessName() {
  const auth = useOptionalAuth()!;
  const saved = auth.user?.onboardingProfile?.businessName || auth.user?.company || '';
  const [name, setName] = useState(saved);
  const [saving, setSaving] = useState(false);
  return (
    <form className="val" onSubmit={async (e) => {
      e.preventDefault();
      setSaving(true);
      await saveBusinessName(auth, name).finally(() => setSaving(false));
    }}>
      <input className="input" aria-label="Business name" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} />
      {name.trim() !== saved && <Button type="submit" disabled={saving}>Save</Button>}
    </form>
  );
}

/** Live settings components keep the old workspace's styles inside this frame. */
const Live = ({ children }: { children: ReactNode }) => <div className="wk v4-embed">{children}</div>;

export function AccountSettings({ env, onClear, theme, resolvedTheme, onThemeChange }: AccountSettingsProps) {
  const auth = useOptionalAuth();
  const user = auth?.user ?? null;
  const signedIn = !!user && !user.isGuest;
  const ws = signedIn ? user.workspace ?? null : null;
  const tabs = TABS.filter((t) => signedIn || !t.signedIn);
  const asked = useStore()?.route.query.get('tab');
  const tab = tabs.find((t) => t.id === asked) ?? tabs[0];
  const s = env ? overviewSummary(env) : null;

  return (
    <div className="v4-set">
      <nav className="snav" aria-label="Settings">
        <a className="sback" href="#/home"><Icon name="chevL" />Back to app</a>
        <div className="sgrp">
          <span className="head">Settings</span>
          {tabs.map((t) => (
            <a key={t.id} href={`#/settings?tab=${t.id}`} className={t.id === tab.id ? 'sel' : ''} aria-current={t.id === tab.id ? 'page' : undefined}>
              {t.id === tab.id && <span className="nav-hl" aria-hidden="true" />}<Icon name={t.icon} />{t.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="canvas">
        <div className="crumb"><Icon name="chevL" />Settings</div>
        <div className="column" key={tab.id}>
          <h1>{tab.label}</h1>

          {tab.id === 'account' && <>
            <section>
              <h2>You</h2>
              {signedIn ? (
                <div className="card group">
                  <Row icon="idcard" title="Name"><span className="val">{user.name}</span></Row>
                  <Row icon="mail" title="Email"><span className="val">{user.email}</span></Row>
                  <Row icon="entity" title="Company"><span className="val">{user.company || '—'}</span></Row>
                  <Row icon="form" title="Business name" desc="It appears on the recovery letters you send vendors."><BusinessName /></Row>
                  <Row icon="calendar" title="Member since"><span className="val">{when(user.createdAt)}</span></Row>
                </div>
              ) : (
                <div className="card group">
                  <Row icon="person" title="You’re in a guest session" desc="Audits in a guest session are kept in this browser only. Create an account to keep them behind a log-in.">
                    <a className="btn primary" href="/signup">Create an account</a>
                  </Row>
                </div>
              )}
            </section>
            <section>
              <h2>Appearance</h2>
              <div className="card group">
                <Row icon="sun" title="Theme" desc={theme === 'system' ? `Following your device, which is set to ${resolvedTheme}.` : `Pinned to ${theme}, whatever your device is set to.`}>
                  <label className="chip pick">
                    <span>{THEMES.find((t) => t.value === theme)?.label}</span><Icon name="chevD" className="chip-caret" />
                    <select aria-label="Theme" value={theme} onChange={(e) => onThemeChange(e.target.value as ThemeChoice)}>
                      {THEMES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </label>
                </Row>
              </div>
            </section>
            <section>
              <h2>Legal</h2>
              <div className="card group">
                <Row icon="doc" title="Terms of Service" desc={user?.termsAcceptedAt ? `Accepted ${when(user.termsAcceptedAt)} · version ${user.termsVersion ?? TERMS_VERSION}` : `Current version ${TERMS_VERSION}`}>
                  <a className="link" href="/terms">Read</a>
                </Row>
                <Row icon="lock" title="Privacy Policy" desc="How Reclaim handles account details and uploaded financial data.">
                  <a className="link" href="/privacy">Read</a>
                </Row>
              </div>
            </section>
          </>}

          {tab.id === 'team' && <Live><TeamSettings /></Live>}

          {tab.id === 'plan' && <>
            <p className="expl">Every plan runs every check. <a href="#/plans">Compare plans <Icon name="arrowR" /></a></p>
            {ws && !ws.personal ? (
              <section>
                <div className="card group">
                  <Row icon="card" title={`${ws.name} is on ${ws.ownerName}’s plan`} desc="Its billing is managed in their account. Your own plan applies in your own workspace." />
                </div>
              </section>
            ) : (
              <Live><PlanBilling recovered={env ? ladder(env).recovered : 0} /></Live>
            )}
          </>}

          {tab.id === 'connections' && <>
            {ws && !ws.can.manageIntegrations ? (
              <section>
                <div className="card group">
                  <Row icon="link" title={`Connected by ${ws.ownerName} or an admin`} desc={`QuickBooks and Gmail for ${ws.name} are managed by them. You can still pull new QuickBooks payments into an audit.`} />
                </div>
              </section>
            ) : (
              <Live><div className="wk-stack"><QuickBooksSettings bare /><GmailSettings /></div></Live>
            )}
            <Live><AiSettings /></Live>
          </>}

          {tab.id === 'data' && <>
            <Live><AccountData /></Live>
            {s && (
              <section>
                <h2>This audit</h2>
                <div className="card group">
                  <Row icon="database" title="Records held"><span className="val num">{s.recordCount.toLocaleString('en-US')}</span></Row>
                  <Row icon="findings" title="Open findings"><span className="val num">{s.readyToVerifyCount + s.needsContextCount + s.worthNotingCount}</span></Row>
                  <Row icon="lock" title="Stored"><span className="val">{signedIn ? (ws && !ws.personal ? `${ws.name}’s workspace (server)` : 'Your account (server)') : 'This browser only'}</span></Row>
                  <Row icon="x" title="Delete this audit" desc={signedIn
                    ? ws && (!ws.personal || ws.memberCount > 1)
                      ? `Removes every record, finding, decision and recovery note in it from ${ws.name}, for everyone in the workspace. It cannot be undone.`
                      : 'Removes every record, finding, decision and recovery note in it from your account, on every device. It cannot be undone.'
                    : 'This ledger lives in this browser’s storage and has never left this device. Deleting it removes every record, finding and decision in it, and cannot be undone.'}>
                    {ws && !ws.can.deleteAudits
                      ? <span className="val">Owner or admin only</span>
                      : <Button kind="danger" onClick={onClear}>Delete this audit</Button>}
                  </Row>
                </div>
              </section>
            )}
          </>}
        </div>
      </div>
    </div>
  );
}
