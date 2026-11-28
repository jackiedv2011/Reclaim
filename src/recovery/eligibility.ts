import type { Finding } from '../types.ts'

export type EvidenceState = 'insufficient' | 'records_supported' | 'contradicted' | 'suppressed' | 'customer_confirmed' | 'eligible'
export interface EvidenceReference { reference: string; confirmedBy: string; confirmedAt: number }
export interface EvidenceConfirmation extends EvidenceReference { confirmed: boolean }
export interface PriorReturn extends EvidenceReference {
  method: 'refund' | 'credit'
  amountMinor: number
  appliedToBill?: string
}
export interface SupplierContact {
  email: string
  source: 'supplier_record' | 'document'
  reference: string
}
export const EVIDENCE_CHECKS = [
  ['duplicateImport', 'Duplicate import ruled out'], ['refund', 'Refund search complete'],
  ['credit', 'Credit search complete'], ['void', 'Void search: neither payment voided'],
  ['reversal', 'Reversal search: neither payment reversed'],
  ['installment', 'Not installments, splits or retainage'], ['recurring', 'Not separate recurring obligations'],
  ['customerConfirmation', 'Customer confirms the duplicate payment'],
] as const
/**
 * An overpayment is one payment above its bill. Before it is money owed, rule out what
 * usually explains the gap: the payment also covered other bills, the bill grew later
 * (change order, freight, tax, a fee), or the extra was a deposit toward a later bill.
 */
export const OVERPAYMENT_EVIDENCE_CHECKS = [
  ['refund', 'Refund search complete'], ['credit', 'Credit search complete'],
  ['void', 'Void search: the payment was not voided'], ['reversal', 'Reversal search: the payment was not reversed'],
  ['combinedPayment', 'The payment covered only this bill'],
  ['adjustment', 'No later charge or change explains the difference'],
  ['prepayment', 'Not a deposit or prepayment toward a later bill'],
  ['customerConfirmation', 'Customer confirms the overpayment'],
] as const
export type EvidenceCheck = typeof EVIDENCE_CHECKS[number][0] | typeof OVERPAYMENT_EVIDENCE_CHECKS[number][0]
/** The rules a supplier request can come from. Every other rule is a review, a saving or a security check. */
export const RECOVERY_RULES: readonly Finding['type'][] = ['exact_duplicate', 'near_duplicate', 'overpayment']
export const hasRecoveryGate = (type: Finding['type']) => RECOVERY_RULES.includes(type)
/** The checks a reviewer answers for this rule, as [key, label] pairs. */
export function evidenceChecksFor(type: Finding['type']): ReadonlyArray<readonly [EvidenceCheck, string]> {
  return type === 'overpayment' ? OVERPAYMENT_EVIDENCE_CHECKS : EVIDENCE_CHECKS
}
/** Every check label by key, across rules (labels for shared keys differ only in wording). */
export const EVIDENCE_CHECK_LABELS = Object.fromEntries([...OVERPAYMENT_EVIDENCE_CHECKS, ...EVIDENCE_CHECKS]) as Record<EvidenceCheck, string>
/** A field filled from a source system rather than typed. It informs the reviewer; it never counts as an attestation. */
export interface EvidenceAutofill { source: 'quickbooks'; pulledAt: number; txnIds: string[] }
export interface RecoveryEvidence {
  /** Reviewed company and stable supplier identities; CSV names alone do not establish either. */
  entity?: EvidenceReference & { entityId: string }
  supplier?: EvidenceReference & { supplierId: string; contact?: SupplierContact }
  payments: Array<EvidenceReference & { recordId: string; paymentId: string; amountMinor: number; currency: string; settled: boolean; obligationId: string }>
  obligation: EvidenceReference & { obligationId: string; amountMinor: number; currency: string }
  checks: Partial<Record<EvidenceCheck, EvidenceConfirmation>>
  /** Returns confirmed against source records before the request was opened. */
  priorReturns?: PriorReturn[]
  contradictions: string[]
  notes: string
  /** Keyed by field (see autofillKey in quickbooksEvidence.ts). Absent for evidence a person typed. */
  autofilled?: Record<string, EvidenceAutofill>
}
/**
 * Money already tied up on the same payments by an earlier case that later
 * records replaced: what it got back, and what it still has out with the
 * vendor. Worked out from the case states (see claimLinks.ts) and never saved
 * on the finding.
 */
export interface LinkedClaims {
  findingIds: string[]
  returns: Array<{ reference: string; amountMinor: number }>
  outstandingMinor: number
}
export type ClaimFinding = Finding & { linkedClaims?: LinkedClaims }
const attested = (item: EvidenceReference | undefined) => Boolean(item && typeof item.reference === 'string' && item.reference.trim() && typeof item.confirmedBy === 'string' && item.confirmedBy.trim() && Number.isFinite(item.confirmedAt) && item.confirmedAt > 0)
const minor = (n: number) => Number.isSafeInteger(n) && n > 0
// The initial recovery workflow and accounting ledger support two-decimal currencies.
const supportedCurrency = (code: string) => ['USD'].includes(code)

export function evaluateEligibility(finding: ClaimFinding, evidence: RecoveryEvidence | undefined = finding.evidence, otherFindings: Finding[] = []) {
  const missingEvidence: string[] = []
  const contradictoryEvidence = [...(evidence?.contradictions ?? []), ...(finding.contradictoryEvidence ?? [])].filter(Boolean)
  if (!hasRecoveryGate(finding.type)) missingEvidence.push('This rule has no supported recovery evidence gate.')
  // A duplicate is two or more payments for one bill; an overpayment is one or more payments above it.
  const minimumRecords = finding.type === 'overpayment' ? 1 : 2
  if (finding.suppressionReason) contradictoryEvidence.push(finding.suppressionReason)
  const records = finding.relatedRecords
  const knownEntities = new Set(records.map((record) => record.company?.trim().toLowerCase()).filter(Boolean))
  if (knownEntities.size > 1) contradictoryEvidence.push('Payments belong to different companies.')
  if (!evidence?.entity || !attested(evidence.entity) || !evidence.entity.entityId.trim()) missingEvidence.push('Confirm the company or legal entity and cite where it is identified.')
  else if (knownEntities.size === 1 && !knownEntities.has(evidence.entity.entityId.trim().toLowerCase())) contradictoryEvidence.push('The confirmed company does not match the source rows.')
  const knownSupplierIds = new Set(records.map((record) => record.quickbooks?.vendorId ?? record.stableSupplierId).filter(Boolean))
  if (knownSupplierIds.size > 1) contradictoryEvidence.push('Payments have different supplier IDs in the source system.')
  if (!evidence?.supplier || !attested(evidence.supplier) || !evidence.supplier.supplierId.trim()) missingEvidence.push('Confirm one stable supplier ID and cite the supplier record.')
  else if (knownSupplierIds.size === 1 && !knownSupplierIds.has(evidence.supplier.supplierId.trim())) contradictoryEvidence.push('The confirmed supplier ID does not match the source records.')
  const payments = evidence?.payments ?? []
  const obligation = evidence?.obligation
  const currency = obligation?.currency?.trim().toUpperCase() ?? null
  if (!currency || !supportedCurrency(currency)) missingEvidence.push('USD currency is required; recovery for other currencies is not yet supported.')
  if (!obligation || !attested(obligation) || !obligation.obligationId?.trim() || !minor(obligation.amountMinor)) missingEvidence.push('An attested invoice or obligation and its amount are required.')
  if (records.length < minimumRecords || payments.length !== records.length || new Set(payments.map(p => p.recordId)).size !== records.length || records.some(r => !payments.some(p => p.recordId === r.id))) missingEvidence.push('Supply payment evidence for every supporting ledger record.')
  // A blank ID is an unanswered question (reported as missing below), not two payments with the same identity.
  const paymentIds = payments.map(p => p.paymentId?.trim().toLowerCase()).filter(Boolean)
  if (new Set(paymentIds).size !== paymentIds.length) contradictoryEvidence.push('Payment identities are not distinct.')
  for (const payment of payments) {
    const record = records.find(r => r.id === payment.recordId)
    if (!attested(payment) || !payment.paymentId?.trim()) missingEvidence.push(`Payment ${payment.recordId}: identity, trace reference, confirmer and time are required.`)
    if (!payment.settled) missingEvidence.push(`Payment ${payment.recordId}: settlement confirmation is required.`)
    if (!minor(payment.amountMinor) || !record || Math.round(record.amountPaid * 100) !== payment.amountMinor) contradictoryEvidence.push(`Payment ${payment.recordId}: amount does not match its ledger record.`)
    if (!payment.currency?.trim()) missingEvidence.push(`Payment ${payment.recordId}: currency is required.`)
    else if (currency && (payment.currency !== currency || (record?.currency && record.currency !== currency))) contradictoryEvidence.push(`Payment ${payment.recordId}: currencies must match.`)
    if (!payment.obligationId?.trim()) missingEvidence.push(`Payment ${payment.recordId}: the bill it paid is required.`)
    else if (obligation?.obligationId?.trim() && payment.obligationId !== obligation.obligationId) contradictoryEvidence.push(`Payment ${payment.recordId}: same obligation must be confirmed.`)
    if (record?.importStatus && ['exact_duplicate','possible_overlap','rejected'].includes(record.importStatus)) missingEvidence.push(`Payment ${payment.recordId}: resolve import identification first.`)
  }
  for (const [key,label] of evidenceChecksFor(finding.type)) if (!evidence?.checks?.[key]?.confirmed || !attested(evidence.checks[key])) missingEvidence.push(label + ': confirmation, search/explanation reference, person and time required.')
  const total = payments.reduce((sum,p) => sum + p.amountMinor,0)
  if (!Number.isSafeInteger(total)) missingEvidence.push('Payment total exceeds supported exact arithmetic.')
  const amount = total - (obligation?.amountMinor ?? 0)
  if (!minor(amount)) missingEvidence.push('The settled payments must exceed the supported obligation by a positive amount.')
  let refundedMinor = 0
  let appliedCreditMinor = 0
  const returnReferences = new Set<string>()
  for (const entry of evidence?.priorReturns ?? []) {
    const ref = entry.reference?.trim().toLowerCase()
    if (!attested(entry) || !minor(entry.amountMinor) || !ref || returnReferences.has(ref) ||
      (entry.method !== 'refund' && (entry.method !== 'credit' || !entry.appliedToBill?.trim()))) {
      missingEvidence.push('Each prior return needs a unique confirmation reference, a positive amount, and the bill where any credit was applied.')
      continue
    }
    returnReferences.add(ref)
    if (entry.method === 'refund') refundedMinor += entry.amountMinor
    else appliedCreditMinor += entry.amountMinor
  }
  if (!Number.isSafeInteger(refundedMinor + appliedCreditMinor) || refundedMinor + appliedCreditMinor > amount && returnReferences.size > 0) {
    contradictoryEvidence.push('Confirmed prior returns exceed the original overpayment.')
  }
  // Counted once: a return the reviewer already listed as a prior return is not taken off again.
  const linkedReturnedMinor = (finding.linkedClaims?.returns ?? []).filter((entry) => !returnReferences.has(entry.reference.trim().toLowerCase())).reduce((sum, entry) => sum + entry.amountMinor, 0)
  const linkedOutstandingMinor = finding.linkedClaims?.outstandingMinor ?? 0
  const netEvidenceMinor = amount - refundedMinor - appliedCreditMinor - linkedReturnedMinor - linkedOutstandingMinor
  if (minor(amount) && linkedReturnedMinor + linkedOutstandingMinor > 0 && netEvidenceMinor <= 0) {
    contradictoryEvidence.push('An earlier case on these payments already covers this amount.')
  }
  const deduplicationGroup = obligation ? `${evidence?.entity?.entityId.trim().toLowerCase() ?? ''}|${evidence?.supplier?.supplierId.trim().toLowerCase() ?? ''}|${currency}|${obligation.obligationId.trim().toLowerCase()}` : finding.deduplicationGroup ?? finding.id
  const baseEligible = missingEvidence.length === 0 && contradictoryEvidence.length === 0
  if (baseEligible) {
    const identities = new Set(payments.map(p => p.paymentId.trim().toLowerCase()))
    const rank = (f: Finding) => `${String(f.evidence?.checks.customerConfirmation?.confirmedAt ?? Number.MAX_SAFE_INTEGER).padStart(16,'0')}|${f.id}`
    for (const other of otherFindings) {
      if (other.id === finding.id || other.classification !== 'recovery_candidate' || !other.evidence || rank(other) >= rank(finding)) continue
      const gate = evaluateEligibility(other,other.evidence,[])
      if (gate.eligible && (gate.deduplicationGroup === deduplicationGroup || other.evidence.payments.some(p => identities.has(p.paymentId.trim().toLowerCase()) || payments.some(own => own.recordId === p.recordId)))) {
        contradictoryEvidence.push(`Economic event already belongs to recovery candidate ${other.id}.`)
      }
    }
  }
  const eligible = baseEligible && contradictoryEvidence.length === 0
  const evidenceState: EvidenceState = eligible ? 'eligible' : finding.suppressionReason ? 'suppressed' : contradictoryEvidence.length ? 'contradicted' : records.length ? 'records_supported' : 'insufficient'
  // The detector can already net imported returns or allocate an invoice-level
  // budget across duplicate groups. Evidence review must not raise that ceiling.
  const flaggedMinor = Math.round(finding.dollarImpact * 100)
  const ledgerAdjustmentMinor = minor(flaggedMinor) ? Math.max(0, netEvidenceMinor - flaggedMinor) : 0
  const amountBreakdown = { overpaymentMinor: amount, refundedMinor, appliedCreditMinor, ledgerAdjustmentMinor, linkedReturnedMinor, linkedOutstandingMinor }
  return { eligible, potentialAmountMinor: eligible ? netEvidenceMinor - ledgerAdjustmentMinor : null, amountBreakdown, currency: currency && supportedCurrency(currency) ? currency : null, evidenceState, missingEvidence, contradictoryEvidence, deduplicationGroup }
}

export function assertRecoveryEligible(finding: ClaimFinding, others: Finding[] = [], requestedAmount?: number) {
  const gate = evaluateEligibility(finding,finding.evidence,others)
  if (!gate.eligible) throw new Error('Complete the evidence review before authorizing recovery or contacting the vendor.')
  if (requestedAmount !== undefined && (!Number.isFinite(requestedAmount) || requestedAmount <= 0 || Math.abs(requestedAmount * 100 - Math.round(requestedAmount * 100)) > 0.000001 || Math.round(requestedAmount * 100) > gate.potentialAmountMinor!)) throw new Error('Requested amount must be within the evidenced potential recovery.')
  return gate
}
