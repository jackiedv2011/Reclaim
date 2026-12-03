import type { Finding } from '../types.ts'
import { verifiedReturned } from '../recovery/financials.ts'

/** The three outcomes a human can record against a case. */
export type DecisionValue = 'confirmed' | 'needs_info' | 'expected'

/** The real commercial lifecycle after a person confirms a potential case. */
export type RecoveryStage = 'confirmed' | 'requested' | 'recovered' | 'not_recovered'
export type RecoveryMethod = 'refund' | 'credit' | 'offset'

export type VendorUpdateStatus = 'acknowledged' | 'accepted' | 'partial_acceptance' | 'already_refunded' | 'payment_not_found' | 'no_action_required' | 'needs_documents' | 'disputed' | 'promised' | 'credit_issued' | 'wrong_contact' | 'no_response' | 'followed_up'
export interface VendorUpdate {
  at: number
  status: VendorUpdateStatus
  note: string
  amount?: number
  /** Full-claim acceptance implies the remaining amount when the vendor gave no separate figure. */
  amountInferred?: boolean
  method?: RecoveryMethod
  expectedAt?: number
}
/** A request that Gmail accepted, sent from the customer's own address. */
export interface SentEmail {
  channel: 'gmail'
  messageId: string
  from: string
  to: string
  cc: string[]
  sentAt: number
}
export interface RecoveryVerification {
  amount: number
  method: RecoveryMethod
  source: 'bank' | 'accounting' | 'document' | 'manual'
  reference: string
  settledAt: number
  /** Required for credits and offsets: issuance alone is not returned value. */
  appliedToBill?: string
  /** What actually arrived, when it was more than counts toward the claim. */
  receivedAmount?: number
  /** Request this return belongs to. Untagged historical rows belong to generation 1. */
  requestGeneration?: number
  /**
   * The return came undone after it was recorded: the refund bounced or was
   * recalled, or the vendor took the credit back. It stays on the case as
   * history and no longer counts as money back.
   */
  reversal?: SettlementReversal
}

export type ReversalReason = 'bounced' | 'recalled' | 'credit_reversed' | 'other'
export const REVERSAL_REASON_LABEL: Record<ReversalReason, string> = {
  bounced: 'The refund bounced',
  recalled: 'The refund was recalled or charged back',
  credit_reversed: 'The vendor reversed the credit',
  other: 'Something else undid it',
}

export interface SettlementReversal {
  reason: ReversalReason
  /** When it came undone (the bank return or the vendor's notice). */
  at: number
  /** Where it shows: a bank return item, a notice number, the vendor's statement line. */
  reference: string
  note?: string | null
  /** When it was recorded in Reclaim. */
  recordedAt: number
}

/**
 * Where an undecided (or needs-info) case sits in the queue.
 *
 * Named for what the business does about it, not for how the detector feels
 * about it — "ready_to_verify" / "needs_context" described Reclaim's internal
 * confidence, which meant nothing to the person reading it.
 */
export type QueueGroup = 'claim' | 'check' | 'prevent'

/** Why a reviewer dismissed a finding as expected — the specific "why", not just "no". */
export type DismissalTag = 'not_a_match' | 'intentional' | 'known_vendor_exception' | 'detection_error' | 'other'

export const DISMISSAL_TAG_LABEL: Record<DismissalTag, string> = {
  not_a_match: "These records don't actually match",
  intentional: 'This was intentional (a split payment, deposit, etc.)',
  known_vendor_exception: 'A known, approved exception with this vendor',
  detection_error: "Reclaim's detection got this wrong",
  other: 'Something else',
}

/**
 * One entry in a case's audit trail. Appended, never edited: every change to
 * the decision, the recovery stage or the money figures leaves a row saying
 * what changed, when, by whom, and (when it applies) how much and how.
 */
export interface CaseEvent {
  at: number
  /** Short machine label for the transition, e.g. `decision:confirmed`, `stage:requested`. */
  action: string
  /** Human-readable summary of what happened. */
  summary: string
  from: { decision: DecisionValue | null; recoveryStage: RecoveryStage | null }
  to: { decision: DecisionValue | null; recoveryStage: RecoveryStage | null }
  amount?: number | null
  method?: RecoveryMethod | null
  /** The reviewer's note or reason at the time, when one was given. */
  note?: string | null
  /** Who did it — the signed-in account's name or email; null for a guest session. */
  actor?: string | null
}

export interface CaseState {
  /** Active supplier request generation; older saved cases have generation 1. */
  activeRequestGeneration?: number
  /** Read-only snapshots of earlier requests; settlements remain in the case-level list. */
  archivedRequests?: ArchivedRequest[]
  /** Existing open cases must pass the evidence gate again before outreach. */
  requiresRevalidation?: boolean
  decision: DecisionValue | null
  reason: string | null
  decidedAt: number | null
  recoveryStage: RecoveryStage | null
  /** The amount the vendor was actually asked for. Defaults to the finding's amount when the request goes out. */
  requestedAmount?: number | null
  /** How the money actually came back, which may differ from what was asked for. */
  recoveredVia?: RecoveryMethod | null
  /** Append-only audit trail. Older ledgers have none; the timeline falls back to the timestamps. */
  history?: CaseEvent[]
  /** User-edited recovery package fields. Optional so persisted ledgers remain compatible. */
  recoveryDraft?: string | null
  recoveryEvidenceAttachment?: string | null
  recoverySubject?: string | null
  recoveryRecipientEmail?: string | null
  requestedResolution?: RecoveryMethod | null
  recoveryRequestedAt?: number | null
  recoverySimulated?: boolean
  /** Set only from Gmail's own acceptance of the message; a request sent by hand has none. */
  recoverySentEmail?: SentEmail | null
  /** Follow-ups Gmail accepted, oldest first. */
  recoveryFollowUps?: SentEmail[] | null
  /** Offer a follow-up when there's no vendor reply this many days after the last email. Default 7. */
  followUpAfterDays?: number | null
  recoveryResolvedAt?: number | null
  recoveredAmount?: number | null
  /** Preserved from old cases when a later verified settlement replaces an unproved total. */
  legacyRecoveredAmount?: number | null
  recoveryOutcomeNote?: string | null
  /** Structured reason captured when dismissing a finding — feedback for detection, not just "no". */
  dismissalTag?: DismissalTag | null
  /** Which evidence-gap labels (from buildEvidenceGaps) a reviewer actually flagged as blocking. */
  requestedEvidence?: string[] | null
  /** Customer approval to pursue the first vendor contact. Older cases may have no approval record. */
  approvedAt?: number | null
  /** Who approved it (their email), when a signed-in person did. */
  approvedBy?: string | null
  /** A prepared request waiting for an owner or admin to approve it (shared workspaces). */
  approvalRequest?: ApprovalRequest | null
  /** The last prepared request someone sent back, and why, until the next one goes for approval. */
  approvalReturned?: { by: string; at: number; note: string | null } | null
  /** Earlier approval quarantined during migration; retained as history, never authorizes contact. */
  legacyApprovedAt?: number | null
  knownBeforeReclaim?: boolean | null
  /** Customer disclosure supporting a prior-knowledge answer at approval. */
  knownBeforeNote?: string | null
  contactHold?: string | null
  nextFollowUpAt?: number | null
  vendorUpdates?: VendorUpdate[]
  /** Individual customer-recorded settlements; older cases may only have recoveryVerification. */
  recoverySettlements?: RecoveryVerification[] | null
  recoveryVerification?: RecoveryVerification | null
  reconciledAt?: number | null
  reconciliationNote?: string | null
  rootCause?: string | null
}

/** Exactly what a preparer asked to have approved. An approver who needs a second person approves this, unchanged. */
export interface ApprovalRequest {
  subject: string
  body: string
  evidenceAttachment: string | null
  recipientEmail: string
  requestedAmount: number
  method: RecoveryMethod
  knownBeforeReclaim: boolean
  knownBeforeNote: string | null
  /** The preparer's email, as the case history records actors. */
  preparedBy: string
  preparedById: string
  preparedAt: number
}

/** Request details preserved before a fresh review; case events and settlements stay case-wide. */
export type ArchivedRequest = Pick<CaseState,
  'decision' | 'reason' | 'decidedAt' | 'recoveryStage' | 'requestedAmount' | 'approvedAt' | 'approvedBy' | 'legacyApprovedAt' |
  'knownBeforeReclaim' | 'knownBeforeNote' | 'recoveryDraft' | 'recoverySubject' | 'recoveryEvidenceAttachment' |
  'recoveryRecipientEmail' | 'requestedResolution' | 'recoveryRequestedAt' | 'recoverySentEmail' |
  'recoveryFollowUps' | 'followUpAfterDays' | 'vendorUpdates' | 'recoveryResolvedAt' |
  'recoveryOutcomeNote' | 'reconciledAt' | 'reconciliationNote' | 'rootCause' |
  'legacyRecoveredAmount'
> & { generation: number; archivedAt: number; returnedAmountAtArchive: number }

export const EMPTY_CASE_STATE: CaseState = { decision: null, reason: null, decidedAt: null, recoveryStage: null }

export function recordEvidenceReview(state: CaseState, eligible: boolean, actor: string | null, at: number): CaseState {
  const position = { decision: state.decision, recoveryStage: state.recoveryStage }
  const note = state.approvedAt ? 'Review the updated evidence before approving another request.' : null
  return {
    ...state,
    requiresRevalidation: !eligible,
    approvedAt: null,
    history: [...(state.history ?? []), { action: 'evidence:reviewed', summary: 'Evidence reviewed', from: position, to: position, actor, at, note }],
  }
}

export function confirmCase(reason: string | null): CaseState {
  return { decision: 'confirmed', reason, decidedAt: Date.now(), recoveryStage: 'confirmed' }
}

export function markNeedsInfo(reason: string | null, requestedEvidence: string[] | null = null): CaseState {
  return { decision: 'needs_info', reason, decidedAt: Date.now(), recoveryStage: null, requestedEvidence }
}

export function markExpected(reason: string | null, dismissalTag: DismissalTag | null = null): CaseState {
  return { decision: 'expected', reason, decidedAt: Date.now(), recoveryStage: null, dismissalTag }
}

/** Update supporting notes without resetting the decision timestamp or recovery progress. */
export function updateCaseReason(state: CaseState, reason: string | null): CaseState {
  return { ...state, reason }
}

/** Update the structured dismissal reason alongside the freeform note, without resetting the decision. */
export function updateDismissal(state: CaseState, dismissalTag: DismissalTag | null, reason: string | null): CaseState {
  return { ...state, dismissalTag, reason }
}

/** Update which evidence gaps are actually being requested, alongside the freeform note. */
export function updateRequestedEvidence(state: CaseState, requestedEvidence: string[], reason: string | null): CaseState {
  return { ...state, requestedEvidence, reason }
}

/**
 * A reviewer's decision, applied the same way in the browser and on the server.
 * Repeating the current decision only updates its note; an earlier request's
 * history and returns are kept through a new review.
 */
export function applyDecision(current: CaseState, input: { decision: DecisionValue; reason: string | null; dismissalTag?: DismissalTag | null }, at = Date.now()): CaseState {
  const tag = input.dismissalTag ?? null
  if (current.decision === input.decision) return input.decision === 'expected' ? updateDismissal(current, tag ?? current.dismissalTag ?? null, input.reason) : updateCaseReason(current, input.reason)
  const decided = input.decision === 'confirmed' ? confirmCase(input.reason) : input.decision === 'needs_info' ? markNeedsInfo(input.reason) : markExpected(input.reason, tag)
  return {
    ...decided, decidedAt: at,
    ...((current.activeRequestGeneration ?? 1) > 1 ? {
      activeRequestGeneration: current.activeRequestGeneration, archivedRequests: current.archivedRequests, recoverySettlements: current.recoverySettlements,
      recoveredAmount: verifiedReturned(current), legacyRecoveredAmount: current.legacyRecoveredAmount, requiresRevalidation: current.requiresRevalidation, history: current.history,
    } : {}),
  }
}

/** Persist recovery copy on the case so a restored draft resumes exactly where it left off. */
export function updateRecoveryDraft(state: CaseState, recoveryDraft: string): CaseState {
  return { ...state, recoveryDraft }
}

export function updateRecoveryPackage(
  state: CaseState,
  update: { subject?: string; body?: string; evidenceAttachment?: string | null; recipientEmail?: string; requestedResolution?: RecoveryMethod; requestedAmount?: number }
): CaseState {
  return {
    ...state,
    recoverySubject: update.subject ?? state.recoverySubject,
    recoveryDraft: update.body ?? state.recoveryDraft,
    ...(update.evidenceAttachment !== undefined ? { recoveryEvidenceAttachment: update.evidenceAttachment } : {}),
    recoveryRecipientEmail: update.recipientEmail ?? state.recoveryRecipientEmail,
    requestedResolution: update.requestedResolution ?? state.requestedResolution,
    requestedAmount: update.requestedAmount ?? state.requestedAmount,
  }
}

/**
 * The request has gone out. `requestedAmount` is what the letter asked for —
 * normally the finding's full amount, but a reviewer can ask for less (never
 * more than the finding supports).
 */
export function markRecoveryRequested(state: CaseState, requestedAmount?: number | null): CaseState {
  if (state.recoveryStage !== 'confirmed') return state
  return {
    ...state,
    recoveryStage: 'requested',
    recoveryRequestedAt: Date.now(),
    // 0 means nothing is being asked for (an internal review), whatever an earlier draft said.
    requestedAmount: requestedAmount === 0 ? null : requestedAmount ?? state.requestedAmount ?? null,
  }
}

/** Why a recovered amount cannot be recorded, or null when it can. */
export function validateRecoveredAmount(input: string | number, max: number): string | null {
  const raw = typeof input === 'number' ? input : Number(String(input).replace(/[$,\s]/g, ''))
  if (String(input).trim() === '' || Number.isNaN(raw) || !Number.isFinite(raw)) return 'Enter the amount that actually came back.'
  if (raw < 0) return 'A recovered amount cannot be negative.'
  if (Math.round(raw * 100) > Math.round(max * 100)) return `That is more than the ${max.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} that was requested.`
  return null
}

export function recordRecoveryOutcome(
  state: CaseState,
  outcome: 'recovered' | 'not_recovered',
  recoveredAmount: number | null,
  note: string | null,
  recoveredVia: RecoveryMethod | null = null
): CaseState {
  if (state.recoveryStage !== 'requested' && state.recoveryStage !== 'recovered' && state.recoveryStage !== 'not_recovered') return state
  return {
    ...state,
    recoveryStage: outcome,
    recoveredAmount: outcome === 'recovered' ? Math.max(0, recoveredAmount ?? 0) : null,
    recoveredVia: outcome === 'recovered' ? recoveredVia ?? state.requestedResolution ?? null : null,
    recoveryOutcomeNote: note,
    recoveryResolvedAt: Date.now(),
  }
}

/** How a Gmail send reads in the case history: who sent it, to whom, and Gmail's id for it. */
export function sentEmailNote(sent: SentEmail): string {
  return `From ${sent.from} to ${sent.to}${sent.cc.length ? `, cc ${sent.cc.join(', ')}` : ''}. Gmail message ID ${sent.messageId}`
}

function settlementSummary(entry: RecoveryVerification): string {
  return entry.receivedAmount !== undefined && entry.receivedAmount > entry.amount
    ? 'Money received recorded; the part above the claim is noted, not counted'
    : 'Money received recorded'
}

/**
 * Compare two states and, if anything that matters changed, append an audit
 * event describing it. Called by the one place that persists case state, so
 * every transition — including reopenings — is on the record.
 */
export function withHistory(previous: CaseState, next: CaseState, actor: string | null, internal = false): CaseState {
  const decisionChanged = previous.decision !== next.decision
  const stageChanged = previous.recoveryStage !== next.recoveryStage
  const amountChanged = (previous.recoveredAmount ?? null) !== (next.recoveredAmount ?? null)
  const requestedChanged = (previous.requestedAmount ?? null) !== (next.requestedAmount ?? null)
  const approvalChanged = (previous.approvedAt ?? null) !== (next.approvedAt ?? null)
  const attributionChanged = (previous.knownBeforeReclaim ?? null) !== (next.knownBeforeReclaim ?? null) || (previous.knownBeforeNote ?? null) !== (next.knownBeforeNote ?? null)
  const holdChanged = (previous.contactHold ?? null) !== (next.contactHold ?? null)
  const vendorChanged = (previous.vendorUpdates?.length ?? 0) !== (next.vendorUpdates?.length ?? 0)
  const settlementsChanged = (previous.recoverySettlements?.length ?? 0) !== (next.recoverySettlements?.length ?? 0)
  const listed = (state: CaseState) => state.recoverySettlements ?? (state.recoveryVerification ? [state.recoveryVerification] : [])
  const unchanged = (entries: RecoveryVerification[]) => { const kept = new Set(entries.map((entry) => JSON.stringify(entry))); return (entry: RecoveryVerification) => kept.has(JSON.stringify(entry)) }
  // One return corrected or removed while the case stays open; reopening an outcome has its own entry.
  // A return marked reversed is its own event, not a correction.
  const key = (entry: RecoveryVerification) => [entry.method, entry.reference.trim().toLowerCase(), (entry.appliedToBill ?? '').trim().toLowerCase(), entry.requestGeneration ?? 1].join('|')
  const reversedBefore = new Set(listed(previous).filter((entry) => entry.reversal).map(key))
  const reversedNow = listed(next).filter((entry) => entry.reversal && !reversedBefore.has(key(entry)))
  const reversedKeys = new Set(reversedNow.map(key))
  const takenOff = listed(previous).filter((entry) => !unchanged(listed(next))(entry) && !reversedKeys.has(key(entry)))
  const settlementCorrected = takenOff.length > 0 && previous.recoveryStage === 'requested'
  const putOn = settlementCorrected ? listed(next).filter((entry) => !unchanged(listed(previous))(entry)) : []
  const settlementAdded = (next.recoverySettlements?.length ?? 0) > (previous.recoverySettlements?.length ?? 0)
  const requestArchived = (next.archivedRequests?.length ?? 0) > (previous.archivedRequests?.length ?? 0)
  const followUpChanged = (previous.nextFollowUpAt ?? null) !== (next.nextFollowUpAt ?? null)
  const followUpSent = (next.recoveryFollowUps?.length ?? 0) > (previous.recoveryFollowUps?.length ?? 0)
  const reconciliationChanged = (previous.reconciledAt ?? null) !== (next.reconciledAt ?? null)
  const reconciliationDetailsChanged = (previous.reconciliationNote ?? null) !== (next.reconciliationNote ?? null) || (previous.rootCause ?? null) !== (next.rootCause ?? null)
  const approvalRequestChanged = (previous.approvalRequest?.preparedAt ?? null) !== (next.approvalRequest?.preparedAt ?? null)
  if (!reversedNow.length && !requestArchived && !approvalRequestChanged && !decisionChanged && !stageChanged && !amountChanged && !requestedChanged && !approvalChanged && !attributionChanged && !holdChanged && !vendorChanged && !settlementsChanged && !settlementCorrected && !followUpChanged && !followUpSent && !reconciliationChanged && !reconciliationDetailsChanged) return next

  let action: string
  let summary: string
  if (reversedNow.length) {
    action = 'recovery:settlement_reversed'
    summary = REVERSAL_REASON_LABEL[reversedNow[0].reversal!.reason]
  } else if (requestArchived) {
    action = 'request:archived'
    summary = next.recoveryStage === 'confirmed' ? 'Paid request kept in history; a request for the rest can be prepared' : 'Earlier supplier request preserved; new review started'
  } else if (stageChanged && previous.recoveryStage === 'recovered' && next.recoveryStage === 'requested' && (previous.recoveredAmount ?? 0) > 0 && previous.recoveredAmount === next.recoveredAmount) {
    action = 'recovery:remainder_reopened'
    summary = 'Remaining balance reopened'
  } else if (stageChanged && next.recoveryStage === 'requested' && (previous.recoveryStage === 'recovered' || previous.recoveryStage === 'not_recovered')) {
    action = 'outcome:reopened'
    summary = 'Outcome reopened'
  } else if (settlementCorrected) {
    action = 'recovery:settlement_corrected'
    summary = putOn.length ? 'Recorded return corrected' : 'Recorded return removed'
  } else if (settlementAdded) {
    action = 'recovery:settlement_recorded'
    summary = settlementSummary(next.recoverySettlements!.at(-1)!)
  } else if (stageChanged && next.recoveryStage === 'recovered' && (previous.recoveredAmount ?? 0) > 0) {
    action = 'recovery:remainder_closed'
    summary = 'Remaining balance closed'
  } else if (stageChanged && next.recoveryStage === 'recovered') {
    action = 'outcome:recovered'
    summary = 'Money received recorded'
  } else if (stageChanged && next.recoveryStage === 'not_recovered') {
    action = 'outcome:not_recovered'
    summary = 'Closed without recovery'
  } else if (stageChanged && next.recoveryStage === 'requested') {
    action = 'stage:requested'
    summary = next.recoverySimulated ? 'Recovery request simulated' : next.recoverySentEmail ? 'Recovery request sent from Gmail' : 'Recovery request sent'
  } else if ((approvalChanged || attributionChanged) && next.approvedAt) {
    action = 'recovery:approved'
    summary = 'Customer approved recovery outreach'
  } else if (holdChanged) {
    action = next.contactHold ? 'recovery:contact_held' : 'recovery:contact_released'
    summary = next.contactHold ? 'Vendor contact put on hold' : 'Vendor contact hold removed'
  } else if (vendorChanged) {
    const status = next.vendorUpdates?.at(-1)?.status ?? 'update'
    action = `vendor:${status}`
    summary = `Vendor update: ${status.replace(/_/g, ' ')}`
  } else if (next.reconciledAt && !previous.reconciledAt) {
    action = 'accounting:reconciled'
    summary = 'Accounting reconciliation recorded'
  } else if (next.reconciledAt && (reconciliationChanged || reconciliationDetailsChanged)) {
    action = 'accounting:corrected'
    summary = 'Accounting reconciliation updated'
  } else if (followUpSent) {
    action = 'recovery:followup_sent'
    summary = 'Follow-up sent from Gmail'
  } else if (followUpChanged) {
    action = 'recovery:followup_changed'
    summary = next.nextFollowUpAt ? 'Follow-up scheduled' : 'Follow-up cleared'
  } else if (decisionChanged && next.decision === null) {
    action = 'decision:reopened'
    summary = 'Decision taken back'
  } else if (decisionChanged) {
    action = `decision:${next.decision}`
    summary = next.decision === 'confirmed' ? 'Confirmed as real' : next.decision === 'needs_info' ? 'Marked as needing more information' : 'Dismissed as expected'
  } else if (approvalRequestChanged && next.approvalRequest) {
    action = 'approval:requested'
    summary = 'Sent for approval'
  } else if (approvalRequestChanged) {
    action = next.approvalReturned && next.approvalReturned !== previous.approvalReturned ? 'approval:returned' : 'approval:withdrawn'
    summary = action === 'approval:returned' ? 'Sent back for changes' : 'Approval request withdrawn'
  } else if (amountChanged) {
    action = 'outcome:amount_changed'
    summary = 'Recovered amount corrected'
  } else {
    action = 'request:amount_changed'
    summary = 'Requested amount changed'
  }

  if (internal) {
    if (action === 'stage:requested') { action = 'review:filed'; summary = 'Internal review filed' }
    else if (action === 'outcome:not_recovered') { action = 'review:closed'; summary = 'Internal review closed' }
    else if (action === 'outcome:reopened') { action = 'review:reopened'; summary = 'Internal review reopened' }
  }

  const lastSettlement = next.recoverySettlements?.at(-1)
  const lastVendorUpdate = next.vendorUpdates?.at(-1)
  const activeReturned = (state: CaseState) => (state.recoverySettlements ?? (state.recoveryVerification ? [state.recoveryVerification] : [])).filter((entry) => !entry.reversal && (entry.requestGeneration ?? 1) === (state.activeRequestGeneration ?? 1)).reduce((sum, entry) => sum + entry.amount, 0)
  const remaining = next.requestedAmount == null ? null : Math.max(0, Math.round(next.requestedAmount * 100) - Math.round(activeReturned(next) * 100)) / 100
  let eventAmount: number | null = null
  if (action === 'outcome:reopened') eventAmount = previous.recoveryStage === 'not_recovered' ? previous.requestedAmount ?? null : -((previous.activeRequestGeneration ?? 1) > 1 ? activeReturned(previous) : (previous.recoveredAmount ?? 0))
  else if (action === 'recovery:remainder_reopened') eventAmount = Math.max(0, Math.round((previous.requestedAmount ?? 0) * 100) - Math.round(activeReturned(previous) * 100)) / 100
  else if (action === 'recovery:remainder_closed' || action === 'outcome:not_recovered') eventAmount = remaining
  else if (action === 'recovery:settlement_recorded') eventAmount = lastSettlement?.amount ?? null
  else if (action === 'recovery:settlement_reversed') eventAmount = -reversedNow.reduce((sum, entry) => sum + Math.round(entry.amount * 100), 0) / 100
  else if (action === 'recovery:settlement_corrected') eventAmount = -takenOff.reduce((sum, entry) => sum + Math.round(entry.amount * 100), 0) / 100
  else if (action.startsWith('vendor:')) eventAmount = lastVendorUpdate?.amount ?? null
  else if (action === 'recovery:approved' || action === 'stage:requested' || action === 'request:amount_changed' || action === 'approval:requested') eventAmount = next.requestedAmount ?? null
  else if (action === 'outcome:recovered' || action === 'outcome:amount_changed' || action.startsWith('accounting:')) eventAmount = next.recoveredAmount ?? null
  let eventMethod: RecoveryMethod | null = null
  if (action === 'recovery:settlement_recorded') eventMethod = lastSettlement?.method ?? null
  else if (action === 'recovery:settlement_reversed') eventMethod = reversedNow[0].method
  else if (action.startsWith('vendor:')) eventMethod = lastVendorUpdate?.method ?? null
  else if (action === 'recovery:approved' || action === 'stage:requested' || action === 'request:amount_changed') eventMethod = next.requestedResolution ?? null
  else if (action === 'outcome:recovered' || action === 'outcome:amount_changed') eventMethod = next.recoveredVia ?? null
  let eventNote: string | null = null
  if (action === 'recovery:settlement_recorded') eventNote = lastSettlement?.reference ?? null
  else if (action === 'recovery:settlement_reversed') eventNote = reversedNow.map((entry) => [`${entry.reference} reversed`, entry.reversal!.reference, entry.reversal!.note].filter(Boolean).join(' · ')).join('; ')
  else if (action === 'recovery:settlement_corrected') eventNote = `Was ${takenOff.map((entry) => entry.reference).join(', ')}`
  else if (action.startsWith('accounting:')) eventNote = next.reconciliationNote ?? null
  else if (action.startsWith('vendor:')) eventNote = lastVendorUpdate?.note ?? null
  else if (action === 'recovery:contact_held') eventNote = next.contactHold ?? null
  else if (action === 'approval:returned') eventNote = next.approvalReturned?.note ?? null
  else if (action === 'stage:requested' && next.recoverySentEmail) eventNote = sentEmailNote(next.recoverySentEmail)
  else if (action === 'recovery:followup_sent' && next.recoveryFollowUps?.length) eventNote = sentEmailNote(next.recoveryFollowUps[next.recoveryFollowUps.length - 1])
  else if (action === 'recovery:followup_changed' && next.nextFollowUpAt) eventNote = new Date(next.nextFollowUpAt).toLocaleDateString()
  else if (action === 'recovery:approved') eventNote = next.knownBeforeReclaim ? `Known before Reclaim: ${next.knownBeforeNote ?? 'No explanation recorded'}` : 'Newly identified by Reclaim'
  else if (action === 'recovery:remainder_closed' || action === 'outcome:not_recovered' || action === 'outcome:recovered' || action === 'review:closed') eventNote = next.recoveryOutcomeNote ?? null
  else if (action.startsWith('decision:')) eventNote = next.reason ?? null

  let eventAt = Date.now()
  if (reversedNow.length) eventAt = reversedNow[0].reversal!.at
  else if (settlementAdded && lastSettlement?.settledAt) eventAt = lastSettlement.settledAt
  else if ((reconciliationChanged || reconciliationDetailsChanged) && next.reconciledAt) eventAt = next.reconciledAt
  else if (approvalChanged && next.approvedAt) eventAt = next.approvedAt
  else if (vendorChanged && lastVendorUpdate?.at) eventAt = lastVendorUpdate.at
  else if (followUpSent && next.recoveryFollowUps?.length) eventAt = next.recoveryFollowUps[next.recoveryFollowUps.length - 1].sentAt
  else if (stageChanged && previous.recoveryStage === 'confirmed' && next.recoveryStage === 'requested' && next.recoveryRequestedAt) eventAt = next.recoveryRequestedAt
  else if (stageChanged && (next.recoveryStage === 'recovered' || next.recoveryStage === 'not_recovered') && next.recoveryResolvedAt) eventAt = next.recoveryResolvedAt
  const event: CaseEvent = {
    at: eventAt,
    action,
    summary,
    from: { decision: previous.decision, recoveryStage: previous.recoveryStage },
    to: { decision: next.decision, recoveryStage: next.recoveryStage },
    amount: eventAmount,
    method: eventMethod,
    note: eventNote,
    actor,
  }
  // One change can carry more than one customer-recorded fact (approving
  // while putting contact on hold, logging a reply alongside a settlement).
  // The chain above picks the headline; each other fact still gets its own
  // entry so nothing the customer did is silently dropped from the record.
  const stamp = { from: { decision: previous.decision, recoveryStage: previous.recoveryStage }, to: { decision: next.decision, recoveryStage: next.recoveryStage }, actor }
  const alongside: CaseEvent[] = []
  if (approvalChanged && next.approvedAt && action !== 'recovery:approved') {
    alongside.push({ ...stamp, at: next.approvedAt, action: 'recovery:approved', summary: 'Customer approved recovery outreach', amount: next.requestedAmount ?? null, method: next.requestedResolution ?? null, note: next.knownBeforeReclaim ? `Known before Reclaim: ${next.knownBeforeNote ?? 'No explanation recorded'}` : 'Newly identified by Reclaim' })
  }
  if (holdChanged && !action.startsWith('recovery:contact_')) {
    alongside.push({ ...stamp, at: eventAt, action: next.contactHold ? 'recovery:contact_held' : 'recovery:contact_released', summary: next.contactHold ? 'Vendor contact put on hold' : 'Vendor contact hold removed', amount: null, method: null, note: next.contactHold ?? null })
  }
  if (attributionChanged && action !== 'recovery:approved' && next.knownBeforeReclaim != null) {
    alongside.push({ ...stamp, at: eventAt, action: 'recovery:attribution_changed', summary: 'Prior-knowledge answer changed', amount: null, method: null, note: next.knownBeforeReclaim ? `Known before Reclaim: ${next.knownBeforeNote ?? 'No explanation recorded'}` : 'Newly identified by Reclaim' })
  }
  if (vendorChanged && !action.startsWith('vendor:') && lastVendorUpdate) {
    alongside.push({ ...stamp, at: lastVendorUpdate.at, action: `vendor:${lastVendorUpdate.status}`, summary: `Vendor update: ${lastVendorUpdate.status.replace(/_/g, ' ')}`, amount: lastVendorUpdate.amount ?? null, method: lastVendorUpdate.method ?? null, note: lastVendorUpdate.note })
  }
  if (settlementAdded && action !== 'recovery:settlement_recorded' && lastSettlement) {
    alongside.push({ ...stamp, at: lastSettlement.settledAt, action: 'recovery:settlement_recorded', summary: 'Money received recorded', amount: lastSettlement.amount, method: lastSettlement.method, note: lastSettlement.reference })
  }
  for (const entry of putOn) {
    alongside.push({ ...stamp, at: entry.settledAt, action: 'recovery:settlement_recorded', summary: settlementSummary(entry), amount: entry.amount, method: entry.method, note: entry.reference })
  }
  if ((reconciliationChanged || reconciliationDetailsChanged) && next.reconciledAt && !action.startsWith('accounting:')) {
    alongside.push({ ...stamp, at: next.reconciledAt, action: previous.reconciledAt ? 'accounting:corrected' : 'accounting:reconciled', summary: previous.reconciledAt ? 'Accounting reconciliation updated' : 'Accounting reconciliation recorded', amount: next.recoveredAmount ?? null, method: null, note: next.reconciliationNote ?? null })
  }

  const history = previous.history ?? []
  const backfilled: CaseEvent[] = []
  if (action === 'outcome:reopened' && (previous.recoveredAmount ?? 0) > 0) {
    const proofs = previous.recoverySettlements ?? (previous.recoveryVerification ? [previous.recoveryVerification] : [])
    for (const proof of proofs) {
      const recorded = history.some((earlier) =>
        earlier.action === 'recovery:settlement_recorded' && earlier.at === proof.settledAt &&
        earlier.amount === proof.amount && earlier.note === proof.reference
      )
      if (!recorded) backfilled.push({
        at: proof.settledAt,
        action: 'recovery:settlement_recorded',
        summary: 'Earlier money received recorded',
        from: { decision: previous.decision, recoveryStage: previous.recoveryStage },
        to: { decision: previous.decision, recoveryStage: previous.recoveryStage },
        amount: proof.amount,
        method: proof.method,
        note: proof.reference,
        actor: null,
      })
    }
    if (!proofs.length && !history.some((earlier) =>
      earlier.action === 'outcome:recovered' || earlier.action === 'recovery:settlement_recorded'
    )) {
      backfilled.push({
        at: previous.recoveryResolvedAt ?? Math.max(1, event.at - 1),
        action: 'outcome:recovered',
        summary: 'Earlier money received recorded',
        from: { decision: previous.decision, recoveryStage: previous.recoveryStage },
        to: { decision: previous.decision, recoveryStage: previous.recoveryStage },
        amount: previous.recoveredAmount,
        method: previous.recoveredVia ?? null,
        note: previous.recoveryOutcomeNote ?? null,
        actor: null,
      })
    }
  }
  if (action === 'outcome:reopened' && previous.recoveryStage === 'not_recovered' && !history.some((earlier) => earlier.action === 'outcome:not_recovered')) {
    backfilled.push({
      at: previous.recoveryResolvedAt ?? Math.max(1, event.at - 1),
      action: 'outcome:not_recovered',
      summary: 'Earlier balance closed without recovery',
      from: { decision: previous.decision, recoveryStage: previous.recoveryStage },
      to: { decision: previous.decision, recoveryStage: previous.recoveryStage },
      amount: previous.requestedAmount ?? null,
      method: null,
      note: previous.recoveryOutcomeNote ?? null,
      actor: null,
    })
  }
  const closedRemainder = previous.requestedAmount == null ? 0 : Math.max(0, Math.round(previous.requestedAmount * 100) - Math.round((previous.recoveredAmount ?? 0) * 100)) / 100
  if (action === 'outcome:reopened' && previous.recoveryStage === 'recovered' && (previous.recoveredAmount ?? 0) > 0 && closedRemainder > 0) {
    if (!history.some((earlier) => earlier.action === 'recovery:remainder_closed')) backfilled.push({
      at: previous.recoveryResolvedAt ?? Math.max(1, event.at - 1),
      action: 'recovery:remainder_closed',
      summary: 'Earlier remaining balance closed',
      from: { decision: previous.decision, recoveryStage: previous.recoveryStage },
      to: { decision: previous.decision, recoveryStage: previous.recoveryStage },
      amount: closedRemainder,
      method: null,
      note: previous.recoveryOutcomeNote ?? null,
      actor: null,
    })
    backfilled.push({
      at: event.at,
      action: 'recovery:remainder_reopened',
      summary: 'Remaining balance reopened',
      from: { decision: previous.decision, recoveryStage: previous.recoveryStage },
      to: { decision: next.decision, recoveryStage: next.recoveryStage },
      amount: closedRemainder,
      method: null,
      note: 'Outcome corrected',
      actor,
    })
  }
  // Same-moment facts keep their causal order: an approval reads before the send it allowed.
  const fresh = [event, ...alongside].sort((a, b) => a.at - b.at || Number(b.action === 'recovery:approved') - Number(a.action === 'recovery:approved'))
  return { ...next, history: [...history, ...backfilled, ...fresh] }
}

/**
 * Take a decision back. Allowed until a request has actually gone out — after
 * that the vendor has been contacted and the honest path is `reopenOutcome`.
 * Notes and the draft are kept so nothing typed is lost.
 */
export function reopenDecision(state: CaseState): CaseState {
  if (state.recoveryStage === 'requested' || state.recoveryStage === 'recovered' || state.recoveryStage === 'not_recovered') return state
  const base = { ...EMPTY_CASE_STATE, reason: state.reason, recoveryDraft: state.recoveryDraft, recoverySubject: state.recoverySubject, recoveryRecipientEmail: state.recoveryRecipientEmail, requestedResolution: state.requestedResolution }
  return (state.activeRequestGeneration ?? 1) > 1
    ? { ...base, activeRequestGeneration: state.activeRequestGeneration, archivedRequests: state.archivedRequests, recoverySettlements: state.recoverySettlements, recoveredAmount: state.recoveredAmount, legacyRecoveredAmount: state.legacyRecoveredAmount, requiresRevalidation: state.requiresRevalidation, history: state.history }
    : base
}

/** Undo a recorded outcome: the request is still out, and the money figure is cleared rather than kept as a stale claim. */
export function reopenOutcome(state: CaseState): CaseState {
  if (state.recoveryStage !== 'recovered' && state.recoveryStage !== 'not_recovered') return state
  if ((state.activeRequestGeneration ?? 1) > 1) {
    const prior = (state.recoverySettlements ?? []).filter((entry) => (entry.requestGeneration ?? 1) !== state.activeRequestGeneration)
    return { ...state, recoveryStage: 'requested', recoveredAmount: Math.round(prior.filter((entry) => !entry.reversal).reduce((sum, entry) => sum + entry.amount, 0) * 100) / 100, recoveredVia: null, recoveryOutcomeNote: null, recoveryResolvedAt: null, recoveryVerification: null, recoverySettlements: prior, reconciledAt: null, reconciliationNote: null, rootCause: null }
  }
  return { ...state, recoveryStage: 'requested', recoveredAmount: null, recoveredVia: null, recoveryOutcomeNote: null, recoveryResolvedAt: null, recoveryVerification: null, recoverySettlements: null, reconciledAt: null, reconciliationNote: null, rootCause: null }
}

export function queueGroupFor(finding: Finding, state: CaseState | undefined): QueueGroup {
  if (state?.decision === 'needs_info') return 'check'
  if (finding.class === 'recoverable') return 'claim'
  if (finding.class === 'review') return 'check'
  return 'prevent'
}

export const QUEUE_GROUP_LABEL: Record<QueueGroup, string> = {
  claim: 'Ready to claim',
  check: 'Needs your input first',
  prevent: 'Fix the process, no claim',
}

/** One plain sentence explaining what this group actually asks of the reader. */
export const QUEUE_GROUP_SUBTEXT: Record<QueueGroup, string> = {
  claim: 'Evidence is strong enough to act on now — confirm it and send the vendor a request.',
  check: 'Real money might be involved, but you need to confirm one detail before anyone can claim it.',
  prevent: 'No money to recover here. Fixing this stops the same leak from happening again.',
}

export const RECOVERY_STAGE_LABEL: Record<RecoveryStage, string> = {
  confirmed: 'Ready to send',
  requested: 'Waiting on vendor',
  recovered: 'Money back',
  not_recovered: 'Closed, no money back',
}

/** Internal notes never go to a vendor, so "sent"/"waiting on vendor" is
 * wrong for them specifically — everything else in the map still applies. */
const INTERNAL_STAGE_LABEL: Partial<Record<RecoveryStage, string>> = {
  confirmed: 'Ready to file',
  requested: 'Filed, following up',
  recovered: 'Review closed',
  not_recovered: 'Review closed',
}

export function recoveryStageLabel(stage: RecoveryStage, isInternal: boolean): string {
  if (isInternal && INTERNAL_STAGE_LABEL[stage]) return INTERNAL_STAGE_LABEL[stage]
  return RECOVERY_STAGE_LABEL[stage]
}

export const DECISION_LABEL: Record<DecisionValue, string> = {
  confirmed: 'Confirmed',
  needs_info: 'Needs information',
  expected: 'Expected',
}

/** Still part of the active Findings queue — undecided, or waiting on more information. */
export function isInFindingsQueue(state: CaseState | undefined): boolean {
  if (!state || state.decision === null) return true
  return state.decision === 'needs_info'
}

/** Part of the Recovery track: confirmed and carrying an explicit recovery outcome. */
export function isInRecoveryQueue(state: CaseState | undefined): boolean {
  return state?.recoveryStage != null
}

/** Normalize the temporary pre-commercial stage names saved by earlier builds. */
export function normalizeCaseState(state: CaseState): CaseState {
  const legacyStage = state.recoveryStage as string | null
  const recoveryStage: RecoveryStage | null = legacyStage === 'ready_to_prepare' || legacyStage === 'ready_to_contact'
    ? 'confirmed'
    : legacyStage === 'awaiting_response' || legacyStage === 'resolved'
      ? state.decision === 'expected' ? null : 'requested'
      : legacyStage as RecoveryStage | null
  return { ...state, recoveryStage }
}
