import { describe, expect, it } from 'vitest'
import { parseCsv } from '@/lib/csv'
import { mergeImport, recordEvidence, setCaseState } from '@/ledger/store'
import { confirmCase, markExpected } from '@/ledger/caseState'
import { attestDuplicate } from '@/recovery/testEvidence'
import { recoveryFlow } from './RecoveryFlow'

const HEADER = 'vendor,invoice_number,invoice_date,payment_date,invoice_amount,amount_paid,terms,bank_account_last4,currency'
const pair = (vendor: string, amount: number) => [`${vendor},${vendor}-100,2025-01-01,2025-01-10,${amount},${amount},,1111,USD`, `${vendor},${vendor}-100,2025-01-01,2025-01-20,${amount},${amount},,1111,USD`]

describe('recoveryFlow', () => {
  it('puts unconfirmed duplicates in To decide, confirmed ones in Prepared, and leaves dismissed ones out', () => {
    let env = mergeImport(null, { sourceLabel: 'l.csv', mode: 'upload', parsed: parseCsv([HEADER, ...pair('Open', 1000), ...pair('Ready', 400), ...pair('Gone', 300)].join('\n')) })
    const dup = (vendor: string) => env.result.findings.find((f) => f.vendor === vendor && f.type === 'exact_duplicate')!
    for (const vendor of ['Open', 'Ready', 'Gone']) env = recordEvidence(env, dup(vendor).id, attestDuplicate(dup(vendor)).evidence!)
    const before = recoveryFlow(env)
    env = setCaseState(env, dup('Ready').id, confirmCase(null))
    env = setCaseState(env, dup('Gone').id, markExpected('Two orders', 'intentional'))
    const [decide, prepared, withVendor, back] = recoveryFlow(env)
    expect(before[0].count).toBe(3)
    expect(decide).toMatchObject({ key: 'decide', count: 1, amount: dup('Open').dollarImpact })
    expect(prepared).toMatchObject({ key: 'confirmed', count: 1 })
    expect(prepared.amount).toBeGreaterThan(0)
    expect([withVendor.count, back.count, withVendor.amount, back.amount]).toEqual([0, 0, 0, 0])
  })
})
