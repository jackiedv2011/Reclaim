import { useEffect, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { EyeOff, ShieldCheck, X } from 'lucide-react'
import { formatCurrency } from '@/lib/format'
import { FINDING_TYPE_LABELS } from '@/lib/labels'
import { DOCUMENT_KIND_LABEL, FACT_LABEL, aiApi, placeholdersIn, taskLabel, type AiPreview } from '@/lib/ai/gatewayClient'

/** What each placeholder stands for, in words a finance person uses. */
function hiddenName(ph: string): string {
  const base = ph.replace(/_\d+$/, '')
  return (
    { SUPPLIER: 'vendor name', INVOICE: 'invoice number', DATE: 'date', SENDER_NAME: 'your name', SENDER_BUSINESS: 'your business', EMAIL: 'email address', PHONE: 'phone number', PERSON: 'person’s name' } as Record<string, string>
  )[base] ?? base.toLowerCase().replace(/_/g, ' ')
}

const FIELD_LABEL: Record<string, string> = {
  checkType: 'Check', checkDescription: 'What the check found', method: 'Asking for', partial: 'Partial request',
  reply: 'Vendor reply', requestedAmount: 'Amount asked for', requestedMethod: 'Asked for', categories: 'Reply types',
  documentKind: 'Document', wanted: 'Looking for', lines: 'Lines sent', line: 'Line', reason: 'Why the rules couldn’t read it', text: 'Text',
}
/** Fixed lists that hold no customer data: shown as one line, not dumped. */
const SUMMARY: Record<string, string> = { categories: 'Reclaim’s fixed list of reply types to choose from (no account data)' }
const labelOf = (key: string) => FIELD_LABEL[key] ?? key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())

/** Internal codes the packet carries, shown the way the rest of the app words them. */
const CODE_LABEL: Record<string, Record<string, string>> = {
  checkType: FINDING_TYPE_LABELS,
  method: { refund: 'Refund', credit: 'Account credit', offset: 'Offset against our next payment' },
  requestedMethod: { refund: 'Refund', credit: 'Account credit', offset: 'Offset against our next payment' },
  documentKind: DOCUMENT_KIND_LABEL,
  wanted: FACT_LABEL,
  reason: { unlabelled_amount: 'An amount with no label', label_without_value: 'A label with no value', several_values: 'Several values on one line', ambiguous_date: 'A date that reads two ways', decimal_comma: 'A comma that may be a decimal point' },
  evidenceStrength: { strong: 'Strong', moderate: 'Moderate', weak: 'Weak' },
}

function Value({ name, value }: { name: string; value: unknown }) {
  if (SUMMARY[name]) return <span className="wk-dim">{SUMMARY[name]}</span>
  if (value === null || value === undefined || value === '') return <span className="wk-dim">—</span>
  if (typeof value === 'string' && CODE_LABEL[name]?.[value]) return <>{CODE_LABEL[name][value]}</>
  if (typeof value === 'number') return <>{/amount|paid/i.test(name) ? formatCurrency(value) : value}</>
  if (typeof value === 'boolean') return <>{value ? 'Yes' : 'No'}</>
  if (typeof value === 'string') {
    const parts = value.split(/(\[\[[A-Z0-9_]+\]\])/g).filter(Boolean)
    return (
      <>
        {parts.map((part, i) => {
          const ph = part.match(/^\[\[([A-Z0-9_]+)\]\]$/)?.[1]
          return ph ? <span key={i} className="wk-ai-ph" title={`Hidden: ${hiddenName(ph)}`}>{hiddenName(ph)}</span> : <span key={i}>{part}</span>
        })}
      </>
    )
  }
  if (Array.isArray(value)) {
    return (
      <ol className="wk-ai-packet-list">
        {value.map((item, i) => (
          <li key={i}>{typeof item === 'object' && item ? <Packet packet={item} /> : <Value name={name} value={item} />}</li>
        ))}
      </ol>
    )
  }
  return <Packet packet={value} />
}

function Packet({ packet }: { packet: unknown }) {
  if (!packet || typeof packet !== 'object') return <Value name="" value={packet} />
  return (
    <dl className="wk-ai-packet">
      {Object.entries(packet as Record<string, unknown>).map(([key, value]) => (
        <div key={key}>
          <dt>{labelOf(key)}</dt>
          <dd><Value name={key} value={value} /></dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * "Before AI runs": shows exactly what a task would send, with what was
 * hidden, then records the person's consent. Turning AI on for the account
 * happens here too the first time, so there is no separate setup step.
 */
export function AiConsentSheet({
  open,
  onOpenChange,
  task,
  projectId,
  findingId,
  input,
  onAllowed,
  onceOnly = false,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: string
  projectId: string
  findingId: string | null
  input: unknown
  onAllowed: (consentId: string) => void
  /** Tasks that send a document's own text take a one-time consent only. */
  onceOnly?: boolean
}) {
  const [preview, setPreview] = useState<AiPreview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const label = taskLabel(task)

  useEffect(() => {
    if (!open) return
    let live = true
    setPreview(null)
    setError(null)
    aiApi.preview(task, projectId, findingId, input).then(
      (p) => live && setPreview(p),
      (err: unknown) => live && setError(err instanceof Error ? err.message : 'Couldn’t prepare the preview.'),
    )
    return () => { live = false }
    // The input object is rebuilt each render; the preview only needs refreshing when the sheet opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task, projectId, findingId])

  async function allow(scope: 'packet' | 'field_set') {
    if (!preview) return
    setBusy(true)
    setError(null)
    try {
      if (preview.policy.mode === 'off') await aiApi.setMode('on_demand')
      const { consent } = await aiApi.consent(task, scope === 'packet' ? { scope, packetHash: preview.packetHash, projectId, findingId } : { scope })
      onOpenChange(false)
      onAllowed(consent.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Couldn’t record your permission.')
    } finally {
      setBusy(false)
    }
  }

  const hidden = preview ? placeholdersIn(preview.packet).map(hiddenName).filter((v, i, all) => all.indexOf(v) === i) : []

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="wk wk-overlay" />
        <Dialog.Content className="wk wk-sheet" aria-describedby="ai-consent-desc" data-testid="ai-consent">
          <div className="wk-sheet-grab" aria-hidden="true" />
          <div className="wk-sheet-head">
            <div>
              <Dialog.Title asChild>
                <h2>Before AI runs</h2>
              </Dialog.Title>
              <p id="ai-consent-desc">{label.title}: {label.detail}</p>
            </div>
            <Dialog.Close className="wk-icon-btn" aria-label="Close">
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>

          <div className="wk-sheet-body">
            {preview?.policy.mode === 'off' ? (
              <div className="wk-callout">
                <ShieldCheck aria-hidden="true" />
                <p>AI is off for this account. Allowing this turns it on, for requests you make only. You can turn it off any time in Settings.</p>
              </div>
            ) : null}

            {hidden.length ? (
              <div className="wk-callout">
                <EyeOff aria-hidden="true" />
                <p>
                  <strong>Hidden before sending:</strong> {hidden.join(', ')}. The AI sees placeholders and Reclaim puts the real details back in its answer.
                </p>
              </div>
            ) : null}

            <section aria-labelledby="ai-consent-sent">
              <h3 className="wk-ai-subhead" id="ai-consent-sent">Exactly what is sent</h3>
              {preview ? <Packet packet={preview.packet} /> : error ? null : <p className="wk-dim">Preparing the preview…</p>}
            </section>

            {preview?.provider ? (
              <p className="wk-table-sub">
                Sent to {preview.provider === 'anthropic' ? 'Anthropic' : preview.provider}
                {preview.model ? ` (${preview.model})` : ''}. Logged in Settings → AI.
              </p>
            ) : null}

            {error ? <p className="wk-table-sub" role="alert" style={{ color: 'var(--danger)' }}>{error}</p> : null}
          </div>

          <div className="wk-sheet-foot">
            <Dialog.Close className="wk-btn" data-variant="ghost" data-size="sm">Cancel</Dialog.Close>
            <span style={{ display: 'flex', gap: 8 }}>
              {onceOnly ? null : (
                <button type="button" className="wk-btn" data-variant="outline" data-size="sm" disabled={!preview || busy} onClick={() => void allow('field_set')}>
                  Always allow
                </button>
              )}
              <button type="button" className="wk-btn" data-variant="dark" data-size="sm" disabled={!preview || busy} onClick={() => void allow('packet')}>
                {busy ? 'Allowing…' : 'Allow once'}
              </button>
            </span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
