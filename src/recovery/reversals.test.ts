import { describe, expect, it } from 'vitest'
import { confirmCase, withHistory, type CaseState } from '@/ledger/caseState'
import { approveRecovery, reconcileRecovery, reverseSettlement, startRecoveryRequest, verifyRecovery, type ReversalInput, type SettlementInput } from './model'
import { activeReturned, settlementKey, validSettlements, verifiedReturned } from './financials'
import { recoveryLedger } from './ledger'
import { validSettlements as billedSettlements } from '../../server/billing.ts'

const DAY = 86_400_000
const t0 = Date.UTC(2026, 8, 21, 12)
const requested = (amount = 1000) => startRecoveryRequest(approveRecovery(confirmCase(null), { at: t0, knownBeforeReclaim: false }), amount, t0)
const proof = (amount: number, reference: string, extra: Partial<SettlementInput> = {}): SettlementInput => ({ amount, method: 'refund', source: 'bank', reference, settledAt: t0 + DAY, ...extra })
const record = (state: CaseState, input: SettlementInput) => withHistory(state, verifyRecovery(state, input, t0 + 10 * DAY), 'Ana')
const bounce = (state: CaseState, entry: SettlementInput, extra: Partial<ReversalInput> = {}) =>
  withHistory(state, reverseSettlement(state, { key: settlementKey(entry), reason: 'bounced', at: t0 + 5 * DAY, reference: 'Returned item RI-2291', note: 'Insufficient funds', ...extra }, t0 + 6 * DAY), 'Ben')

describe('a return that bounced or was reversed', () => {
  it('reopens a request closed as paid, keeps the return as history, and stops counting it', () => {
    const refund = proof(1000, 'CHK-4471')
    const paid = record(requested(), refund)
    expect(paid.recoveryStage).toBe('recovered')
    const reconciled = withHistory(paid, reconcileRecovery(paid, { note: 'Deposit matched in QuickBooks', rootCause: '', at: t0 + 3 * DAY }), 'Ana')
    expect(reconciled.reconciledAt).toBeTruthy()

    const undone = bounce(reconciled, refund)
    expect(undone).toMatchObject({ recoveryStage: 'requested', recoveredAmount: null, recoveryResolvedAt: null, reconciledAt: null, nextFollowUpAt: t0 + 6 * DAY })
    expect(undone.reconciliationNote).toBe('Deposit matched in QuickBooks')
    expect(undone.recoverySettlements).toHaveLength(1)
    expect(undone.recoverySettlements![0].reversal).toMatchObject({ reason: 'bounced', reference: 'Returned item RI-2291', note: 'Insufficient funds', at: t0 + 5 * DAY })
    expect(verifiedReturned(undone)).toBe(0)
    expect(activeReturned(undone)).toBe(0)
    expect(validSettlements(undone)).toEqual([])
    expect(undone.history!.at(-1)).toMatchObject({ action: 'recovery:settlement_reversed', summary: 'The refund bounced', amount: -1000, method: 'refund', actor: 'Ben', at: t0 + 5 * DAY })
    expect(undone.history!.at(-1)!.note).toContain('CHK-4471 reversed')
  })

  it('leaves the other returns counted when one of several is reversed', () => {
    const first = proof(600, 'ACH-1')
    const second = proof(400, 'ACH-2', { settledAt: t0 + 2 * DAY })
    const paid = record(record(requested(), first), second)
    const undone = bounce(paid, second, { reason: 'recalled' })
    expect(undone).toMatchObject({ recoveryStage: 'requested', recoveredAmount: 600, recoveredVia: 'refund' })
    expect(activeReturned(undone)).toBe(600)
    const replacement = record(undone, proof(400, 'ACH-3', { settledAt: t0 + 6 * DAY }))
    expect(replacement).toMatchObject({ recoveryStage: 'recovered', recoveredAmount: 1000 })
  })

  it('makes a follow-up due when the request is still open', () => {
    const part = proof(300, 'ACH-1')
    const open = record(requested(), part)
    const undone = bounce(open, part)
    expect(undone).toMatchObject({ recoveryStage: 'requested', recoveredAmount: null, nextFollowUpAt: t0 + 6 * DAY })
  })

  it('only lets a cash refund bounce, and is told apart from a credit taken back', () => {
    const credit = proof(1000, 'CM-88', { method: 'credit', appliedToBill: 'INV-0460' })
    const paid = record(requested(), credit)
    expect(() => reverseSettlement(paid, { key: settlementKey(credit), reason: 'bounced', at: t0 + 5 * DAY, reference: 'Statement' }, t0 + 6 * DAY)).toThrow(/Only a cash refund/)
    const undone = bounce(paid, credit, { reason: 'credit_reversed', reference: 'Vendor statement Apr 30' })
    expect(undone.history!.at(-1)!.summary).toBe('The vendor reversed the credit')
  })

  it('refuses a reversal before the money arrived, in the future, without a reference, or twice', () => {
    const refund = proof(1000, 'CHK-1')
    const paid = record(requested(), refund)
    const input = { key: settlementKey(refund), reason: 'bounced' as const, reference: 'RI-1' }
    expect(() => reverseSettlement(paid, { ...input, at: t0 - 2 * DAY }, t0 + 6 * DAY)).toThrow(/before it arrived/)
    expect(() => reverseSettlement(paid, { ...input, at: t0 + 9 * DAY }, t0 + 6 * DAY)).toThrow(/future/)
    expect(() => reverseSettlement(paid, { ...input, reference: '  ', at: t0 + 5 * DAY }, t0 + 6 * DAY)).toThrow(/where the reversal shows/)
    const undone = bounce(paid, refund)
    expect(() => reverseSettlement(undone, { ...input, at: t0 + 5 * DAY }, t0 + 6 * DAY)).toThrow(/already marked reversed/)
  })

  it('can’t be corrected afterwards, and its reference can come in again only told apart', () => {
    const refund = proof(1000, 'CHK-1')
    const undone = bounce(record(requested(), refund), refund)
    expect(() => verifyRecovery(undone, { ...refund, replaces: settlementKey(refund) }, t0 + 10 * DAY)).toThrow(/can’t be corrected/)
    expect(() => verifyRecovery(undone, proof(1000, 'CHK-1', { settledAt: t0 + 6 * DAY }), t0 + 10 * DAY)).toThrow(/redeposit/)
    expect(record(undone, proof(1000, 'CHK-1-redeposit', { settledAt: t0 + 6 * DAY }))).toMatchObject({ recoveryStage: 'recovered', recoveredAmount: 1000 })
  })

  it('shows as money going back out in the case ledger', () => {
    const refund = proof(1000, 'CHK-1')
    const undone = bounce(record(requested(), refund), refund)
    const kinds = recoveryLedger(undone).map((row) => [row.kind, row.amount])
    expect(kinds).toEqual(expect.arrayContaining([['returned', 1000], ['reversed', -1000]]))
  })

  it('is never billed: the server’s copy of the rule agrees', () => {
    const refund = proof(1000, 'CHK-1')
    const undone = bounce(record(requested(), refund), refund)
    expect(billedSettlements(undone as never)).toEqual([])
    expect(billedSettlements(record(requested(), refund) as never)).toHaveLength(1)
  })
})
