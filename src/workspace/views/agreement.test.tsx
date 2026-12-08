/**
 * One ledger holding a case in every state, and the same quantity read off the
 * ladder and off the CSV export. If the two ever mean different money by the
 * same words, this fails.
 */
import { describe, expect, it } from 'vitest'
import { parseCsv } from '@/lib/csv'
import { mergeImport, recordEvidence, setCaseState, type LedgerEnvironment } from '@/ledger/store'
import { confirmCase, markExpected, markNeedsInfo, type CaseState } from '@/ledger/caseState'
import { approveRecovery, closeWithoutRecovery, fileInternalReview, reconcileRecovery, startRecoveryRequest, verifyRecovery } from '@/recovery/model'
import { attestDuplicate } from '@/recovery/testEvidence'
import type { Finding } from '@/types'
import { findingsExportRows } from '../findingsExport'
import { ladder, opportunities } from '../selectors'

const HEADER = 'vendor,invoice_number,invoice_date,payment_date,invoice_amount,amount_paid,terms,bank_account_last4,currency'
const pair = (vendor: string, amount: number) => [`${vendor},${vendor}-100,2025-01-01,2025-01-10,${amount},${amount},,1111,USD`, `${vendor},${vendor}-100,2025-01-01,2025-01-20,${amount},${amount},,1111,USD`]
const load = (env: LedgerEnvironment | null, name: string, rows: string[]) => mergeImport(env, { sourceLabel: name, mode: 'upload', parsed: parseCsv([HEADER, ...rows].join('\n')) })

const approved = (amount: number): CaseState => ({ ...approveRecovery(confirmCase(null), { at: 100, knownBeforeReclaim: false }), requestedAmount: amount })
const requested = (amount: number) => startRecoveryRequest(approved(amount), amount, 200)
const paid = (state: CaseState, amount: number, reference: string) => verifyRecovery(state, { amount, method: 'refund', source: 'bank', reference, settledAt: 300 })

function everyState(): LedgerEnvironment {
  let env = load(null, 'ledger.csv', [
    ...pair('Undecided', 1000), ...pair('Prepared', 900), ...pair('Approved', 800), ...pair('Sent', 700), ...pair('Reconciled', 600),
    ...pair('AskedLess', 500), ...pair('Closed', 400), ...pair('Dismissed', 300), ...pair('NeedsInfo', 200), ...pair('Replaced', 150),
    // Signals that are never a vendor claim.
    'Similar,S-100,2025-01-01,2025-01-10,90,90,,1111,USD', 'Similar,S-207,2025-01-05,2025-01-20,90,90,,1111,USD',
    'Over,O-100,2025-01-01,2025-01-15,900,980,,1111,USD',
    'Filed,F-100,2025-01-01,2025-01-15,900,970,,1111,USD',
    'Bank,B-100,2025-01-01,2025-01-10,60,60,,2222,USD', 'Bank,B-101,2025-02-01,2025-02-10,61,61,,3333,USD',
    'Discount,D-100,2025-03-01,2025-03-25,1000,1000,2/10 net 30,1111,USD',
    'Euro,E-100,2025-01-01,2025-01-15,900,1200,,1111,EUR',
  ])
  const duplicate = (vendor: string, rows = 2) => env.result.findings.find((f) => f.vendor === vendor && f.type === 'exact_duplicate' && f.relatedRecords.length === rows)!
  const attest = (f: Finding) => { env = recordEvidence(env, f.id, attestDuplicate(f).evidence!) }
  const set = (f: Finding, state: CaseState) => { env = setCaseState(env, f.id, state) }
  const byType = (vendor: string, type: Finding['type']) => env.result.findings.find((f) => f.vendor === vendor && f.type === type)!

  for (const vendor of ['Undecided', 'Prepared', 'Approved', 'Sent', 'Reconciled', 'AskedLess', 'Closed', 'Dismissed', 'NeedsInfo', 'Replaced']) attest(duplicate(vendor))
  set(duplicate('Prepared'), confirmCase(null))
  set(duplicate('Approved'), approved(750))
  set(duplicate('Sent'), paid(requested(700), 250, 'ACH-1'))
  set(duplicate('Reconciled'), reconcileRecovery(paid(requested(600), 600, 'ACH-2'), { note: 'JE-1', rootCause: 'Payment retry' }))
  set(duplicate('AskedLess'), paid(requested(200), 200, 'ACH-3'))
  set(duplicate('Closed'), closeWithoutRecovery(requested(400), 'Vendor refused', 400))
  set(duplicate('Dismissed'), markExpected('Two orders', 'intentional'))
  set(duplicate('NeedsInfo'), markNeedsInfo('Which PO?'))
  set(duplicate('Replaced'), requested(150))
  set(byType('Filed', 'overpayment'), fileInternalReview(confirmCase(null), { subject: 'Check', body: 'Note' }, 100))
  // A third payment replaces a finding whose request is still open.
  env = load(env, 'more.csv', ['Replaced,Replaced-100,2025-01-01,2025-02-01,150,150,,1111,USD'])
  attest(duplicate('Replaced', 3))
  return env
}

const sum = (values: number[]) => Math.round(values.reduce((a, b) => a + b, 0) * 100) / 100

describe('the same quantity on the ladder and in the export', () => {
  const env = everyState()
  const l = ladder(env)
  const [header, ...rows] = findingsExportRows(opportunities(env), env.result.findings)
  const exported = (column: string, currency = 'USD') => sum(rows.filter((r) => r[header.indexOf('Currency')] === currency).map((r) => Number(r[header.indexOf(column)]) || 0))

  it('holds a case in every state', () => {
    // Undecided 1000, Prepared 900, Approved 800 (of which 750 approved), Sent 700-250, AskedLess 500-200, NeedsInfo 200, Replaced 300-150.
    expect(l.potential).toBe(1000 + 900 + 800 + 450 + 300 + 200 + 150)
    expect(l.inRecovery).toBe(750 + 450 + 150)
    expect(l.recovered).toBe(250 + 600 + 200)
    expect(l).toMatchObject({ requestsSent: 2, requestsApproved: 1, flaggedByCurrency: { USD: 90 + 80, EUR: 300 }, atRisk: 61 })
  })

  it('potential recovery', () => expect(exported('Potential recovery')).toBe(l.potential))

  it('flagged for review', () => {
    expect(exported('Flagged for review')).toBe(l.flagged)
    expect(exported('Flagged for review', 'EUR')).toBe(300)
  })

  it('approved and sent requests', () => expect(exported('Approved outstanding')).toBe(l.inRecovery))

  it('money back', () => expect(exported('Returned')).toBe(l.recovered))

  it('payments to verify', () => expect(exported('Payments to verify')).toBe(l.atRisk))

  it('never puts one currency’s sign on another', () => {
    expect(rows.find((r) => r[0] === 'Euro')![header.indexOf('Currency')]).toBe('EUR')
  })
})
