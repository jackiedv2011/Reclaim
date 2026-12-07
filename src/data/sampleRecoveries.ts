// The default sample's recoveries already under way (sample data, simulated end to end), so a first look at
// Recoveries, Messages, Calendar and Insights has something real to show: a case returned in full, one the vendor
// agreed to with the refund still to record, one waiting on the vendor, one partly returned, one the vendor
// disputed and that closed with nothing back, and one confirmed finding still waiting on its evidence.
//
// Every case is built through the same model functions a person's clicks go through (evidence gate, approval,
// request, vendor replies, returns), so it obeys every rule a real case does. Every send is marked simulated, and
// nothing here reaches a vendor. Only findings from the six vendors in sample-ledger-extra.csv are touched: the
// canonical sample's 16 findings all stay in review for a visitor to work through.
import { getCaseState, recordEvidence, setCaseState, type LedgerEnvironment } from '@/ledger/store'
import { applyDecision, updateRecoveryPackage, withHistory, type CaseState, type VendorUpdate } from '@/ledger/caseState'
import { evaluateEligibility, evidenceChecksFor, hasRecoveryGate, type RecoveryEvidence } from '@/recovery/eligibility'
import { approveRecovery, closeWithoutRecovery, recordVendorUpdate, startRecoveryRequest, verifyRecovery } from '@/recovery/model'
import type { Finding } from '@/types'

const DAY = 864e5
export const SAMPLE_COMPANY = 'Sample Café'
export const SAMPLE_REVIEWER = 'Sample reviewer'

const slug = (name: string) => name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

/** The sample's made-up billing address for a vendor. */
export const sampleContactOf = (vendor: string) => `billing@${slug(vendor)}.example`

/**
 * A fictional evidence packet for a duplicate or overpayment in the sample ledger, filled from the finding's own
 * rows. Unstamped (no confirmer, no time) unless `stamp` is given: the case page fills its form with it and the
 * person saves it, so the evidence gate still runs exactly as it does for real records.
 */
export function sampleEvidenceFor(finding: Finding, stamp: { confirmedBy: string; confirmedAt: number } = { confirmedBy: '', confirmedAt: 0 }): RecoveryEvidence | undefined {
  if (!hasRecoveryGate(finding.type)) return undefined
  const records = finding.relatedRecords
  const first = records[0]
  if (!first || records.some((r) => (r.currency ?? 'USD').toUpperCase() !== 'USD')) return undefined
  const invoice = first.invoiceNumber?.trim() || `SAMPLE-${finding.id.slice(0, 6)}`
  const billMinor = Math.round((finding.type === 'overpayment' ? first.invoiceAmount ?? first.amountPaid : first.amountPaid) * 100)
  const supplierId = `SAMPLE-${slug(finding.vendor).toUpperCase().slice(0, 18)}`
  return {
    entity: { ...stamp, entityId: SAMPLE_COMPANY, reference: 'Sample company profile' },
    supplier: {
      ...stamp, supplierId, reference: `Sample supplier record ${supplierId}`,
      contact: { email: sampleContactOf(finding.vendor), source: 'supplier_record', reference: `Sample supplier record ${supplierId}` },
    },
    obligation: { ...stamp, obligationId: invoice, reference: `Sample bill ${invoice}`, amountMinor: billMinor, currency: 'USD' },
    payments: records.map((record, index) => ({
      ...stamp, recordId: record.id, paymentId: `SAMPLE-PAY-${slug(record.invoiceNumber ?? invoice).toUpperCase()}-${index + 1}`,
      reference: `Sample bank statement, ${record.paymentDate instanceof Date ? record.paymentDate.toISOString().slice(0, 10) : String(record.paymentDate).slice(0, 10)}`,
      amountMinor: Math.round(record.amountPaid * 100), currency: 'USD', settled: true, obligationId: invoice,
    })),
    priorReturns: [],
    checks: Object.fromEntries(evidenceChecksFor(finding.type).map(([key]) => [key, { ...stamp, reference: `Sample bill, bank statement and vendor statement for ${invoice}`, confirmed: true }])),
    contradictions: [],
    notes: 'Fictional sample evidence. Not real records.',
  }
}

type Step = (state: CaseState) => CaseState
interface Script {
  /** Which sample finding: its check and vendor. */
  type: Finding['type']
  vendor: string
  /** Days before now that the finding was confirmed. */
  confirmedDaysAgo: number
  /** Leave the evidence unsaved: the finding is confirmed and waits on it. */
  noEvidence?: boolean
  /** The request: sent this many days ago (approved the same morning). */
  sentDaysAgo?: number
  steps?: (ctx: { amount: number; ago: (days: number) => number; invoice: string }) => Array<[number, Step]>
}

const reply = (status: VendorUpdate['status'], note: string, extra: Partial<VendorUpdate> = {}) => (at: number): Step => (s) => recordVendorUpdate(s, { at, status, note, ...extra }, at)

/** The cases, oldest first. Notes read as the vendor's emails (or ours) because they are what Messages shows. */
const SCRIPTS: Script[] = [
  {
    // Returned in full: the whole loop, from request to refund.
    type: 'exact_duplicate', vendor: 'Northgate Freight Lines', confirmedDaysAgo: 44, sentDaysAgo: 41,
    steps: ({ amount, ago, invoice }) => [
      [ago(39), reply('acknowledged', `Thanks for flagging this. Our AR team is pulling the remittance history for ${invoice} and will come back to you this week.`)(ago(39))],
      [ago(35), reply('needs_documents', 'We only show one payment posted against this invoice. Could you send the bank confirmation for the second payment?')(ago(35))],
      [ago(33), reply('followed_up', 'Sent both bank confirmations and the remittance advice for the second payment, as they asked.')(ago(33))],
      [ago(27), reply('accepted', `Found it: the second payment was posted to the wrong account. We'll refund ${money(amount)} by ACH.`, { method: 'refund' })(ago(27))],
      [ago(19), (s) => verifyRecovery(s, { amount, method: 'refund', source: 'bank', reference: 'SAMPLE-ACH-55102', settledAt: ago(19) }, ago(19))],
    ],
  },
  {
    // Disputed and closed with nothing back: what went wrong.
    type: 'overpayment', vendor: 'Northgate Freight Lines', confirmedDaysAgo: 40, sentDaysAgo: 37,
    steps: ({ ago, invoice }) => [
      [ago(34), reply('disputed', `The extra on ${invoice} was a fuel surcharge added after the bill went out. We consider it paid as billed.`)(ago(34))],
      [ago(30), reply('followed_up', 'Asked for the surcharge notice and pointed out it was never on the bill we approved.')(ago(30))],
      [ago(22), reply('disputed', 'Attached is the surcharge schedule from your freight agreement. We won’t be issuing a refund.')(ago(22))],
      [ago(16), (s) => closeWithoutRecovery(s, 'The freight agreement allows the surcharge. Asked AP to check surcharges against the contract before paying.', ago(16))],
    ],
  },
  {
    // Partly returned: a credit on the next bill covers some of it, the rest is still open.
    type: 'overpayment', vendor: 'Redwood Facilities Group', confirmedDaysAgo: 33, sentDaysAgo: 30,
    steps: ({ amount, ago, invoice }) => [
      [ago(28), reply('acknowledged', `Received. Checking ${invoice} against the lease schedule now.`)(ago(28))],
      [ago(21), reply('partial_acceptance', `We agree the April rent was overpaid. ${money(Math.round(amount * 60) / 100)} goes back now; the rest offsets a maintenance charge we're confirming.`, { amount: Math.round(amount * 60) / 100, method: 'refund' })(ago(21))],
      [ago(14), (s) => verifyRecovery(s, { amount: Math.round(amount * 60) / 100, method: 'refund', source: 'bank', reference: 'SAMPLE-ACH-61877', settledAt: ago(14) }, ago(14))],
      [ago(9), reply('followed_up', 'Asked for the maintenance invoice behind the remaining balance.')(ago(9))],
    ],
  },
  {
    // The vendor agreed and the refund is on its way: record it to close the case.
    type: 'exact_duplicate', vendor: 'Copperline Plumbing & Mechanical', confirmedDaysAgo: 24, sentDaysAgo: 22,
    steps: ({ amount, ago, invoice }) => [
      [ago(20), reply('acknowledged', `Got your note about ${invoice}. Our bookkeeper is out until Monday; we'll confirm then.`)(ago(20))],
      [ago(13), reply('followed_up', 'Followed up: asked whether they had found the second payment.')(ago(13))],
      [ago(10), reply('needs_documents', 'Can you send the check images for both payments?')(ago(10))],
      [ago(8), reply('followed_up', 'Sent both check images and the bill.')(ago(8))],
      [ago(4), reply('accepted', `Confirmed, you paid ${invoice} twice. A refund of ${money(amount)} is going out by ACH this week.`, { method: 'refund', expectedAt: ago(-3) })(ago(4))],
    ],
  },
  {
    // Waiting on the vendor, with the next follow-up coming up.
    type: 'exact_duplicate', vendor: 'Lakeview Print & Signage', confirmedDaysAgo: 15, sentDaysAgo: 13,
    steps: ({ ago, invoice }) => [
      [ago(11), reply('acknowledged', `Thanks, we'll look into ${invoice} and reply once billing has checked it.`)(ago(11))],
      [ago(4), reply('followed_up', 'Followed up: no answer from billing yet, resent the payment dates.')(ago(4))],
    ],
  },
  // Confirmed and waiting on its evidence before it can become a recovery.
  { type: 'near_duplicate', vendor: 'Summit Waste Services', confirmedDaysAgo: 2, noEvidence: true },
]

/** Runs one change through the case history, dated `at` rather than now. */
function step(state: CaseState, next: CaseState, at: number, internal: boolean): CaseState {
  const merged = withHistory(state, next, SAMPLE_REVIEWER, internal)
  const before = state.history?.length ?? 0
  return { ...merged, history: (merged.history ?? []).map((event, index) => (index >= before ? { ...event, at } : event)) }
}

/**
 * The default sample with its scripted recoveries applied. Any case whose finding isn't in the ledger, or that a rule
 * refuses, is skipped and the rest still apply: the sample opens either way.
 */
export function seedSampleRecoveries(env: LedgerEnvironment, now = Date.now()): LedgerEnvironment {
  let next = env
  const ago = (days: number) => now - days * DAY
  for (const script of SCRIPTS) {
    const finding = next.result.findings.find((f) => f.type === script.type && f.vendor === script.vendor)
    if (!finding) continue
    try {
      let working = next
      const internal = finding.class !== 'recoverable'
      let state = getCaseState(working, finding.id)
      state = step(state, applyDecision(state, { decision: 'confirmed', reason: 'Checked against the bill and the bank statement.' }, ago(script.confirmedDaysAgo)), ago(script.confirmedDaysAgo), internal)
      working = setCaseState(working, finding.id, state)
      if (script.noEvidence || script.sentDaysAgo === undefined) {
        next = working
        continue
      }
      const evidence = sampleEvidenceFor(finding, { confirmedBy: SAMPLE_REVIEWER, confirmedAt: ago(script.confirmedDaysAgo) })
      if (!evidence) continue
      working = recordEvidence(working, finding.id, evidence)
      const gated = working.result.findings.find((f) => f.id === finding.id)!
      const gate = evaluateEligibility(gated, gated.evidence, working.result.findings)
      if (!gate.eligible || gate.potentialAmountMinor == null) continue
      const amount = gate.potentialAmountMinor / 100
      const invoice = evidence.obligation.obligationId
      const sent = ago(script.sentDaysAgo)
      state = getCaseState(working, finding.id)
      const subject = `Duplicate payment on invoice ${invoice}`.replace('Duplicate payment', gated.type === 'overpayment' ? 'Overpayment' : 'Duplicate payment')
      const body = [
        `Hello ${finding.vendor} billing team,`,
        gated.type === 'overpayment'
          ? `Our records show we paid more than the billed amount on invoice ${invoice}. The difference is ${money(amount)}.`
          : `Our records show invoice ${invoice} was paid twice. We'd like the second payment of ${money(amount)} returned.`,
        'The payment details and our bank references are attached. Could you confirm and let us know how you will return it?',
        `Thank you,\n${SAMPLE_COMPANY} accounts payable`,
      ].join('\n\n')
      const packaged = updateRecoveryPackage(state, { subject, body, recipientEmail: sampleContactOf(finding.vendor), requestedResolution: 'refund', requestedAmount: amount, evidenceAttachment: 'payment-evidence.txt' })
      state = step(state, approveRecovery(packaged, { at: sent - 3_600_000, knownBeforeReclaim: false }), sent - 3_600_000, false)
      state = step(state, { ...startRecoveryRequest(state, amount, sent, amount), recoverySimulated: true }, sent, false)
      for (const [at, change] of script.steps?.({ amount, ago, invoice }) ?? []) state = step(state, change(state), at, false)
      next = setCaseState(working, finding.id, state)
    } catch {
      // A rule refused this script (the sample changed): leave this finding in review.
    }
  }
  return next
}
