import { overviewSummary } from '@/ledger/views'
import type { LedgerEnvironment } from '@/ledger/store'
import { useOptionalAuth } from '@/lib/auth/AuthContext'
import { TERMS_VERSION } from '@/legal/terms'
import { Facts } from './Reports'
import { CustomizeControls } from '../Customize'
import { PlanBilling } from '@/components/plan/PlanBilling'
import { QuickBooksSettings } from '@/components/audit/QuickBooksSource'
import { AccountData } from './AccountData'
import { GmailSettings } from '@/components/gmail/Gmail'
import { AiSettings } from '@/components/ai/AiSettings'
import { TeamSettings } from './Team'
import { ladder } from '../selectors'
import type { ResolvedTheme, ThemeChoice } from '@/workspace/theme'

function when(ts: number | null): string {
  if (!ts) return '—'
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(ts))
}

const THEME_OPTIONS: Array<{ value: ThemeChoice; label: string }> = [
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
  { value: 'dark', label: 'Dark' },
]

interface SettingsViewProps {
  /** Null before the first audit: the account settings still work, the audit's own parts are left out. */
  env: LedgerEnvironment | null
  onClear: () => void
  /** Reopens onboarding with the answers already given, to change them. */
  onEditOnboarding?: () => void
  theme: ThemeChoice
  resolvedTheme: ResolvedTheme
  onThemeChange: (choice: ThemeChoice) => void
}

/** Account, appearance, legal, and the one destructive action — deliberately small. */
export function SettingsView({ env, onClear, onEditOnboarding, theme, resolvedTheme, onThemeChange }: SettingsViewProps) {
  const s = env ? overviewSummary(env) : null
  const auth = useOptionalAuth()
  const user = auth?.user ?? null
  const recovered = env ? ladder(env).recovered : 0

  return (
    <>
      <section className="wk-section">
        <h2 className="wk-display wk-h2">Account</h2>
        {user && !user.isGuest ? (
          <Facts
            rows={[
              ['Name', user.name],
              ['Email', user.email],
              ['Company', user.company || '—'],
              ['Member since', when(user.createdAt)],
            ]}
          />
        ) : (
          <div className="wk-card">
            <p style={{ fontWeight: 500 }}>You're in a guest session.</p>
            <p className="wk-dim" style={{ marginTop: 4, fontSize: 13, maxWidth: 560 }}>
              Audits in a guest session are kept in this browser only. Create an account to keep them behind a log-in.
            </p>
            <a className="wk-btn" data-variant="primary" data-size="sm" style={{ marginTop: 16 }} href="/signup">
              Create an account
            </a>
          </div>
        )}
      </section>

      <TeamSettings />

      <section className="wk-section" aria-labelledby="settings-appearance">
        <div className="wk-section-head">
          <h2 className="wk-display wk-h2" id="settings-appearance">Appearance and layout</h2>
          <p>Saved in this browser</p>
        </div>
        <div className="wk-card wk-settings-prefs">
          <CustomizeControls />
        </div>
      </section>

      {user?.workspace && !user.workspace.personal ? (
        <section className="wk-section">
          <h2 className="wk-display wk-h2">Plan</h2>
          <div className="wk-card">
            <p className="wk-dim" style={{ fontSize: 13 }}>{user.workspace.name} is on {user.workspace.ownerName}’s plan, and its billing is managed in their account. Your own plan applies in your own workspace.</p>
          </div>
        </section>
      ) : (
        <PlanBilling recovered={recovered} />
      )}

      {user && !user.isGuest ? (
        <section className="wk-section" data-testid="connected-accounts">
          <h2 className="wk-display wk-h2">Connected accounts</h2>
          {user.workspace && !user.workspace.can.manageIntegrations ? (
            <div className="wk-card">
              <p className="wk-dim" style={{ fontSize: 13 }}>QuickBooks and Gmail for {user.workspace.name} are connected by {user.workspace.ownerName} or an admin. You can still pull new QuickBooks payments into an audit.</p>
            </div>
          ) : (
            <div className="wk-stack">
              <QuickBooksSettings bare />
              <GmailSettings />
            </div>
          )}
        </section>
      ) : null}

      {user && !user.isGuest ? <AiSettings /> : null}

      <section className="wk-section">
        <h2 className="wk-display wk-h2">Appearance</h2>
        <div className="wk-card">
          <div className="wk-seg" data-active={THEME_OPTIONS.findIndex((option) => option.value === theme)} role="radiogroup" aria-label="Appearance">
            <span className="wk-seg-thumb" aria-hidden="true" />
            {THEME_OPTIONS.map((option) => (
              <label key={option.value} className="wk-seg-option">
                <input type="radio" name="reclaim-appearance" value={option.value} checked={theme === option.value} onChange={() => onThemeChange(option.value)} />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
          <p className="wk-dim" style={{ marginTop: 14, fontSize: 13 }}>
            {theme === 'system' ? `Following your device, which is set to ${resolvedTheme}.` : `Pinned to ${theme}, whatever your device is set to.`}
          </p>
        </div>
      </section>

      <section className="wk-section">
        <h2 className="wk-display wk-h2">Your setup</h2>
        <div className="wk-card-flat">
          <ul className="wk-list">
            <li>
              <div>
                <div style={{ fontWeight: 500 }}>Setup answers</div>
                <div className="wk-table-sub">Your business, where your payments live and how much Reclaim should do.</div>
              </div>
              <button type="button" className="wk-btn" data-variant="outline" data-size="sm" onClick={onEditOnboarding}>
                {user?.onboardingProfile ? 'Edit answers' : 'Answer them'}
              </button>
            </li>
            {env ? (
              <li>
                <div>
                  <div style={{ fontWeight: 500 }}>Dashboard tour</div>
                  <div className="wk-table-sub">A walk through every part of the sidebar and what each page is for.</div>
                </div>
                <button type="button" className="wk-btn" data-variant="outline" data-size="sm" onClick={() => window.dispatchEvent(new Event('reclaim:tour'))}>
                  Take the tour again
                </button>
              </li>
            ) : null}
          </ul>
        </div>
      </section>

      <section className="wk-section">
        <h2 className="wk-display wk-h2">Legal</h2>
        <div className="wk-card-flat">
          <ul className="wk-list">
            <li>
              <div>
                <div style={{ fontWeight: 500 }}>Terms of Service</div>
                <div className="wk-table-sub">
                  {user && user.termsAcceptedAt
                    ? `Accepted ${when(user.termsAcceptedAt)} · version ${user.termsVersion ?? TERMS_VERSION}`
                    : `Current version ${TERMS_VERSION}`}
                </div>
              </div>
              <a className="wk-link" href="/terms">
                Read
              </a>
            </li>
            <li>
              <div>
                <div style={{ fontWeight: 500 }}>Privacy Policy</div>
                <div className="wk-table-sub">How Reclaim handles account details and uploaded financial data.</div>
              </div>
              <a className="wk-link" href="/privacy">
                Read
              </a>
            </li>
          </ul>
        </div>
      </section>

      <AccountData />

      {s ? <section className="wk-section">
        <h2 className="wk-display wk-h2">This audit's data</h2>
        <Facts
          rows={[
            ['Records held', String(s.recordCount)],
            ['Open findings', String(s.readyToVerifyCount + s.needsContextCount + s.worthNotingCount)],
            ['Stored', user && !user.isGuest ? (user.workspace && !user.workspace.personal ? `${user.workspace.name}'s workspace (server)` : 'Your account (server)') : 'This browser only'],
          ]}
        />
        <div className="wk-card">
          <p style={{ fontWeight: 500 }}>Delete this audit</p>
          <p className="wk-dim" style={{ marginTop: 4, fontSize: 13, maxWidth: 560 }}>
            {user && !user.isGuest
              ? user.workspace && (!user.workspace.personal || user.workspace.memberCount > 1)
                ? `Deleting it removes every record, finding, decision and recovery note in it from ${user.workspace.name}, for everyone in the workspace. It cannot be undone.`
                : 'Deleting it removes every record, finding, decision and recovery note in it from your account, on every device. It cannot be undone.'
              : "This ledger lives in your browser's local storage and has never left this device. Deleting it removes every record, finding and decision in it, and cannot be undone."}
          </p>
          {user?.workspace && !user.workspace.can.deleteAudits ? (
            <p className="wk-field-hint" style={{ marginTop: 12 }}>Only the owner or an admin of {user.workspace.name} can delete an audit.</p>
          ) : (
            <button type="button" className="wk-btn" data-variant="danger" data-size="sm" style={{ marginTop: 16 }} onClick={onClear}>
              Delete this audit
            </button>
          )}
        </div>
      </section> : null}
    </>
  )
}
