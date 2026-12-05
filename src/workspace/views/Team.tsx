import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useOptionalAuth } from '@/lib/auth/AuthContext'
import { cancelInvite, changeRole, fetchTeam, inviteTeammate, removeTeammate, setSecondApprover, type TeamInvite, type TeamView } from '@/lib/teamApi'
import { ROLE_HINT, ROLE_LABEL } from '@/lib/workspace'
import { Switch } from '../Customize'

const INVITE_ROLES: Array<TeamInvite['role']> = ['member', 'admin', 'viewer']
const YOUR_ROLE = { owner: 'you own it', admin: 'you’re an admin', member: 'you’re a bookkeeper', viewer: 'you can view it' } as const
const when = (ts: number) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(ts))

/**
 * Settings → Team: who works in this workspace, who is invited, and whether a
 * second person has to approve each recovery request. Only signed-in accounts
 * have one; the server decides every change.
 */
export function TeamSettings() {
  const auth = useOptionalAuth()
  const user = auth?.user ?? null
  const [team, setTeam] = useState<TeamView | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<TeamInvite['role']>('member')
  const [busy, setBusy] = useState(false)
  const [switchTo, setSwitchTo] = useState('')
  const signedIn = Boolean(user && !user.isGuest)

  const load = useCallback(async () => {
    const result = await fetchTeam()
    if (result.ok) {
      setTeam(result.value)
      setProblem(null)
    } else setProblem(result.message)
  }, [])

  useEffect(() => {
    if (signedIn) void load()
  }, [signedIn, load])

  if (!signedIn) return null

  /** Runs one change; the server's answer replaces what is shown. */
  async function run(change: () => ReturnType<typeof fetchTeam>, done?: string) {
    setBusy(true)
    setNotice(null)
    const result = await change()
    setBusy(false)
    if (!result.ok) {
      setProblem(result.message)
      return false
    }
    setTeam(result.value)
    setProblem(null)
    if (done) setNotice(done)
    // The workspace's rule or the person's role may have changed what the rest of the app shows.
    void auth?.refreshAccount()
    return true
  }

  async function invite(event: FormEvent) {
    event.preventDefault()
    const address = email.trim()
    if (!address) return
    if (await run(() => inviteTeammate(address, role), `Invitation sent to ${address}. The link works for 7 days.`)) setEmail('')
  }

  async function leave() {
    if (!team || !window.confirm(`Leave ${team.workspace.name}? You'll lose access to its audits until someone invites you again.`)) return
    const me = team.members.find((m) => m.you)
    if (!me) return
    setBusy(true)
    const result = await removeTeammate(me.userId)
    setBusy(false)
    if (!result.ok) return setProblem(result.message)
    window.location.assign('/audit')
  }

  async function open(id: string) {
    if (!auth || !id) return
    setBusy(true)
    const result = await auth.switchWorkspace(id)
    setBusy(false)
    if (!result.ok) setProblem(result.message)
  }

  const ws = team?.workspace ?? user?.workspace ?? null
  const others = (team?.workspaces ?? user?.workspaces ?? []).filter((w) => w.id !== ws?.id)

  return (
    <section className="wk-section" aria-labelledby="settings-team" data-testid="team-settings">
      <div className="wk-section-head">
        <h2 className="wk-display wk-h2" id="settings-team">Team</h2>
        {ws ? <p>{ws.personal ? 'Your workspace' : `${ws.name}, ${ws.ownerName}'s workspace`} · {YOUR_ROLE[ws.role]}</p> : null}
      </div>

      {problem ? <p className="wk-field-hint" role="alert" style={{ color: 'var(--danger)', marginBottom: 12 }}>{problem}</p> : null}
      {notice ? <p className="wk-field-hint" role="status" style={{ marginBottom: 12 }}>{notice}</p> : null}

      {others.length ? (
        <div className="wk-card" style={{ marginBottom: 16 }}>
          <p style={{ fontWeight: 500 }}>Open another workspace</p>
          <p className="wk-dim" style={{ marginTop: 4, fontSize: 13 }}>You're in {others.length + 1} workspaces. Each keeps its own audits.</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <label className="wk-select">
              <span className="wk-sr-only">Workspace to open</span>
              <select value={switchTo} onChange={(event) => setSwitchTo(event.target.value)}>
                <option value="">Choose a workspace</option>
                {others.map((w) => <option key={w.id} value={w.id}>{w.personal ? `${w.name} (yours)` : `${w.name} · ${ROLE_LABEL[w.role]}`}</option>)}
              </select>
            </label>
            <button type="button" className="wk-btn" data-variant="outline" data-size="sm" disabled={!switchTo || busy} onClick={() => void open(switchTo)}>Open</button>
          </div>
        </div>
      ) : null}

      <div className="wk-card-flat">
        <ul className="wk-list" aria-label="People in this workspace">
          {(team?.members ?? []).map((member) => (
            <li key={member.userId}>
              <div>
                <div style={{ fontWeight: 500 }}>{member.name}{member.you ? ' (you)' : ''}</div>
                <div className="wk-table-sub">{member.email} · joined {when(member.joinedAt)}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {ws?.can.manageTeam && member.role !== 'owner' && !member.you ? (
                  <>
                    <label className="wk-select">
                      <span className="wk-sr-only">Role for {member.name}</span>
                      <select value={member.role} disabled={busy} onChange={(event) => void run(() => changeRole(member.userId, event.target.value as TeamInvite['role']), `${member.name} is now ${ROLE_LABEL[event.target.value as TeamInvite['role']].toLowerCase()}.`)}>
                        {INVITE_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                      </select>
                    </label>
                    <button type="button" className="wk-btn" data-variant="ghost" data-size="sm" disabled={busy} onClick={() => window.confirm(`Remove ${member.name} from ${ws.name}? They lose access straight away.`) && void run(() => removeTeammate(member.userId), `${member.name} was removed.`)}>Remove</button>
                  </>
                ) : (
                  <span className="wk-chip" data-tone={member.role === 'owner' ? 'done' : 'quiet'}>{ROLE_LABEL[member.role]}</span>
                )}
              </div>
            </li>
          ))}
          {(team?.invites ?? []).map((pending) => (
            <li key={pending.id}>
              <div>
                <div style={{ fontWeight: 500 }}>{pending.email}</div>
                <div className="wk-table-sub">Invited as {ROLE_LABEL[pending.role].toLowerCase()} · link works until {when(pending.expiresAt)}</div>
              </div>
              <button type="button" className="wk-btn" data-variant="ghost" data-size="sm" disabled={busy} onClick={() => void run(() => cancelInvite(pending.id), `The invitation to ${pending.email} was cancelled.`)}>Cancel invitation</button>
            </li>
          ))}
          {team === null && !problem ? <li><div className="wk-table-sub">Loading the team…</div></li> : null}
        </ul>
      </div>

      {ws?.can.manageTeam ? (
        <form className="wk-card wk-stack" style={{ marginTop: 16 }} onSubmit={(event) => void invite(event)} aria-label="Invite someone">
          <p style={{ fontWeight: 500 }}>Invite someone</p>
          <div className="wk-fields">
            <div className="wk-field">
              <label htmlFor="invite-email">Their work email</label>
              <input id="invite-email" type="email" className="wk-input" autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@business.com" />
            </div>
            <div className="wk-field">
              <label htmlFor="invite-role">Role</label>
              <select id="invite-role" className="wk-input" value={role} onChange={(event) => setRole(event.target.value as TeamInvite['role'])}>
                {INVITE_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </select>
            </div>
          </div>
          <p className="wk-field-hint">{ROLE_HINT[role]}</p>
          <div>
            <button type="submit" className="wk-btn" data-variant="primary" data-size="sm" disabled={busy || !email.trim()}>Send invitation</button>
          </div>
        </form>
      ) : null}

      {ws ? (
        <div className="wk-card" style={{ marginTop: 16 }}>
          {ws.can.manageTeam ? (
            <Switch
              checked={ws.secondApprover}
              onChange={(next) => void run(() => setSecondApprover(next), next ? 'From now on, someone other than the person who prepared a request has to approve it.' : 'One person can prepare and approve a request again.')}
              title="A second person approves every request"
              detail={(team?.members.length ?? ws.memberCount) < 2 ? 'Invite someone first: this needs at least two people.' : 'Whoever prepares a recovery request can’t also approve it. Bookkeepers can never approve.'}
            />
          ) : (
            <p className="wk-dim" style={{ fontSize: 13 }}>
              {ws.secondApprover ? 'Every recovery request needs a second person to approve it.' : ws.can.approve ? 'You can approve recovery requests.' : 'Recovery requests you prepare go to the owner or an admin to approve.'}
            </p>
          )}
        </div>
      ) : null}

      {ws && !ws.personal ? (
        <div style={{ marginTop: 16 }}>
          <button type="button" className="wk-btn" data-variant="ghost" data-size="sm" disabled={busy} onClick={() => void leave()}>Leave {ws.name}</button>
        </div>
      ) : null}
    </section>
  )
}
