import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, Check, Mail, Sparkles, X } from 'lucide-react'
import { formatCurrency } from '@/lib/format'
import { loadAccountProjects } from '@/ledger/projects'
import { VENDOR_STATUS } from '@/recovery/vendorStatus'
import type { VendorUpdateStatus } from '@/ledger/caseState'
import { approvalsApi, type Proposal, type ProposalOrigin } from '@/lib/ai/gatewayClient'

const ORIGIN: Record<ProposalOrigin, string> = {
  user: 'You',
  job: 'Scheduled follow-up',
  inbound: 'Vendor reply',
  ai: 'AI suggestion',
  document: 'Uploaded document',
  return_match: 'Bank or ledger match',
}

const COMMAND: Record<string, string> = {
  vendor_update: 'Update the vendor’s status',
  followup: 'Set a follow-up date',
  followup_days: 'Set a follow-up date',
  contact_hold: 'Pause contact with this vendor',
  settlement: 'Record money back',
  close: 'Close the case',
  reconcile: 'Mark as reconciled',
}

const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })

/** One line saying what approving will do, in the case's own terms. */
function describe(p: Proposal): { title: string; detail: string | null; sends: boolean } {
  const pl = p.payload
  if (pl.kind === 'send_request') return { title: `Send the recovery request for ${formatCurrency(pl.amountRequested)}`, detail: `To ${pl.to} · “${pl.subject}”`, sends: true }
  if (pl.kind === 'send_follow_up') return { title: `Send follow-up #${pl.sequence}`, detail: `To ${pl.to} · “${pl.subject}”`, sends: true }
  if (pl.kind === 'approve_request') return { title: `Approve the request for ${formatCurrency(pl.package.requestedAmount)}`, detail: `To ${pl.package.recipientEmail}`, sends: false }
  const input = pl.input ?? {}
  const bits = [
    typeof input.status === 'string' ? (VENDOR_STATUS[input.status as VendorUpdateStatus]?.label ?? input.status.replace(/_/g, ' ')) : null,
    typeof input.amount === 'number' ? formatCurrency(input.amount) : null,
    typeof input.at === 'number' && pl.command === 'followup' ? `on ${day.format(input.at)}` : null,
    typeof input.days === 'number' ? `in ${input.days} days` : null,
    typeof input.note === 'string' && pl.command !== 'vendor_update' ? input.note : typeof input.reason === 'string' ? input.reason : null,
  ].filter(Boolean)
  return { title: COMMAND[pl.command] ?? pl.command, detail: bits.join(' · ') || null, sends: false }
}

/**
 * "Waiting for your approval": everything Reclaim, a vendor reply or the AI
 * has prepared but that changes a case or reaches a vendor only once a person
 * approves it. Hidden when nothing is waiting.
 */
export function ApprovalsPanel({ vendorOf, onOpenCase }: { vendorOf: (findingId: string) => string | null; onOpenCase: (findingId: string) => void }) {
  const [items, setItems] = useState<Proposal[] | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setItems((await approvalsApi.list('pending')).proposals)
    } catch {
      setItems(null)
    }
  }, [])
  useEffect(() => void load(), [load])

  async function decide(p: Proposal, approve: boolean) {
    setBusy(p.id)
    setNotice(null)
    try {
      if (approve) {
        const { result } = await approvalsApi.approve(p)
        if (!result.ok) setNotice(`Couldn’t complete it (${result.code ?? 'unknown reason'}). Nothing was changed.`)
        await loadAccountProjects().catch(() => undefined)
      } else {
        await approvalsApi.reject(p)
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'That didn’t go through. Try again.')
    }
    setBusy(null)
    await load()
  }

  if (!items?.length && !notice) return null

  return (
    <section className="wk-panelcard" data-testid="approvals" aria-labelledby="rec-approvals">
      <div className="wk-panelcard-head">
        <div>
          <h2 id="rec-approvals">Waiting for your approval</h2>
          <p>Prepared for you. Nothing changes and nothing is sent until you approve it.</p>
        </div>
      </div>
      <div className="wk-panelcard-body wk-stack">
        {notice ? <p className="wk-table-sub" role="alert" style={{ color: 'var(--danger)' }}>{notice}</p> : null}
        <ul className="wk-approvals">
          {(items ?? []).map((p) => {
            const d = describe(p)
            const vendor = vendorOf(p.findingId)
            return (
              <li key={p.id} data-stale={p.stale || undefined}>
                <span className="wk-approvals-icon" aria-hidden="true">{p.origin === 'ai' ? <Sparkles /> : <Mail />}</span>
                <div className="wk-approvals-main">
                  <strong>{d.title}</strong>
                  {d.detail ? <span className="wk-approvals-detail">{d.detail}</span> : null}
                  <span className="wk-table-sub">
                    {ORIGIN[p.origin]} · {vendor ? <button type="button" className="wk-linklike" onClick={() => onOpenCase(p.findingId)}>{vendor}</button> : 'Case'} · {p.reason}
                  </span>
                  {p.stale ? (
                    <span className="wk-approvals-stale"><AlertTriangle aria-hidden="true" />The case changed since this was prepared. Open the case to check it first.</span>
                  ) : null}
                </div>
                <span className="wk-approvals-actions">
                  <button type="button" className="wk-btn" data-variant="ghost" data-size="sm" disabled={busy !== null} onClick={() => void decide(p, false)} aria-label={`Reject: ${d.title}`}>
                    <X aria-hidden="true" />Reject
                  </button>
                  <button type="button" className="wk-btn" data-variant="dark" data-size="sm" disabled={busy !== null || p.stale} onClick={() => void decide(p, true)} aria-label={`Approve: ${d.title}`}>
                    <Check aria-hidden="true" />{busy === p.id ? 'Working…' : d.sends ? 'Approve and send' : 'Approve'}
                  </button>
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
