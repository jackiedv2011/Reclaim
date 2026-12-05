import { useCallback, useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Switch } from '@/workspace/Customize'
import { aiApi, taskLabel, type AiInvocation, type AiPolicyView } from '@/lib/ai/gatewayClient'

const when = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

const OUTCOME: Record<AiInvocation['outcome'], { label: string; tone?: 'done' | 'quiet' | 'danger' }> = {
  ok: { label: 'Done', tone: 'done' },
  running: { label: 'Running', tone: 'quiet' },
  rejected: { label: 'Discarded: broke a rule', tone: 'danger' },
  refused: { label: 'Declined by the AI', tone: 'quiet' },
  failed: { label: 'Failed', tone: 'danger' },
  timeout: { label: 'Timed out', tone: 'danger' },
  budget: { label: 'Daily limit reached', tone: 'quiet' },
}

/**
 * Settings → AI. The account's one switch, which tasks run without asking,
 * and a log of every call. AI never runs on its own: only when someone clicks.
 */
export function AiSettings() {
  const [view, setView] = useState<AiPolicyView | null>(null)
  const [log, setLog] = useState<AiInvocation[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [policy, activity] = await Promise.all([aiApi.policy(), aiApi.invocations().catch(() => ({ invocations: [] }))])
      setView(policy)
      setLog(activity.invocations)
    } catch {
      setView(null)
    }
  }, [])
  useEffect(() => void load(), [load])

  if (!view) return null
  const on = view.policy.mode === 'on_demand'
  const configured = view.tasks.some((t) => t.provider)
  const standing = view.consents.filter((c) => c.scope === 'field_set' && !c.revoked_at)

  async function act(fn: () => Promise<unknown>, failure: string) {
    setBusy(true)
    setError(null)
    try {
      await fn()
    } catch (err) {
      setError(err instanceof Error ? err.message : failure)
    }
    await load()
    setBusy(false)
  }

  return (
    <section className="wk-section" data-testid="ai-settings" aria-labelledby="settings-ai">
      <div className="wk-section-head">
        <h2 className="wk-display wk-h2" id="settings-ai">AI</h2>
        <p>Only runs when you ask</p>
      </div>

      <div className="wk-card wk-stack">
        <p className="wk-ai-promise">
          <ShieldCheck aria-hidden="true" />
          Before anything is sent, vendor names, invoice numbers and dates are swapped for placeholders. You see exactly what goes out, and nothing reaches a vendor without your approval.
        </p>
        <Switch
          checked={on}
          disabled={busy || !configured}
          onChange={(next) => void act(() => aiApi.setMode(next ? 'on_demand' : 'off'), 'Couldn’t change the AI setting.')}
          title="Use AI when I ask"
          detail={
            !configured
              ? 'AI isn’t set up on this server yet.'
              : on
                ? 'On. Buttons like “Draft with AI” work, and you see what is sent first.'
                : 'Off. Letters are written from Reclaim’s templates only.'
          }
        />
        {error ? <p className="wk-table-sub" role="alert" style={{ color: 'var(--danger)' }}>{error}</p> : null}
      </div>

      {on ? (
        <div className="wk-card-flat">
          <p style={{ fontWeight: 500 }}>What AI can do</p>
          <p className="wk-table-sub" style={{ marginTop: 4 }}>Tasks marked “Asks each time” show you what they will send before every run.</p>
          <ul className="wk-list" style={{ marginTop: 8 }}>
            {view.tasks.map((task) => {
              const label = taskLabel(task.id)
              const consent = standing.find((c) => c.task === task.id)
              return (
                <li key={task.id}>
                  <div>
                    <div style={{ fontWeight: 500 }}>{label.title}</div>
                    <div className="wk-table-sub">{label.detail}</div>
                  </div>
                  {consent ? (
                    <span className="wk-ai-task-state">
                      <span className="wk-chip" data-tone="accent">Always allowed</span>
                      <button type="button" className="wk-btn" data-variant="ghost" data-size="sm" disabled={busy} onClick={() => void act(() => aiApi.revoke(consent.id), 'Couldn’t revoke.')}>
                        Revoke
                      </button>
                    </span>
                  ) : (
                    <span className="wk-chip" data-tone="quiet">Asks each time</span>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}

      {log.length ? (
        <div className="wk-card-flat">
          <p style={{ fontWeight: 500 }}>Activity</p>
          <p className="wk-table-sub" style={{ marginTop: 4 }}>Every AI request on this account, newest first.</p>
          <div className="wk-table-wrap" style={{ marginTop: 12 }}>
            <table className="wk-table" data-testid="ai-activity">
              <thead>
                <tr>
                  <th scope="col">When</th>
                  <th scope="col">Task</th>
                  <th scope="col">By</th>
                  <th scope="col">Result</th>
                </tr>
              </thead>
              <tbody>
                {[...log].sort((a, b) => b.started_at - a.started_at).slice(0, 25).map((row) => (
                  <tr key={row.id}>
                    <td>{when.format(row.started_at)}</td>
                    <td>{taskLabel(row.task).title}</td>
                    <td className="wk-table-sub">{row.actor}</td>
                    <td>
                      <span className="wk-chip" data-tone={OUTCOME[row.outcome]?.tone === 'danger' ? undefined : OUTCOME[row.outcome]?.tone} data-danger={OUTCOME[row.outcome]?.tone === 'danger' || undefined}>
                        {OUTCOME[row.outcome]?.label ?? row.outcome}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  )
}
