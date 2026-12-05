import { createHash } from 'node:crypto'
import type { DatabaseSync } from 'node:sqlite'
import { z } from 'zod'
import { HttpError } from './http.ts'
import type { ProjectStore } from './projectStore.ts'
import { applyDecision, DISMISSAL_TAG_LABEL, type ApprovalRequest, type DismissalTag, recordEvidenceReview, reopenDecision, reopenOutcome, updateRecoveryPackage, withHistory, type CaseState, type RecoveryVerification, type VendorUpdate } from '../src/ledger/caseState.ts'
import { approveRecovery, beginNewRequestReview, closeWithoutRecovery, fileInternalReview, recordEmailSent, recordFollowUpSent, recordHistoricalSettlement, recordVendorUpdate, reconcileRecovery, reopenRemainingBalance, reverseSettlement, setContactHold, setFollowUpAfterDays, setNextFollowUp, startRecoveryRequest, verifyRecovery } from '../src/recovery/model.ts'
import { activeReturned, settlementKey, validSettlements, verifiedReturned } from '../src/recovery/financials.ts'
import { assertRecoveryEligible, evaluateEligibility, type ClaimFinding, type RecoveryEvidence } from '../src/recovery/eligibility.ts'
import { claimContext } from '../src/recovery/claimLinks.ts'
import { isWholeCents, LIMITS, validEmail } from '../src/recovery/validation.ts'
import type { Finding } from '../src/types.ts'

const text = z.string().trim().max(LIMITS.text)
const email = z.string().trim().refine(validEmail)
const cents = z.number().finite().nonnegative().refine((n) => Number.isSafeInteger(Math.round(n * 100)) && isWholeCents(n))
const money = cents.refine((n) => n > 0)
const method = z.enum(['refund', 'credit', 'offset'])
const packageSchema = z.object({ subject: text.min(1).max(LIMITS.subject).refine((value) => !/[\r\n]/.test(value)), body: text.min(1), evidenceAttachment: text.min(1).nullable().optional(), recipientEmail: email, recipientConfirmed: z.literal(true), requestedAmount: money, method })
const reference = z.object({ reference: text.max(LIMITS.reference) })
const identifier = text.max(LIMITS.identifier)
const currency = z.string().trim().max(3)
const minorUnits = z.number().int().nonnegative()
/**
 * Evidence may be saved in parts: any answer can still be blank. Only the gate
 * (evaluateEligibility) decides whether it is complete, and it never counts a blank.
 */
const evidenceSchema = z.object({
  entity: reference.extend({ entityId: identifier }),
  supplier: reference.extend({ supplierId: identifier, contact: z.object({ email, source: z.enum(['supplier_record', 'document']), reference: text.min(1).max(LIMITS.reference) }).optional() }),
  payments: z.array(reference.extend({ recordId: identifier.min(1), paymentId: identifier, obligationId: identifier, amountMinor: minorUnits.positive(), currency, settled: z.boolean() })).min(2).max(500),
  obligation: reference.extend({ obligationId: identifier, amountMinor: minorUnits, currency }),
  checks: z.record(z.string(), z.object({ reference: text, confirmed: z.boolean() })),
  priorReturns: z.array(z.object({ reference: text.min(1).max(LIMITS.reference), method: z.enum(['refund', 'credit']), amountMinor: minorUnits.positive(), appliedToBill: text.max(LIMITS.reference).optional() })).max(30).optional(),
  contradictions: z.array(text).max(5000),
  notes: text,
})
const settlementSchema = z.object({ amount: money, method, source: z.enum(['bank', 'accounting', 'document', 'manual']), reference: text.min(1).max(LIMITS.reference), settledAt: z.number().finite().positive(), appliedToBill: text.max(LIMITS.reference).optional() })
const commandSchema = z.object({
  commandId: z.uuid(),
  expectedRevision: z.number().int().nonnegative(),
  findingId: z.string().min(1).max(150),
  type: z.enum(['decision', 'evidence', 'submit_for_approval', 'cancel_approval_request', 'approve', 'approve_and_request', 'request', 'email_sent', 'followup_sent', 'followup_days', 'contact_hold', 'followup', 'vendor_update', 'settlement', 'reverse_settlement', 'historical_settlement', 'begin_new_request_review', 'close', 'file_internal_review', 'close_internal_review', 'reconcile', 'reopen', 'reopen_balance']),
  input: z.unknown(),
})
const CLOCK_DRIFT = 600_000
const approvalInput = z.object({ package: packageSchema, knownBeforeReclaim: z.boolean(), knownBeforeNote: text.nullable() })
type Command = z.infer<typeof commandSchema>

/**
 * Who may do what to a case, from the workspace the command runs in
 * (server/team.ts). One person in their own workspace may do everything, as
 * before teams; a viewer may do nothing; a bookkeeper may prepare and send a
 * request for approval but not approve it; with a second approver required,
 * an approval must be of a request someone else prepared, exactly as they
 * prepared it.
 */
export interface CasePolicy {
  actorId: string
  canWrite: boolean
  canApprove: boolean
  secondApprover: boolean
}
const MONEY_COMMANDS = new Set(['settlement', 'reverse_settlement', 'historical_settlement'])

export const soloPolicy = (actorId: string): CasePolicy => ({ actorId, canWrite: true, canApprove: true, secondApprover: false })

const sameRequest = (pending: ApprovalRequest, data: z.infer<typeof approvalInput>) =>
  pending.subject === data.package.subject && pending.body === data.package.body && (pending.evidenceAttachment ?? null) === (data.package.evidenceAttachment ?? null) &&
  pending.recipientEmail === data.package.recipientEmail && pending.requestedAmount === data.package.requestedAmount && pending.method === data.package.method &&
  pending.knownBeforeReclaim === data.knownBeforeReclaim && (pending.knownBeforeNote ?? null) === (data.knownBeforeReclaim ? data.knownBeforeNote?.trim() || null : null)
type StoredEnvironment = { records?: Array<Record<string, unknown> & { id: string }>; result?: { findings?: Array<Record<string, unknown> & { id: string }> }; caseStates?: Record<string, CaseState>; historicalFindings?: unknown[] }
type EventRow = { command_hash: string; revision: number }

function factFinding(env: StoredEnvironment, findingId: string): Finding | null {
  const row = env.result?.findings?.find((f) => f.id === findingId)
  if (!row) return null
  const records = new Map((env.records ?? []).map((record) => [record.id, record]))
  return { ...row, relatedRecords: ((row.relatedRecords as Array<{ id: string }>) ?? []).map((ref) => records.get(ref.id) ?? ref) } as unknown as Finding
}

function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input)
  if (!result.success) throw new HttpError(400, 'The case command is malformed.', 'validation')
  return result.data
}

/** Null when the command left the case exactly as it was (a repeated save): that is a success with nothing to store. */
function applyCommand(db: DatabaseSync, userId: string, projectId: string, project: Record<string, unknown>, cmd: Command, actor: string, at: number, policy: CasePolicy): { project: Record<string, unknown>; sourceRefs: string[] } | null {
  const env = project.environment as StoredEnvironment | undefined
  const stored = env && factFinding(env, cmd.findingId)
  if (!env || !stored) throw new HttpError(404, 'That case is not in this account.')
  const states = env.caseStates ?? {}
  const all = (env.result?.findings ?? []).map((row) => factFinding(env, row.id)!).filter(Boolean)
  const claims = claimContext(all, states)
  // Carries what an earlier case on the same payments already has out or back, so it is never asked for twice.
  const finding: ClaimFinding = claims.finding(stored)
  // Taking back a dismissal carried over from a replaced finding needs the carried decision to take back.
  const prior: CaseState = states[cmd.findingId] ?? (cmd.type === 'reopen' ? claims.state(stored) : { decision: null, reason: null, decidedAt: null, recoveryStage: null })
  // A check that is not a recovery candidate is looked into inside the business; nothing about it goes to a vendor.
  const internal = finding.class !== 'recoverable'
  // The screen files one as a request with no recipient. One that names a recipient went to a vendor, and is judged as that.
  const internalFiling = cmd.type === 'file_internal_review' || (cmd.type === 'request' && internal && !(cmd.input as { recipientEmail?: string } | null)?.recipientEmail)
  // A computer's clock a few minutes fast is not a date in the future.
  const notAhead = (time: number) => (time > at && time <= at + CLOCK_DRIFT ? at : time)
  const requestChange = ['decision', 'evidence', 'approve', 'approve_and_request', 'request', 'reopen'].includes(cmd.type)
  const priorGeneration = prior.activeRequestGeneration ?? 1
  if (requestChange && prior.recoveryStage === 'confirmed' &&
    db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'gmail_sends'").get()) {
    const send = db.prepare("SELECT status FROM gmail_sends WHERE user_id = ? AND project_id = ? AND finding_id = ? AND generation = ? AND status IN ('sending', 'sent')")
      .get(userId, projectId, cmd.findingId, priorGeneration)
    if (send) throw new HttpError(409, 'A Gmail send is in progress or has a receipt waiting to be recorded. Check the send before changing the request.', 'gmail_receipt_pending')
  }
  if (prior.requiresRevalidation && !internalFiling && (cmd.type === 'approve' || cmd.type === 'approve_and_request' || cmd.type === 'request' || cmd.type === 'submit_for_approval')) {
    throw new HttpError(409, 'Revalidate the case evidence before approving or recording another request.', 'revalidation_required')
  }
  if (prior.requiresRevalidation && (cmd.type === 'followup' || cmd.type === 'followup_days')) {
    throw new HttpError(409, 'Review the historical request before scheduling another supplier follow-up.', 'revalidation_required')
  }
  let next: CaseState = prior
  let revisedFinding: Finding | null = null
  const priorReturnedMinor = Math.round((verifiedReturned(prior) - activeReturned(prior)) * 100)
  const checkNewAmount = (amount: number) => {
    const gate = evaluateEligibility(finding, finding.evidence, all)
    if (gate.potentialAmountMinor === null || Math.round(amount * 100) > gate.potentialAmountMinor - priorReturnedMinor) {
      throw new Error('The request exceeds the evidence-supported amount remaining after earlier returns.')
    }
  }
  try {
    switch (cmd.type) {
      case 'decision': {
        if (prior.recoveryStage === 'requested' || prior.recoveryStage === 'recovered' || prior.recoveryStage === 'not_recovered') throw new Error('A sent request must be resolved before changing the review decision.')
        const data = parse(z.object({ decision: z.enum(['confirmed', 'needs_info', 'expected']), reason: text.nullable(), dismissalTag: z.enum(Object.keys(DISMISSAL_TAG_LABEL) as [DismissalTag, ...DismissalTag[]]).nullable().optional() }), cmd.input)
        if (priorGeneration > 1 && prior.requiresRevalidation && data.decision === 'confirmed') throw new Error('Review fresh evidence before confirming a new request.')
        next = applyDecision(prior, data, at)
        break
      }
      case 'begin_new_request_review': {
        const data = parse(z.object({ acknowledged: z.literal(true) }), cmd.input)
        if (!data.acknowledged) throw new Error('Review acknowledgement is required.')
        next = beginNewRequestReview(prior, at)
        break
      }
      case 'evidence': {
        if (prior.recoveryStage === 'requested' || prior.recoveryStage === 'recovered' || prior.recoveryStage === 'not_recovered') throw new Error('Resolve the open request before replacing its evidence.')
        const raw = parse(evidenceSchema, cmd.input)
        const sourceIds = finding.relatedRecords.map((record) => record.id).sort()
        if (raw.payments.map((payment) => payment.recordId).sort().join('|') !== sourceIds.join('|')) throw new Error('Payment evidence must refer to exactly the source rows in this check.')
        const returnRefs = new Set(validSettlements(prior).map((entry) => entry.reference.trim().toLowerCase()))
        if (raw.priorReturns?.some((entry) => returnRefs.has(entry.reference.toLowerCase()))) throw new Error('This return is already recorded against an earlier request.')
        const stamp = <T extends { reference: string }>(entry: T): T & { confirmedBy: string; confirmedAt: number } => ({ ...entry, confirmedBy: actor, confirmedAt: at })
        const evidence: RecoveryEvidence = {
          entity: stamp(raw.entity), supplier: stamp(raw.supplier),
          payments: raw.payments.map(stamp), obligation: stamp(raw.obligation),
          checks: Object.fromEntries(Object.entries(raw.checks).map(([key, value]) => [key, { ...stamp(value), confirmed: value.confirmed }])),
          priorReturns: raw.priorReturns?.map(stamp),
          contradictions: raw.contradictions, notes: raw.notes,
        }
        // Evidence given again on a finding raised again from payments all still here replaces the old reason it was set aside.
        const live = new Set((env.records ?? []).map((record) => String((record as { id?: unknown }).id)))
        const claimedElsewhere = all.some((other) => other.id !== finding.id && !other.suppressionReason && other.relatedRecords.filter((record) => finding.relatedRecords.some((mine) => mine.id === record.id)).length >= 2)
        const clear = Boolean(finding.suppressionReason) && !claimedElsewhere && finding.relatedRecords.every((record) => live.has(record.id))
        const gate = evaluateEligibility({ ...finding, evidence, contradictoryEvidence: [], ...(clear ? { suppressionReason: null } : {}) }, evidence, all)
        revisedFinding = { ...stored, ...(clear ? { suppressionReason: null } : {}), evidence, ...gate, classification: gate.eligible ? 'recovery_candidate' : 'review_needed', class: gate.eligible ? 'recoverable' : 'review', requiresRevalidation: !gate.eligible }
        next = recordEvidenceReview(prior, gate.eligible, actor, at)
        break
      }
      case 'submit_for_approval': {
        const data = parse(approvalInput, cmd.input)
        if (prior.decision !== 'confirmed' || prior.recoveryStage !== 'confirmed') throw new Error('Review the case before sending it for approval.')
        if (prior.approvedAt) throw new Error('This request is already approved.')
        if (prior.contactHold) throw new Error('Remove the vendor contact hold before sending the request for approval.')
        const knownBeforeNote = data.knownBeforeNote?.trim() || null
        if (data.knownBeforeReclaim && !knownBeforeNote) throw new Error('Explain how your team already knew about this issue in a disclosure note.')
        assertRecoveryEligible(finding, all, data.package.requestedAmount)
        checkNewAmount(data.package.requestedAmount)
        const request: ApprovalRequest = {
          subject: data.package.subject, body: data.package.body, evidenceAttachment: data.package.evidenceAttachment ?? null, recipientEmail: data.package.recipientEmail,
          requestedAmount: data.package.requestedAmount, method: data.package.method, knownBeforeReclaim: data.knownBeforeReclaim, knownBeforeNote: data.knownBeforeReclaim ? knownBeforeNote : null,
          preparedBy: actor, preparedById: policy.actorId, preparedAt: at,
        }
        next = { ...updateRecoveryPackage(prior, { ...data.package, evidenceAttachment: request.evidenceAttachment, requestedResolution: data.package.method }), approvalRequest: request, approvalReturned: null }
        break
      }
      case 'cancel_approval_request': {
        const data = parse(z.object({ note: text.max(1000).nullable().optional() }), cmd.input)
        const pending = prior.approvalRequest
        if (!pending) throw new Error('Nothing on this case is waiting for approval.')
        const ownRequest = pending.preparedById === policy.actorId
        if (!ownRequest && !policy.canApprove) throw new HttpError(403, 'Only the person who prepared this request, the owner or an admin can take it back.', 'forbidden')
        next = { ...prior, approvalRequest: null, approvalReturned: ownRequest ? prior.approvalReturned ?? null : { by: actor, at, note: data.note?.trim() || null } }
        break
      }
      case 'approve':
      case 'approve_and_request': {
        const data = parse(approvalInput, cmd.input)
        if (!policy.canApprove) throw new HttpError(403, 'Only the owner or an admin can approve a request. Send it for approval instead.', 'approval_not_allowed')
        if (prior.decision !== 'confirmed' || prior.recoveryStage !== 'confirmed') throw new Error('Review the case before approval.')
        if (policy.secondApprover) {
          const pending = prior.approvalRequest
          if (!pending) throw new HttpError(409, 'This workspace needs a second person to approve. Send the request for approval first.', 'approval_request_required')
          if (pending.preparedById === policy.actorId) throw new HttpError(403, 'Someone other than the person who prepared this request must approve it.', 'separation_of_duties')
          if (!sameRequest(pending, data)) throw new HttpError(409, 'The request changed after it was sent for approval. Review the current version before approving it.', 'approval_request_changed')
        }
        assertRecoveryEligible(finding, all, data.package.requestedAmount)
        checkNewAmount(data.package.requestedAmount)
        const approved = { ...approveRecovery(updateRecoveryPackage(prior, { ...data.package, evidenceAttachment: data.package.evidenceAttachment ?? null, requestedResolution: data.package.method }), { at, knownBeforeReclaim: data.knownBeforeReclaim, knownBeforeNote: data.knownBeforeNote }), approvedBy: actor, approvalRequest: null, approvalReturned: null }
        next = cmd.type === 'approve_and_request' ? startRecoveryRequest(approved, data.package.requestedAmount, at, finding.dollarImpact) : approved
        break
      }
      case 'file_internal_review':
      case 'request': {
        if (internalFiling) {
          if (!internal) throw new Error('Only an internal review can be filed this way. A vendor request needs its recipient and approval.')
          const note = parse(z.object({ subject: text.max(LIMITS.subject), body: text }), cmd.input)
          next = fileInternalReview(prior, note, at)
          break
        }
        const data = parse(packageSchema, cmd.input)
        assertRecoveryEligible(finding, all, data.requestedAmount)
        checkNewAmount(data.requestedAmount)
        if (prior.requestedAmount !== data.requestedAmount || prior.recoveryRecipientEmail !== data.recipientEmail || prior.recoverySubject !== data.subject ||
          prior.recoveryDraft !== data.body || prior.requestedResolution !== data.method || (prior.recoveryEvidenceAttachment ?? null) !== (data.evidenceAttachment ?? null)) {
          throw new Error('Approve the exact request before marking it sent.')
        }
        next = startRecoveryRequest(prior, data.requestedAmount, at, finding.dollarImpact)
        break
      }
      case 'vendor_update': {
        const data = parse(z.object({ status: z.string().min(1).max(50), note: text.min(1), at: z.number().finite(), amount: cents.optional(), method: method.optional(), expectedAt: z.number().finite().optional() }), cmd.input)
        if (prior.requiresRevalidation && data.status === 'followed_up') throw new HttpError(409, 'Review the historical request before recording another supplier follow-up.', 'revalidation_required')
        next = recordVendorUpdate(prior, { ...data, at: notAhead(data.at) } as VendorUpdate, at)
        break
      }
      case 'email_sent':
      case 'followup_sent': {
        const data = parse(z.object({ messageId: text.min(1).max(300) }), cmd.input)
        const table = cmd.type === 'email_sent' ? 'gmail_sends' : 'gmail_follow_ups'
        const amountColumn = cmd.type === 'email_sent' ? 'amount_minor' : 'NULL AS amount_minor'
        const sent = db.prepare(`SELECT message_id, from_email, to_email, cc, sent_at, ${amountColumn} FROM ${table} WHERE user_id = ? AND project_id = ? AND finding_id = ? AND generation = ? AND message_id = ? AND status = 'sent'`)
          .get(userId, projectId, cmd.findingId, priorGeneration, data.messageId) as { message_id: string; from_email: string; to_email: string; cc: string; sent_at: number; amount_minor: number | null } | undefined
        if (!sent) throw new Error('This Gmail send is not recorded for this account and case.')
        const receipt = { channel: 'gmail' as const, messageId: sent.message_id, from: sent.from_email, to: sent.to_email, cc: sent.cc ? sent.cc.split(',') : [], sentAt: sent.sent_at }
        next = cmd.type === 'email_sent' ? recordEmailSent(prior, receipt, (sent.amount_minor ?? 0) / 100) : recordFollowUpSent(prior, receipt)
        break
      }
      case 'followup_days': {
        const data = parse(z.object({ days: z.number().int().min(1).max(90) }), cmd.input)
        next = setFollowUpAfterDays(prior, data.days)
        break
      }
      case 'contact_hold': {
        const data = parse(z.object({ reason: text.nullable() }), cmd.input)
        next = setContactHold(prior, data.reason)
        break
      }
      case 'followup': {
        const data = parse(z.object({ at: z.number().finite().positive().nullable() }), cmd.input)
        next = setNextFollowUp(prior, data.at)
        break
      }
      case 'settlement': {
        const data = parse(settlementSchema.extend({ excessConfirmed: z.boolean().optional(), replaces: text.max(LIMITS.text).optional(), remove: z.boolean().optional() }), cmd.input)
        if (finding.evidence?.priorReturns?.some((entry) => entry.reference.trim().toLowerCase() === data.reference.toLowerCase())) throw new Error('This return was already included in the evidence review.')
        // One vendor payment can cover several cases, so the same reference may be split across them;
        // verifyRecovery refuses it twice inside one case.
        const gate = evaluateEligibility(finding, finding.evidence, all)
        next = verifyRecovery(prior, { ...data, settledAt: notAhead(data.settledAt), supportedAmount: gate.potentialAmountMinor === null ? undefined : gate.potentialAmountMinor / 100 }, at)
        break
      }
      case 'reverse_settlement': {
        const data = parse(z.object({ key: text.min(1).max(LIMITS.text), reason: z.enum(['bounced', 'recalled', 'credit_reversed', 'other']), at: z.number().finite().positive(), reference: text.min(1).max(LIMITS.reference), note: text.max(LIMITS.text).nullable().optional() }), cmd.input)
        next = reverseSettlement(prior, { ...data, at: notAhead(data.at) }, at)
        break
      }
      case 'historical_settlement': {
        const data = parse(settlementSchema.extend({ generation: z.number().int().positive() }), cmd.input)
        data.settledAt = notAhead(data.settledAt)
        if (data.settledAt > at) throw new Error('A return cannot be dated in the future.')
        if (finding.evidence?.priorReturns?.some((entry) => entry.reference.trim().toLowerCase() === data.reference.toLowerCase())) throw new Error('This return was already included in the evidence review.')
        const archived = prior.archivedRequests?.find((request) => request.generation === data.generation)
        if (!archived) throw new Error('Select an archived request for this return.')
        if ((data.method === 'credit' || data.method === 'offset') && !data.appliedToBill?.trim()) throw new Error('Enter the bill where the credit was applied.')
        if (validSettlements(prior).some((entry) => settlementKey(entry) === settlementKey(data))) throw new Error('This return reference was already recorded.')
        const oldReturnedMinor = Math.round(validSettlements(prior).filter((entry) => (entry.requestGeneration ?? 1) === data.generation).reduce((sum, entry) => sum + entry.amount, 0) * 100)
        if (Math.round(data.amount * 100) > Math.round((archived.requestedAmount ?? 0) * 100) - oldReturnedMinor) throw new Error('The return exceeds the remaining amount of the earlier request.')
        const proof: RecoveryVerification = { amount: data.amount, method: data.method, source: data.source, reference: data.reference, settledAt: data.settledAt, appliedToBill: data.appliedToBill }
        const gate = evaluateEligibility(finding, finding.evidence, all)
        next = recordHistoricalSettlement(prior, data.generation, proof, gate.potentialAmountMinor === null ? 0 : gate.potentialAmountMinor / 100)
        break
      }
      case 'reconcile': {
        const data = parse(z.object({ note: text.min(1), rootCause: text }), cmd.input)
        next = reconcileRecovery(prior, { ...data, at })
        break
      }
      case 'close_internal_review':
      case 'close': {
        if (cmd.type === 'close_internal_review' && !internal) throw new Error('Only an internal review can be closed this way.')
        const data = parse(z.object({ reason: text.min(1) }), cmd.input)
        next = closeWithoutRecovery(prior, data.reason, at)
        break
      }
      case 'reopen': {
        if (prior.requiresRevalidation && (prior.recoveryStage === 'recovered' || prior.recoveryStage === 'not_recovered')) throw new Error('Preserve the historical request before correcting its outcome.')
        next = prior.recoveryStage === 'recovered' || prior.recoveryStage === 'not_recovered' ? reopenOutcome(prior) : reopenDecision(prior)
        break
      }
      case 'reopen_balance': {
        const gate = evaluateEligibility(finding, finding.evidence, all)
        next = reopenRemainingBalance(prior, at, gate.potentialAmountMinor === null ? 0 : gate.potentialAmountMinor / 100)
        break
      }
    }
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new HttpError(409, error instanceof Error ? error.message : 'Invalid case transition.', 'invalid_transition')
  }
  // A request waiting for approval is about the case as it stood; new evidence or a changed review takes it back.
  if (next.approvalRequest && (cmd.type === 'evidence' || next.decision !== 'confirmed' || next.recoveryStage !== 'confirmed' || Boolean(next.approvedAt))) next = { ...next, approvalRequest: null }
  const changed = JSON.stringify(next) !== JSON.stringify(prior) || Boolean(revisedFinding)
  if (!changed) return null
  const nextState = withHistory(prior, next, actor, internal)
  const findingRows = env.result?.findings ?? []
  const nextEnv = { ...env, caseStates: { ...states, [cmd.findingId]: nextState }, result: { ...env.result, findings: findingRows.map((row) => row.id === cmd.findingId ? { ...(revisedFinding ?? row), relatedRecords: stored.relatedRecords.map((record) => ({ id: record.id })), customerDecision: nextState.decision } : row) }, updatedAt: at }
  return { project: { ...project, environment: nextEnv, updatedAt: at }, sourceRefs: stored.relatedRecords.map((record) => record.id) }
}

export class CaseCommands {
  private readonly db: DatabaseSync
  private readonly projects: ProjectStore

  constructor(db: DatabaseSync, projects: ProjectStore) {
    this.db = db
    this.projects = projects
  }

  migrateLegacy(): number {
    const rows = this.db.prepare('SELECT user_id, id, updated_at, revision FROM projects').all() as Array<{ user_id: string; id: string; updated_at: number; revision: number }>
    const insert = this.db.prepare("INSERT OR IGNORE INTO case_events (user_id, project_id, finding_id, command_id, command_hash, action, actor, at, prior_revision, revision, source_refs) VALUES (?, ?, ?, ?, ?, 'legacy_assertion', NULL, ?, ?, ?, ?)")
    let count = 0
    for (const row of rows) {
      const already = this.db.prepare('SELECT 1 FROM case_events WHERE user_id = ? AND project_id = ? LIMIT 1').get(row.user_id, row.id)
      if (already) continue
      let project: Record<string, unknown> | null
      try {
        project = this.projects.get(row.user_id, row.id)
      } catch {
        // One audit that can't be opened must not stop the server for everyone.
        // It can't be used either, so it is quarantined whenever it opens again.
        console.error('a stored audit could not be opened during startup; it was left as it is')
        continue
      }
      const env = project?.environment as StoredEnvironment | undefined
      if (!project || !env || !Object.keys(env.caseStates ?? {}).length) continue
      this.db.exec('BEGIN IMMEDIATE')
      try {
      const migratedStates = Object.fromEntries(Object.entries(env.caseStates ?? {}).map(([id, state]) => [id, {
        ...state,
        ...(state.approvedAt ? { legacyApprovedAt: state.approvedAt } : {}),
        ...((state.recoveredAmount ?? 0) > 0 ? { legacyRecoveredAmount: state.recoveredAmount } : {}),
        requiresRevalidation: true,
        approvedAt: state.recoveryStage === 'confirmed' ? null : state.approvedAt,
      }]))
      const revision = this.projects.upsert(row.user_id, { ...project, environment: { ...env, caseStates: migratedStates } })
      for (const findingId of Object.keys(env?.caseStates ?? {})) {
        const finding = factFinding(env!, findingId)
        const result = insert.run(row.user_id, row.id, findingId, `legacy:${findingId}`, '', row.updated_at, row.revision, revision, JSON.stringify(finding?.relatedRecords.map((record) => record.id) ?? []))
        count += Number(result.changes)
      }
      this.db.exec('COMMIT')
      } catch (error) {
        this.db.exec('ROLLBACK')
        // The database refusing a write is everyone's problem; a malformed audit is only its own.
        if ((error as { code?: unknown }).code === 'ERR_SQLITE_ERROR') throw error
        console.error('a stored audit is malformed and could not be reviewed during startup; it was left as it is')
      }
    }
    return count
  }

  execute(userId: string, actor: string, projectId: string, untrusted: unknown, policy: CasePolicy = soloPolicy(actor)): { revision: number; project: Record<string, unknown>; replayed: boolean } {
    const cmd = parse(commandSchema, untrusted)
    if (!policy.canWrite) throw new HttpError(403, 'You can look at this workspace but not change it. Ask its owner for edit access.', 'forbidden')
    // Recording money as received (or undoing that) bills the success fee and closes the books on a case:
    // the same people who may approve a request, as in the approvals queue.
    if (MONEY_COMMANDS.has(cmd.type) && !policy.canApprove) throw new HttpError(403, 'Only the owner or an admin can record money received. Ask them to record it.', 'approval_not_allowed')
    const hash = createHash('sha256').update(JSON.stringify(cmd)).digest('hex')
    this.db.exec('BEGIN IMMEDIATE')
    try {
      const duplicate = this.db.prepare('SELECT command_hash, revision FROM case_events WHERE user_id = ? AND project_id = ? AND command_id = ?').get(userId, projectId, cmd.commandId) as EventRow | undefined
      if (duplicate) {
        if (duplicate.command_hash !== hash) throw new HttpError(409, 'A command ID was reused with different content.', 'command_reused')
        const project = this.projects.get(userId, projectId)!
        this.db.exec('COMMIT')
        return { revision: this.projects.revision(userId, projectId)!, project, replayed: true }
      }
      const project = this.projects.get(userId, projectId)
      const revision = this.projects.revision(userId, projectId)
      if (!project || revision === null) throw new HttpError(404, 'That project is not in this account.')
      if (cmd.expectedRevision !== revision) throw new HttpError(409, 'This project changed on another device. Reload and review the newer version before retrying.', 'revision_conflict', { revision: String(revision) })
      const result = applyCommand(this.db, userId, projectId, project, cmd, actor, Date.now(), policy)
      // Saving the same thing twice is a success; there is nothing new to store or log.
      if (!result) {
        this.db.exec('COMMIT')
        return { revision, project, replayed: false }
      }
      const nextRevision = this.projects.upsert(userId, result.project)
      this.db.prepare('INSERT INTO case_events (user_id, project_id, finding_id, command_id, command_hash, action, actor, at, prior_revision, revision, source_refs) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .run(userId, projectId, cmd.findingId, cmd.commandId, hash, cmd.type, actor, Date.now(), revision, nextRevision, JSON.stringify(result.sourceRefs))
      this.db.exec('COMMIT')
      return { revision: nextRevision, project: result.project, replayed: false }
    } catch (error) {
      this.db.exec('ROLLBACK')
      throw error
    }
  }
}
