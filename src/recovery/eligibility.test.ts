import { describe, expect, it } from 'vitest'
import type { Finding } from '../types'
import { evaluateEligibility, EVIDENCE_CHECKS, OVERPAYMENT_EVIDENCE_CHECKS, type RecoveryEvidence } from './eligibility'

export function supportedFinding(id = 'a'): Finding {
  return { id, type: 'exact_duplicate', class: 'review', severity: 'high', vendor: 'Acme', dollarImpact: 100, title: 'Repeated payment', explanation: 'Review', relatedRecords: ['r1','r2'].map(id => ({id, importBatchId:'b',vendor:'Acme',invoiceNumber:'i',invoiceDate:null,paymentDate:new Date(),invoiceAmount:100,amountPaid:100,terms:null,bankAccountLast4:null,category:null,rowIndex:1,currency:'USD',company:'Test company'})) }
}
export function completeEvidence(): RecoveryEvidence {
  const stamp = { reference: 'Accounting search 123', confirmedBy:'Customer', confirmedAt:123 }
  return { entity:{...stamp,entityId:'Test company'},supplier:{...stamp,supplierId:'TEST-VENDOR-1'},payments: ['r1','r2'].map((recordId,i) => ({...stamp,recordId,paymentId:`p${i}`,amountMinor:10000,currency:'USD',settled:true,obligationId:'invoice-1'})), obligation:{...stamp,obligationId:'invoice-1',amountMinor:10000,currency:'USD'}, checks:Object.fromEntries(EVIDENCE_CHECKS.map(([key])=>[key,{...stamp,confirmed:true}])), contradictions:[], notes:'' }
}
describe('deterministic recovery eligibility', () => {
 it('keeps CSV-only signals under review', () => expect(evaluateEligibility(supportedFinding()).eligible).toBe(false))
 it('calculates the excess above the supported obligation in minor units', () => expect(evaluateEligibility(supportedFinding(),completeEvidence())).toMatchObject({eligible:true,potentialAmountMinor:10000,currency:'USD'}))
 it('preserves the lower claim ceiling when the ledger already netted a refund', () => {
   const finding = { ...supportedFinding(), dollarImpact: 75 }
   const evidence = completeEvidence()
   expect(evaluateEligibility(finding, evidence)).toMatchObject({ eligible: true, potentialAmountMinor: 7500, amountBreakdown: { ledgerAdjustmentMinor: 2500 } })
   evidence.priorReturns = [{ method: 'refund', amountMinor: 2500, reference: 'Deposit 1', confirmedBy: 'Reviewer', confirmedAt: 123 }]
   expect(evaluateEligibility(finding, evidence)).toMatchObject({ eligible: true, potentialAmountMinor: 7500, amountBreakdown: { ledgerAdjustmentMinor: 0 } })
 })
 it('deducts only referenced refunds and applied credits from the original overpayment', () => {
   const evidence = completeEvidence()
   const stamp = { confirmedBy: 'Reviewer', confirmedAt: 123 }
   evidence.priorReturns = [
     { ...stamp, method: 'refund', amountMinor: 1000, reference: 'BANK-1' },
     { ...stamp, method: 'credit', amountMinor: 500, reference: 'CM-1', appliedToBill: 'BILL-2' },
   ]
   expect(evaluateEligibility(supportedFinding(), evidence)).toMatchObject({ eligible: true, potentialAmountMinor: 8500, amountBreakdown: { overpaymentMinor: 10000, refundedMinor: 1000, appliedCreditMinor: 500 } })
   delete evidence.priorReturns[1].appliedToBill
   expect(evaluateEligibility(supportedFinding(), evidence)).toMatchObject({ eligible: false, potentialAmountMinor: null })
 })
 for (const [key] of EVIDENCE_CHECKS) it(`requires recorded ${key}`,()=>{const e=completeEvidence(); delete e.checks[key]; expect(evaluateEligibility(supportedFinding(),e).eligible).toBe(false)})
 it('rejects mismatched currency, unsettled payment, and duplicate payment identity',()=>{for(const patch of [{currency:'EUR'},{settled:false},{paymentId:'p0'}]) {const e=completeEvidence();Object.assign(e.payments[1],patch);expect(evaluateEligibility(supportedFinding(),e).eligible).toBe(false)}})
 it('requires reference, actor and time on every fact',()=>{const e=completeEvidence();e.payments[0].confirmedBy='';expect(evaluateEligibility(supportedFinding(),e).eligible).toBe(false)})
 it('does not establish an amount without an identified entity and stable supplier',()=>{const e=completeEvidence();delete e.entity;delete e.supplier;expect(evaluateEligibility(supportedFinding(),e)).toMatchObject({eligible:false,potentialAmountMinor:null});expect(evaluateEligibility(supportedFinding(),e).missingEvidence).toEqual(expect.arrayContaining([expect.stringMatching(/company/i),expect.stringMatching(/supplier ID/i)]))})
 it('rejects conflicting companies and source supplier IDs',()=>{const f=supportedFinding();f.relatedRecords[1].company='Other company';expect(evaluateEligibility(f,completeEvidence()).eligible).toBe(false);f.relatedRecords[1].company='Test company';f.relatedRecords[0].quickbooks={vendorId:'a'} as typeof f.relatedRecords[0]['quickbooks'];f.relatedRecords[1].quickbooks={vendorId:'b'} as typeof f.relatedRecords[1]['quickbooks'];expect(evaluateEligibility(f,completeEvidence()).eligible).toBe(false)})
 it('matches an attested supplier ID to a stable CSV supplier ID',()=>{const f=supportedFinding();f.relatedRecords.forEach((record)=>{record.stableSupplierId='CSV-42'});const e=completeEvidence();expect(evaluateEligibility(f,e).eligible).toBe(false);e.supplier!.supplierId='CSV-42';expect(evaluateEligibility(f,e).eligible).toBe(true)})
 it('suppresses contradictory evidence',()=>{const e=completeEvidence();e.contradictions=['Refund found'];expect(evaluateEligibility(supportedFinding(),e)).toMatchObject({eligible:false,evidenceState:'contradicted',potentialAmountMinor:null})})
 it('counts overlapping candidates only once deterministically',()=>{const a={...supportedFinding('a'),evidence:completeEvidence(),classification:'recovery_candidate' as const};const b={...supportedFinding('b'),evidence:completeEvidence(),classification:'recovery_candidate' as const};expect(evaluateEligibility(a,a.evidence,[a,b]).eligible).toBe(true);expect(evaluateEligibility(b,b.evidence,[a,b]).eligible).toBe(false)})
 it('never promotes security or savings checks',()=>{expect(evaluateEligibility({...supportedFinding(),type:'bank_account_change'},completeEvidence()).eligible).toBe(false)})
})

/** One $1,500 payment against a $1,200 bill: the detector's overpayment shape. */
export function overpaymentFinding(dollarImpact = 300): Finding {
  return { id: 'overpayment-r1', type: 'overpayment', class: 'recoverable', severity: 'high', vendor: 'Acme', dollarImpact, title: 'Overpayment on invoice i', explanation: 'Review', relatedRecords: [{ id: 'r1', importBatchId: 'b', vendor: 'Acme', invoiceNumber: 'i', invoiceDate: null, paymentDate: new Date(), invoiceAmount: 1200, amountPaid: 1500, terms: null, bankAccountLast4: null, category: null, rowIndex: 1, currency: 'USD', company: 'Test company' }] }
}
export function overpaymentEvidence(): RecoveryEvidence {
  const stamp = { reference: 'Bill INV-1 and bank statement', confirmedBy: 'Customer', confirmedAt: 123 }
  return { entity: { ...stamp, entityId: 'Test company' }, supplier: { ...stamp, supplierId: 'TEST-VENDOR-1' }, payments: [{ ...stamp, recordId: 'r1', paymentId: 'p1', amountMinor: 150000, currency: 'USD', settled: true, obligationId: 'invoice-1' }], obligation: { ...stamp, obligationId: 'invoice-1', amountMinor: 120000, currency: 'USD' }, checks: Object.fromEntries(OVERPAYMENT_EVIDENCE_CHECKS.map(([key]) => [key, { ...stamp, confirmed: true }])), contradictions: [], notes: '' }
}
describe('overpayment recovery eligibility', () => {
  it('keeps a CSV-only overpayment under review', () => expect(evaluateEligibility(overpaymentFinding()).eligible).toBe(false))
  it('supports the amount paid above the bill, from a single payment', () => expect(evaluateEligibility(overpaymentFinding(), overpaymentEvidence())).toMatchObject({ eligible: true, potentialAmountMinor: 30000, amountBreakdown: { overpaymentMinor: 30000 } }))
  it('does not ask the duplicate-only questions', () => {
    const missing = evaluateEligibility(overpaymentFinding(), { ...overpaymentEvidence(), checks: {} }).missingEvidence.join('\n')
    for (const [, label] of OVERPAYMENT_EVIDENCE_CHECKS) expect(missing).toContain(label)
    for (const label of ['Duplicate import ruled out', 'Not installments', 'Not separate recurring']) expect(missing).not.toContain(label)
  })
  for (const [key] of OVERPAYMENT_EVIDENCE_CHECKS) it(`requires recorded ${key}`, () => { const e = overpaymentEvidence(); delete e.checks[key]; expect(evaluateEligibility(overpaymentFinding(), e).eligible).toBe(false) })
  it('never raises the claim above what the detector flagged', () => expect(evaluateEligibility(overpaymentFinding(200), overpaymentEvidence())).toMatchObject({ eligible: true, potentialAmountMinor: 20000 }))
  it('shrinks the claim when the bill itself says more than the ledger', () => {
    const e = overpaymentEvidence(); e.obligation.amountMinor = 140000
    expect(evaluateEligibility(overpaymentFinding(), e)).toMatchObject({ eligible: true, potentialAmountMinor: 10000 })
  })
  it('rejects a bill that was not exceeded', () => {
    const e = overpaymentEvidence(); e.obligation.amountMinor = 150000
    expect(evaluateEligibility(overpaymentFinding(), e)).toMatchObject({ eligible: false, potentialAmountMinor: null })
  })
  it('takes off refunds and credits already received', () => {
    const e = overpaymentEvidence(); e.priorReturns = [{ method: 'refund', amountMinor: 5000, reference: 'BANK-9', confirmedBy: 'Reviewer', confirmedAt: 123 }]
    expect(evaluateEligibility(overpaymentFinding(), e)).toMatchObject({ eligible: true, potentialAmountMinor: 25000 })
  })
  it('counts one payment once when a duplicate case already claims it', () => {
    const dup = { ...supportedFinding('dup'), evidence: completeEvidence(), classification: 'recovery_candidate' as const }
    dup.evidence.payments[0].recordId = 'r1'; dup.relatedRecords[0].id = 'r1'; dup.evidence.checks.customerConfirmation!.confirmedAt = 1
    const over = { ...overpaymentFinding(), evidence: overpaymentEvidence(), classification: 'recovery_candidate' as const }
    expect(evaluateEligibility(over, over.evidence, [dup, over]).contradictoryEvidence.join(' ')).toContain('already belongs to recovery candidate dup')
  })
  it('still gives savings and security findings no recovery gate', () => {
    for (const type of ['unclaimed_discount', 'bank_account_change', 'amount_outlier'] as const) expect(evaluateEligibility({ ...overpaymentFinding(), type }, overpaymentEvidence()).eligible).toBe(false)
  })
})
