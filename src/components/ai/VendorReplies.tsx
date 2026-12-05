import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, Copy, Sparkles } from 'lucide-react'
import { formatCurrency } from '@/lib/format'
import { AiConsentSheet } from './AiConsentSheet'
import { AiRequestError, repliesApi, type ReplyCategory, type VendorReply } from '@/lib/ai/gatewayClient'

const CATEGORY: Record<ReplyCategory, { label: string; tone?: 'accent' | 'quiet' | 'danger' }> = {
  refund_or_credit_commitment: { label: 'Will refund or credit', tone: 'accent' },
  already_refunded: { label: 'Says it’s already refunded', tone: 'accent' },
  partial_acceptance: { label: 'Agrees to part', tone: 'accent' },
  acknowledgement: { label: 'Acknowledged' },
  request_for_information: { label: 'Needs more information' },
  dispute: { label: 'Disputes it', tone: 'danger' },
  payment_not_found: { label: 'Can’t find the payment', tone: 'danger' },
  wrong_contact: { label: 'Wrong contact', tone: 'quiet' },
  unclear: { label: 'Unclear', tone: 'quiet' },
  unknown: { label: 'Not sorted', tone: 'quiet' },
}

const when = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

/**
 * Vendor replies on a case: the reply-to address for this request, every
 * reply that came in, what Reclaim's rules made of it, and an optional AI
 * reading. A reading only ever prepares a suggestion in "Waiting for your
 * approval"; it never changes the case by itself.
 */
export function VendorReplies({ projectId, findingId }: { projectId: string; findingId: string }) {
  const [replies, setReplies] = useState<VendorReply[] | null>(null)
  const [address, setAddress] = useState<string | null>(null)
  const [hasRoute, setHasRoute] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [consentFor, setConsentFor] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [{ messages }, { routes }] = await Promise.all([repliesApi.list(projectId, findingId), repliesApi.routes(projectId, findingId)])
      setReplies([...messages].sort((a, b) => b.receivedAt - a.receivedAt))
      setHasRoute(routes.some((r) => !r.revokedAt))
    } catch {
      setReplies(null)
    }
  }, [projectId, findingId])
  useEffect(() => void load(), [load])

  if (!replies) return null

  async function makeAddress() {
    setBusy('address')
    setNotice(null)
    try {
      setAddress((await repliesApi.newAddress(projectId, findingId)).address)
      setHasRoute(true)
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Couldn’t create a reply address.')
    }
    setBusy(null)
  }

  async function sort(id: string, consentId: string | null = null) {
    setBusy(id)
    setNotice(null)
    try {
      const out = await repliesApi.classify(id, consentId)
      setNotice(
        out.source === 'deterministic'
          ? `AI didn’t run (${out.reason ?? 'not available'}). Reclaim’s own reading stays.`
          : out.proposal
            ? 'AI read it. Its suggested update is in Recoveries → Waiting for your approval.'
            : 'AI read it. Nothing to change on the case.',
      )
      await load()
    } catch (err) {
      if (err instanceof AiRequestError && (err.code === 'ai_consent_required' || err.code === 'ai_off')) setConsentFor(id)
      else setNotice(err instanceof Error ? err.message : 'Couldn’t sort this reply.')
    }
    setBusy(null)
  }

  return (
    <section className="wk-panelcard" data-testid="vendor-replies" aria-labelledby="case-replies">
      <div className="wk-panelcard-head">
        <div>
          <h2 id="case-replies">Vendor replies</h2>
          <p>{replies.length ? `${replies.length} ${replies.length === 1 ? 'reply' : 'replies'}, newest first.` : 'Replies to this request show up here.'}</p>
        </div>
      </div>
      <div className="wk-panelcard-body wk-stack">
        {address ? (
          <div className="wk-callout">
            <Copy aria-hidden="true" />
            <p>
              Put <strong className="wk-replies-address">{address}</strong> in Cc or Reply-To. Replies sent to it land on this case.{' '}
              <button type="button" className="wk-linklike" onClick={() => void navigator.clipboard?.writeText(address)}>Copy</button>
            </p>
          </div>
        ) : (
          <p className="wk-field-hint">
            {hasRoute ? 'A reply address is active for this request. ' : 'Give the vendor a reply address so their answer lands on this case. '}
            <button type="button" className="wk-linklike" disabled={busy !== null} onClick={() => void makeAddress()}>
              {hasRoute ? 'Make a new address' : 'Create a reply address'}
            </button>
          </p>
        )}

        {replies.length ? (
          <ul className="wk-replies">
            {replies.map((m) => {
              const cat = m.classification ? CATEGORY[m.classification.category] : null
              return (
                <li key={m.id} data-quarantined={m.status === 'quarantined' || undefined}>
                  <div className="wk-replies-head">
                    <strong>{m.fromName || m.from || 'Vendor'}</strong>
                    <span className="wk-table-sub">{when.format(m.receivedAt)}</span>
                    {cat ? (
                      <span className="wk-chip" data-tone={cat.tone === 'danger' ? undefined : cat.tone} data-danger={cat.tone === 'danger' || undefined}>
                        {cat.label}{m.classification?.amount ? ` · ${formatCurrency(m.classification.amount)}` : ''}
                        {m.classification?.source === 'ai' ? ' · AI' : ''}
                      </span>
                    ) : null}
                  </div>
                  {m.status === 'quarantined' ? (
                    <p className="wk-approvals-stale">
                      <AlertTriangle aria-hidden="true" />
                      Held back for safety{m.reasons.length ? ` (${m.reasons.join(', ').replace(/_/g, ' ')})` : ''}. Read it carefully and record the vendor’s answer yourself.
                    </p>
                  ) : null}
                  <p className="wk-replies-subject">{m.subject}</p>
                  <p className="wk-replies-body">{m.reply}</p>
                  {m.status === 'accepted' ? (
                    <div className="wk-actions">
                      <button type="button" className="wk-btn" data-variant="outline" data-size="sm" disabled={busy !== null} onClick={() => void sort(m.id)}>
                        <Sparkles aria-hidden="true" />{busy === m.id ? 'Reading…' : 'Read it with AI'}
                      </button>
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>
        ) : null}

        {notice ? <p className="wk-table-sub" role="status">{notice}</p> : null}
      </div>

      {consentFor ? (
        <AiConsentSheet
          open
          onOpenChange={(open) => !open && setConsentFor(null)}
          task="classify_supplier_reply"
          projectId={projectId}
          findingId={findingId}
          input={{ messageId: consentFor }}
          onAllowed={(consentId) => void sort(consentFor, consentId)}
        />
      ) : null}
    </section>
  )
}
