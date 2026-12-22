import { evaluateEligibility, type ClaimFinding, type SupplierContact } from '@/recovery/eligibility'
import { LIMITS, validEmail } from '@/recovery/validation'
import { validSettlements } from '@/recovery/financials'
import { projectSync } from '@/ledger/projectSync'
import { useEffect, useMemo, useState } from 'react'
import { CircleCheck, Clock3, Copy, Download, Lightbulb, PauseCircle, Sparkles, Undo2 } from 'lucide-react'
import { formatCurrency } from '@/lib/format'
import { billName, generateLetter } from '@/lib/letters'
import type { SenderProfile } from '@/lib/senderProfile'
import { buildDraftRequest, DraftNeedsConsentError, DraftUnavailableError, requestAiDraft } from '@/lib/ai/draftClient'
import { AiConsentSheet } from '@/components/ai/AiConsentSheet'
import { type CaseState, type RecoveryMethod } from '@/ledger/caseState'
import type { PlanLimits } from '@/lib/plans'
import { UpgradeDialog } from '@/components/plan/UpgradeDialog'
import { GmailSendStep } from '@/components/gmail/Gmail'
import type { GmailSendReceipt } from '@/lib/gmailApi'

const METHOD_LABEL: Record<RecoveryMethod, string> = {
  refund: 'Refund',
  credit: 'Account credit',
  offset: 'Offset against our next payment',
}

/**
 * What the signed-in person may do with a request in this workspace
 * (server/team.ts). The server checks it again; this only decides which
 * buttons to show.
 */
export interface ApprovalRole {
  canApprove: boolean
  /** Someone other than the preparer must approve. */
  secondApprover: boolean
  userId: string | null
  /** More than one person works in the workspace, so the case says who approved. */
  team: boolean
}
const SOLO: ApprovalRole = { canApprove: true, secondApprover: false, userId: null, team: false }
const shortDate = (ts: number) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(ts))

export interface RequestPackage {
  subject: string
  body: string
  requestedAmount: number
  method: RecoveryMethod
  recipientEmail: string
  recipientConfirmed: boolean
  evidenceAttachment?: string | null
}

function parseMoney(input: string): number {
  return Number(input.replace(/[$,\s]/g, ''))
}

/**
 * Stage "confirmed": build the recovery request, then approve it. The letter is
 * generated from the case, can be rewritten by hand or redrafted with AI help,
 * copied or downloaded. Approval records the customer's go-ahead and who first
 * knew about the issue. Once approved, it can be sent from the customer's own
 * connected Gmail (recorded as sent only when Gmail accepts it), or sent by
 * hand and recorded with "Mark request sent".
 */
export function RecoveryRequestPanel({
  finding,
  suggestedContact,
  projectId,
  state,
  sender,
  limits,
  onMarkRequested,
  onApprove,
  onApproveAndSend,
  onEmailSent,
  onContactHold,
  recommendation,
  sample = false,
  approval = SOLO,
  onSubmitForApproval,
  onCancelApprovalRequest,
}: {
  finding: ClaimFinding
  suggestedContact?: SupplierContact
  projectId?: string
  state: CaseState
  sender: SenderProfile
  limits: PlanLimits
  onMarkRequested: (pkg: RequestPackage) => void
  onApprove: (pkg: RequestPackage, knownBeforeReclaim: boolean, knownBeforeNote: string | null) => void
  onApproveAndSend?: (pkg: RequestPackage, knownBeforeReclaim: boolean, knownBeforeNote: string | null) => void
  /** Gmail accepted the request; record it as sent with Gmail's receipt. */
  onEmailSent?: (pkg: RequestPackage, receipt: GmailSendReceipt) => void
  onContactHold: (reason: string | null) => void
  recommendation?: { method: RecoveryMethod; reason: string }
  sample?: boolean
  approval?: ApprovalRole
  /** A bookkeeper (or anyone, when a second approver is required) sends the request to be approved. */
  onSubmitForApproval?: (pkg: RequestPackage, knownBeforeReclaim: boolean, knownBeforeNote: string | null) => void
  /** The preparer takes it back, or an approver sends it back with a note. */
  onCancelApprovalRequest?: (note: string | null) => void
}) {
  const gate = evaluateEligibility(finding)
  const previousReturned = validSettlements(state)
    .filter((entry) => (entry.requestGeneration ?? 1) !== (state.activeRequestGeneration ?? 1))
    .reduce((sum, entry) => sum + entry.amount, 0)
  const supportedAmount = Math.max(0, Math.round((gate.potentialAmountMinor ?? 0) - previousReturned * 100) / 100)
  const [upgrade, setUpgrade] = useState<string | null>(null)
  const canEdit = limits.fullLetters
  const [method, setMethod] = useState<RecoveryMethod>(state.requestedResolution ?? recommendation?.method ?? 'refund')
  const [amountInput, setAmountInput] = useState(() => (state.requestedAmount ?? supportedAmount).toFixed(2))
  const generated = useMemo(() => {
    const amount = parseMoney(amountInput)
    // A partial request lowers the ask; the facts the letter states still come from the finding.
    return generateLetter(finding, sender, method, Number.isFinite(amount) && amount > 0 ? amount : finding.dollarImpact, previousReturned)
  }, [finding, sender, method, amountInput, previousReturned])
  const [subject, setSubject] = useState(state.recoverySubject ?? generated.subject)
  const [body, setBody] = useState(state.recoveryDraft ?? generated.body)
  const [edited, setEdited] = useState(Boolean(state.recoveryDraft))
  const [context, setContext] = useState('')
  const contact = suggestedContact
  const [recipientEmail, setRecipientEmail] = useState(state.recoveryRecipientEmail ?? contact?.email ?? '')
  const [recipientConfirmed, setRecipientConfirmed] = useState(Boolean((state.approvedAt || state.approvalRequest) && state.recoveryRecipientEmail))
  // A request sent for approval carries the preparer's answers, so the approver sees exactly what they said.
  const [knownBeforeReclaim, setKnownBeforeReclaim] = useState<boolean | null>(state.knownBeforeReclaim ?? state.approvalRequest?.knownBeforeReclaim ?? null)
  const [knownBeforeNote, setKnownBeforeNote] = useState(state.knownBeforeNote ?? state.approvalRequest?.knownBeforeNote ?? '')
  const [sendBackOpen, setSendBackOpen] = useState(false)
  const [sendBackNote, setSendBackNote] = useState('')
  const [holdOpen, setHoldOpen] = useState(Boolean(state.contactHold))
  const [holdReason, setHoldReason] = useState(state.contactHold ?? '')
  const [drafting, setDrafting] = useState(false)
  const [consentOpen, setConsentOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [evidenceAttachment, setEvidenceAttachment] = useState(state.recoveryEvidenceAttachment ?? '')
  const [includeEvidence, setIncludeEvidence] = useState(Boolean(state.recoveryEvidenceAttachment))
  const evidenceSummary = finding.evidence
    ? [
        ...(billName(finding) ? [billName(finding)!.replace(/^i/, 'I')] : []),
        ...finding.evidence.payments.map((payment) => `Payment ${payment.paymentId} · ${formatCurrency(payment.amountMinor / 100)}`),
      ].join('\n').slice(0, LIMITS.text)
    : ''

  // Until the reviewer edits the text, keep it in step with the method/amount they pick.
  useEffect(() => {
    if (!edited) {
      setSubject(generated.subject)
      setBody(generated.body)
    }
  }, [generated, edited])

  const amount = parseMoney(amountInput)
  const amountError =
    !Number.isFinite(amount) || amount <= 0
      ? 'Enter the amount to request.'
      : Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001
        ? 'Enter dollars and cents only.'
      : Math.round(amount * 100) > Math.round(supportedAmount * 100)
        ? `The records only support ${formatCurrency(supportedAmount)}.`
        : null

  const isVendorLetter = finding.class === 'recoverable'
  // Intuit's rules keep QuickBooks data away from outside AI models, so these cases get no AI drafting.
  const fromQuickBooks = finding.relatedRecords.some((r) => Boolean(r.quickbooks))
  const aiDrafting = isVendorLetter && !fromQuickBooks
  const recipientValid = validEmail(recipientEmail)
  const pkg: RequestPackage = { subject: subject.trim(), body: body.trim(), requestedAmount: amount, method, recipientEmail: recipientEmail.trim(), recipientConfirmed, evidenceAttachment: includeEvidence ? evidenceAttachment.trim() : null }
  const disclosureNote = knownBeforeReclaim ? knownBeforeNote.trim() || null : null
  const approvedForCurrent =
    Boolean(state.approvedAt) &&
    state.recoverySubject === pkg.subject &&
    state.recoveryDraft === pkg.body &&
    (state.recoveryEvidenceAttachment ?? null) === pkg.evidenceAttachment &&
    state.requestedAmount === amount &&
    state.requestedResolution === method &&
    (state.recoveryRecipientEmail ?? '') === recipientEmail.trim() &&
    state.knownBeforeReclaim === knownBeforeReclaim &&
    (state.knownBeforeNote ?? null) === disclosureNote &&
    recipientConfirmed && !state.contactHold
  const disclosureMissing = knownBeforeReclaim === null || (knownBeforeReclaim === true && !knownBeforeNote.trim())
  const pending = state.approvalRequest ?? null
  const pendingMine = Boolean(pending && approval.userId && pending.preparedById === approval.userId)
  const pendingForCurrent = Boolean(pending) &&
    pending!.subject === pkg.subject && pending!.body === pkg.body && (pending!.evidenceAttachment ?? null) === (pkg.evidenceAttachment ?? null) &&
    pending!.requestedAmount === amount && pending!.method === method && pending!.recipientEmail === pkg.recipientEmail &&
    pending!.knownBeforeReclaim === knownBeforeReclaim && (pending!.knownBeforeNote ?? null) === disclosureNote
  // With a second approver required, an approval is of someone else's request, exactly as they sent it.
  const mayApproveHere = approval.canApprove && (!approval.secondApprover || (pending !== null && !pendingMine && pendingForCurrent))
  const waitingForApproval = pending !== null && pendingForCurrent && !mayApproveHere
  const canApprove = !amountError && !state.contactHold && !disclosureMissing && recipientValid && recipientConfirmed && Boolean(pkg.subject && pkg.body) && pkg.subject.length <= LIMITS.subject && pkg.body.length <= LIMITS.text && (!includeEvidence || Boolean(pkg.evidenceAttachment))

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${pkg.recipientEmail}\nSubject: ${pkg.subject}\n\n${pkg.body}`)
      setNotice('Copied to the clipboard.')
    } catch {
      setNotice('Copy is not available here. Select the text and copy it by hand.')
    }
  }

  const downloadText = (name: string, value: string) => {
    const blob = new Blob([value], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    setNotice('Downloaded as a text file.')
  }
  const download = () => downloadText(`${finding.vendor.replace(/[^\w-]+/g, '-')}-recovery-request.txt`, `Subject: ${subject}\n\n${body}\n`)

  const draftWithAi = async () => {
    if (amountError || !approvedForCurrent || !gate.eligible || !projectId) return
    setDrafting(true)
    setNotice(null)
    try {
      await projectSync.flush()
      if (projectSync.pending) throw new Error('Save this project to the server before drafting.')
      const draft = await requestAiDraft(buildDraftRequest(finding, state, { amountRequested: amount, method, userContext: context, sender, projectId }))
      setSubject(draft.subject)
      setBody(draft.body)
      setEdited(true)
      setNotice('Draft ready. Read it through, then approve it again: approval covers the exact text that goes out, and the text just changed.')
    } catch (err) {
      if (err instanceof DraftNeedsConsentError) return setConsentOpen(true)
      setNotice(err instanceof DraftUnavailableError ? err.message : 'Could not draft right now. The generated letter is still here.')
    } finally {
      setDrafting(false)
    }
  }

  return (
    <section className="wk-panelcard" data-testid="recovery-request" aria-labelledby="request-title">
      <div className="wk-panelcard-head">
        <div>
          <h2 id="request-title">{isVendorLetter ? 'Recovery request' : 'Internal note'}</h2>
          <p>
            {isVendorLetter
              ? approval.canApprove && !approval.secondApprover
                ? 'Written from the records on this page. Edit it, approve it, then send it from your Gmail or your own email. Nothing reaches a vendor until you send it.'
                : 'Written from the records on this page. Edit it, send it for approval, then once it’s approved send it from your Gmail or your own email. Nothing reaches a vendor until it’s sent.'
              : 'This finding needs checking inside your business before anyone contacts the vendor.'}
          </p>
        </div>
      </div>

      {isVendorLetter ? (() => {
        // The four steps of a request, so a first-time reader sees where this one is (demo simplification, 2026-12-06).
        // Evidence is verified before this panel shows; the rest follow the approval state as it stands.
        const sent = Boolean(state.recoveryRequestedAt)
        const at = sent ? 4 : approvedForCurrent ? 3 : pending ? 2 : 1
        const labels = ['Verify evidence', 'Review request', 'Approve', 'Send or simulate']
        return (
          <ol className="wk-steps4" aria-label="Request steps">
            {labels.map((label, i) => (
              <li key={label} data-state={i < at ? 'done' : i === at ? 'current' : 'next'} aria-current={i === at ? 'step' : undefined}>
                <span className="n">{i < at ? '✓' : i + 1}</span>{label}
              </li>
            ))}
          </ol>
        )
      })() : null}

      <div className="wk-panelcard-body wk-stack">
        {isVendorLetter && recommendation ? (
          <div className="wk-callout">
            <Lightbulb aria-hidden="true" />
            <p>
              <strong>Suggested: {recommendation.method === 'credit' ? 'an applied credit' : 'a cash refund'}.</strong> {recommendation.reason}
            </p>
          </div>
        ) : null}

        {isVendorLetter ? (
          <div className="wk-fields" data-columns="3">
            <div className="wk-field">
              <label htmlFor="request-amount">Amount to request</label>
              <input
                id="request-amount"
                className="wk-input"
                inputMode="decimal"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                aria-invalid={amountError ? 'true' : undefined}
                aria-describedby={amountError ? 'request-amount-error' : 'request-amount-hint'}
              />
              {amountError ? (
                <span className="wk-field-error" id="request-amount-error" role="alert">{amountError}</span>
              ) : (
                <span className="wk-field-hint" id="request-amount-hint">The evidence supports up to {formatCurrency(supportedAmount)}.</span>
              )}
            </div>
            <div className="wk-field">
              <label htmlFor="request-method">Ask for</label>
              <select id="request-method" className="wk-input" value={method} onChange={(e) => setMethod(e.target.value as RecoveryMethod)}>
                {(Object.keys(METHOD_LABEL) as RecoveryMethod[]).map((m) => <option key={m} value={m}>{METHOD_LABEL[m]}</option>)}
              </select>
            </div>
            <div className="wk-field">
              <label htmlFor="request-recipient">Vendor email</label>
              <input id="request-recipient" className="wk-input" type="email" value={recipientEmail} onChange={(e) => { setRecipientEmail(e.target.value); setRecipientConfirmed(false) }} placeholder="Supplier billing or accounts receivable" />
              {contact && recipientEmail.trim() === contact.email ? <span className="wk-field-hint">{contact.source === 'document' ? 'Document suggestion, requires confirmation' : 'Workspace supplier record'} · {contact.reference}</span> : null}
              <label className="wk-radio"><input type="checkbox" checked={recipientConfirmed} disabled={!recipientValid} onChange={(e) => setRecipientConfirmed(e.target.checked)} />I confirmed this supplier billing address</label>
            </div>
          </div>
        ) : null}

        <div className="wk-field">
          <label htmlFor="request-subject">Subject</label>
          <input id="request-subject" className="wk-input" maxLength={LIMITS.subject} value={subject} readOnly={!canEdit} onChange={(e) => { setSubject(e.target.value); setEdited(true) }} />
        </div>
        <div className="wk-field">
          <label htmlFor="request-body">Message</label>
          <textarea id="request-body" className="wk-input wk-letter" rows={14} maxLength={LIMITS.text} value={body} readOnly={!canEdit} onChange={(e) => { setBody(e.target.value); setEdited(true) }} />
        </div>
        {isVendorLetter ? (
          <details className="wk-evq-details">
            <summary>{includeEvidence ? 'Attachment · payment-evidence.txt' : 'Attachments · none selected'}</summary>
            <label className="wk-radio">
              <input type="checkbox" checked={includeEvidence} onChange={(event) => { setIncludeEvidence(event.target.checked); if (!evidenceAttachment) setEvidenceAttachment(evidenceSummary) }} />
              Include a payment evidence summary
            </label>
            {includeEvidence ? <>
              <label className="wk-field">Preview and edit payment-evidence.txt
                <textarea className="wk-input" rows={5} maxLength={LIMITS.text} value={evidenceAttachment} onChange={(event) => setEvidenceAttachment(event.target.value)} />
              </label>
              <button type="button" className="wk-btn" data-variant="outline" disabled={!pkg.evidenceAttachment} onClick={() => downloadText('payment-evidence.txt', pkg.evidenceAttachment ?? '')}>Download attachment for manual sending</button>
            </> : <p className="wk-field-hint">Only the message will be included.</p>}
          </details>
        ) : null}

        {!canEdit ? (
          <p className="wk-field-hint">
            Editing and downloading are part of Growth and Flat.{' '}
            <button type="button" className="wk-linklike" onClick={() => setUpgrade('Editable letters are part of Growth and Flat.')}>See what paid plans add</button>
          </p>
        ) : null}

        {aiDrafting && limits.aiDrafts ? (
          <div className="wk-field">
            <label htmlFor="request-context">Anything the draft should know? (optional)</label>
            <input id="request-context" className="wk-input" placeholder="e.g. long-standing supplier, keep the tone warm; their AP contact is Maria" value={context} onChange={(e) => setContext(e.target.value)} />
          </div>
        ) : null}

        {isVendorLetter && fromQuickBooks ? <p className="wk-field-hint">This case comes from your QuickBooks data, so Reclaim doesn’t use AI on it. Edit the letter above by hand.</p> : null}

        <div className="wk-actions">
          {aiDrafting ? (
            <button type="button" className="wk-btn" data-variant="outline" data-size="sm" onClick={limits.aiDrafts ? draftWithAi : () => setUpgrade('AI recovery drafts are part of Growth and Flat.')} disabled={drafting || Boolean(amountError) || !approvedForCurrent || !gate.eligible || !projectId} title={!gate.eligible ? 'AI drafting opens after the evidence gate passes.' : !approvedForCurrent ? 'Approve the request first; AI drafting follows authorization.' : undefined}>
              <Sparkles aria-hidden="true" />
              {drafting ? 'Drafting…' : limits.aiDrafts ? 'Draft with AI' : 'Draft with AI (paid plans)'}
            </button>
          ) : null}
          {aiDrafting && projectId ? (
            <AiConsentSheet
              open={consentOpen}
              onOpenChange={setConsentOpen}
              task="draft_recovery_request"
              projectId={projectId}
              findingId={finding.id}
              // Must match what the server's /api/ai/draft builds, so a one-time consent fits this exact request.
              input={{ amountRequested: amount, method, userContext: context, sender: { businessName: sender.businessName, senderName: sender.senderName } }}
              onAllowed={() => void draftWithAi()}
            />
          ) : null}
          <button type="button" className="wk-btn" data-variant="outline" data-size="sm" onClick={copy}>
            <Copy aria-hidden="true" />
            Copy draft
          </button>
          <button type="button" className="wk-btn" data-variant="outline" data-size="sm" onClick={canEdit ? download : () => setUpgrade('Downloading letters is part of Growth and Flat.')}>
            <Download aria-hidden="true" />
            {canEdit ? 'Download' : 'Download (paid plans)'}
          </button>
          {edited ? (
            <button type="button" className="wk-btn" data-variant="ghost" data-size="sm" onClick={() => { setEdited(false); setSubject(generated.subject); setBody(generated.body) }}>
              Reset to generated text
            </button>
          ) : null}
        </div>
        {notice ? <p className="wk-field-hint" role="status">{notice}</p> : null}
        <UpgradeDialog open={upgrade !== null} onOpenChange={(open) => !open && setUpgrade(null)} reason={upgrade ?? undefined} />
      </div>

      {isVendorLetter ? (
        <div className="wk-panelcard-body wk-stack wk-subsection" aria-labelledby="approval-title">
          <details className="wk-evq-details">
            <summary>Preview request</summary>
            <p>To {pkg.recipientEmail || 'Choose a supplier billing address'}</p>
            <p>{pkg.subject}</p>
            <p style={{ whiteSpace: 'pre-wrap' }}>{pkg.body}</p>
            <p>{pkg.evidenceAttachment ? 'Included attachment · payment-evidence.txt' : 'No attachments'}</p>
          </details>
          <div>
            <h3 id="approval-title" className="wk-subhead">{mayApproveHere || approvedForCurrent ? 'Approve before it goes out' : 'Get it approved before it goes out'}</h3>
            <p className="wk-field-hint">
              {mayApproveHere || approvedForCurrent
                ? 'Check the amount, method, recipient and message. Approving records your go-ahead; it does not send an email.'
                : approval.canApprove
                  ? 'Your workspace needs a second person to approve every request. Send it for approval; someone else approves it.'
                  : 'Check the amount, method, recipient and message, then send it for approval. The owner or an admin approves it.'}
            </p>
          </div>

          {pending && !pendingMine && approval.canApprove && !approvedForCurrent ? (
            <div className="wk-callout" role="status" data-testid="approval-waiting">
              <Clock3 aria-hidden="true" />
              <div className="wk-callout-body">
                <p><strong>{pending.preparedBy} sent this for approval</strong> on {shortDate(pending.preparedAt)}.{pendingForCurrent ? ' Check it, then approve it or send it back.' : ' You’ve changed it since: approve their version as sent, or send yours for approval.'}</p>
                {onCancelApprovalRequest ? (sendBackOpen ? (
                  <div className="wk-inline-form" style={{ marginTop: 10 }}>
                    <div className="wk-field">
                      <label htmlFor={`send-back-${finding.id}`}>What needs to change? (optional)</label>
                      <input id={`send-back-${finding.id}`} className="wk-input" value={sendBackNote} onChange={(e) => setSendBackNote(e.target.value)} placeholder="For example, attach the second remittance" />
                    </div>
                    <button type="button" className="wk-btn" data-variant="outline" data-size="sm" onClick={() => { onCancelApprovalRequest(sendBackNote.trim() || null); setSendBackOpen(false); setSendBackNote('') }}>Send back</button>
                  </div>
                ) : (
                  <button type="button" className="wk-linklike" style={{ marginTop: 6 }} onClick={() => setSendBackOpen(true)}>Send it back for changes</button>
                )) : null}
              </div>
            </div>
          ) : null}
          {pending && pendingMine && !approvedForCurrent ? (
            <div className="wk-callout" role="status" data-testid="approval-sent">
              <Clock3 aria-hidden="true" />
              <div className="wk-callout-body">
                <p><strong>Sent for approval</strong> on {shortDate(pending.preparedAt)}. {approval.secondApprover ? 'Someone else in your workspace approves it.' : 'The owner or an admin approves it.'} It shows here as approved when they do.</p>
              </div>
            </div>
          ) : null}
          {!pending && state.approvalReturned && !approvedForCurrent ? (
            <div className="wk-callout" data-tone="warn" role="status" data-testid="approval-returned">
              <Undo2 aria-hidden="true" />
              <div className="wk-callout-body">
                <p><strong>{state.approvalReturned.by} sent this back</strong> on {shortDate(state.approvalReturned.at)}.{state.approvalReturned.note ? ` “${state.approvalReturned.note}”` : ''} Change what’s needed and send it again.</p>
              </div>
            </div>
          ) : null}

          <fieldset className="wk-radio-set">
            <legend>Was this issue already known before Reclaim found it?</legend>
            <label className="wk-radio">
              <input type="radio" name={`prior-knowledge-${finding.id}`} checked={knownBeforeReclaim === false} onChange={() => setKnownBeforeReclaim(false)} />
              <span>No, Reclaim surfaced it</span>
            </label>
            <label className="wk-radio">
              <input type="radio" name={`prior-knowledge-${finding.id}`} checked={knownBeforeReclaim === true} onChange={() => setKnownBeforeReclaim(true)} />
              <span>Yes, we already knew</span>
            </label>
          </fieldset>
          {knownBeforeReclaim ? (
            <div className="wk-field">
              <label htmlFor={`known-before-note-${finding.id}`}>How did your team know?</label>
              <textarea id={`known-before-note-${finding.id}`} className="wk-input" rows={2} value={knownBeforeNote} onChange={(e) => setKnownBeforeNote(e.target.value)} placeholder="For example, AP flagged this in August" />
            </div>
          ) : null}

          {state.contactHold ? (
            <div className="wk-callout" data-tone="warn" role="status">
              <PauseCircle aria-hidden="true" />
              <p><strong>Vendor contact is on hold.</strong> {state.contactHold}</p>
            </div>
          ) : null}

          <div className="wk-actions">
            {approvedForCurrent ? (
              <button type="button" className="wk-btn" data-variant="outline" data-size="sm" data-state="done" disabled><CircleCheck aria-hidden="true" />Approved for outreach{state.approvedBy && approval.team ? ` by ${state.approvedBy}` : ''}</button>
            ) : mayApproveHere ? (
              <button type="button" className="wk-btn" data-variant="primary" data-size="sm" disabled={!canApprove} onClick={() => { if (knownBeforeReclaim !== null) onApprove(pkg, knownBeforeReclaim, disclosureNote) }}>
                Approve recovery request
              </button>
            ) : waitingForApproval ? (
              <>
                <button type="button" className="wk-btn" data-variant="outline" data-size="sm" disabled><Clock3 aria-hidden="true" />Waiting for approval</button>
                {pendingMine && onCancelApprovalRequest ? <button type="button" className="wk-btn" data-variant="ghost" data-size="sm" onClick={() => onCancelApprovalRequest(null)}>Take it back</button> : null}
              </>
            ) : (
              <button type="button" className="wk-btn" data-variant="primary" data-size="sm" disabled={!canApprove || !onSubmitForApproval} onClick={() => { if (knownBeforeReclaim !== null) onSubmitForApproval?.(pkg, knownBeforeReclaim, disclosureNote) }}>
                Send for approval
              </button>
            )}
            {/* The next step is the green one: approve first, then mark it sent once it has gone out. */}
            <button type="button" className="wk-btn" data-variant={approvedForCurrent ? 'primary' : 'outline'} data-size="sm" disabled={Boolean(amountError) || !approvedForCurrent} onClick={() => onMarkRequested(pkg)}>
              {sample ? 'Simulate sending request' : 'Mark request sent'}
            </button>
            {!sample && !approvedForCurrent && mayApproveHere && onApproveAndSend ? (
              <button type="button" className="wk-btn" data-variant="ghost" data-size="sm" disabled={!canApprove} title="Already sent it yourself? Approve it and record it as sent in one step." onClick={() => { if (knownBeforeReclaim !== null) onApproveAndSend(pkg, knownBeforeReclaim, disclosureNote) }}>
                Approve and mark sent
              </button>
            ) : null}
          </div>
          <p className="wk-field-hint">
            {!recipientConfirmed
              ? 'Before approval, tick “I confirmed this supplier billing address” under Vendor email above.'
              : disclosureMissing
              ? 'Answer the question above first, so the case records who identified the issue.'
              : state.approvedAt && !approvedForCurrent && !state.contactHold
                ? 'The request changed after approval. Review and approve this version.'
                : sample
                  ? 'This isolated sample records a simulated send. External sending is disabled.'
                : approvedForCurrent
                  ? 'Approved. Now send it from your email (Copy puts the message on your clipboard), then press Mark request sent.'
                  : waitingForApproval
                    ? 'Nothing can go to the vendor until it’s approved.'
                    : !mayApproveHere
                      ? 'Send it for approval first. Once it’s approved, send it and mark it sent.'
                      : 'First approve the request. Then send it and mark it sent. Already sent it yourself? Use Approve and mark sent.'}
          </p>

          <div className="wk-disclosure">
            {!holdOpen && !state.contactHold ? (
              <button type="button" className="wk-linklike" onClick={() => setHoldOpen(true)}>Hold vendor contact instead</button>
            ) : (
              <div className="wk-inline-form">
                <div className="wk-field">
                  <label htmlFor="contact-hold">Hold vendor contact (optional reason)</label>
                  <input id="contact-hold" className="wk-input" value={holdReason} onChange={(e) => setHoldReason(e.target.value)} placeholder="For example, strategic relationship" />
                </div>
                <button type="button" className="wk-btn" data-variant="outline" data-size="sm" disabled={!holdReason.trim()} onClick={() => onContactHold(holdReason.trim())}>
                  {state.contactHold ? 'Update hold' : 'Put on hold'}
                </button>
                {state.contactHold ? (
                  <button type="button" className="wk-btn" data-variant="ghost" data-size="sm" onClick={() => { setHoldReason(''); onContactHold(null) }}>Remove hold</button>
                ) : null}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {!sample && isVendorLetter && limits.gmailSending && onEmailSent && projectId ? (
        <GmailSendStep
          pkg={{ projectId, findingId: finding.id, generation: state.activeRequestGeneration, vendor: finding.vendor, to: pkg.recipientEmail, subject: pkg.subject, body: pkg.body, evidenceAttachment: pkg.evidenceAttachment ?? undefined, amount, methodLabel: METHOD_LABEL[method] }}
          ready={approvedForCurrent && !amountError}
          blockedReason={!gate.eligible ? 'Sending opens after the evidence checks pass.' : state.contactHold ? 'Vendor contact is on hold.' : null}
          onSent={(receipt) => onEmailSent(pkg, receipt)}
        />
      ) : null}

      {!isVendorLetter ? (
        <div className="wk-panelcard-body wk-subsection">
          <div className="wk-actions">
            <button type="button" className="wk-btn" data-variant="primary" data-size="sm" onClick={() => onMarkRequested({ ...pkg, requestedAmount: 0, recipientEmail: '', recipientConfirmed: false, evidenceAttachment: null })}>Mark as filed</button>
            <span className="wk-field-hint">Records that the check has been handed to the right person.</span>
          </div>
        </div>
      ) : null}
    </section>
  )
}

/** Internal investigations close with a note and do not record returned money. */
export function InternalReviewPanel({ onClose }: { onClose: (note: string) => void }) {
  const [note, setNote] = useState('')
  const [error, setError] = useState(false)
  return (
    <section className="wk-panelcard" data-testid="internal-review-outcome" aria-labelledby="internal-title">
      <div className="wk-panelcard-head">
        <div>
          <h2 id="internal-title">Internal investigation</h2>
          <p>Record what your team checked and concluded. This does not record returned money.</p>
        </div>
      </div>
      <div className="wk-panelcard-body wk-stack">
        <div className="wk-field">
          <label htmlFor="internal-review-note">Investigation outcome</label>
          <textarea id="internal-review-note" className="wk-input" rows={3} value={note} onChange={(event) => { setNote(event.target.value); setError(false) }} />
          {error ? <span className="wk-field-error" role="alert">Add an investigation note before closing this review.</span> : null}
        </div>
        <div className="wk-actions">
          <button type="button" className="wk-btn" data-variant="primary" data-size="sm" onClick={() => { if (!note.trim()) { setError(true); return } onClose(note.trim()) }}>Close internal review</button>
        </div>
      </div>
    </section>
  )
}

export { METHOD_LABEL }
