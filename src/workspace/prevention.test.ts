import { describe, expect, it } from 'vitest'
import { parseCsv } from '@/lib/csv'
import { mergeImport, setCaseState, type LedgerEnvironment } from '@/ledger/store'
import { confirmCase, markExpected } from '@/ledger/caseState'
import { uploadPatterns } from '@/workspace/prevention'

const HEADER = 'vendor,invoice_number,invoice_date,payment_date,invoice_amount,amount_paid,terms,bank_account_last4'
const add = (env: LedgerEnvironment | null, label: string, rows: string[]) =>
  mergeImport(env, { sourceLabel: label, mode: 'upload', parsed: parseCsv([HEADER, ...rows].join('\n')) })

const MARCH = [
  'Sierra Coffee,SC-101,2026-03-01,2026-03-10,1200,1200,,1111',
  'Sierra Coffee,SC-101,2026-03-01,2026-03-12,1200,1200,,1111',
  'Northside Paper,NP-9,2026-03-02,2026-03-11,430,430,,2222',
  'Northside Paper,NP-9,2026-03-02,2026-03-13,430,430,,2222',
  'Quiet Vendor,QV-1,2026-03-03,2026-03-14,75,75,,3333',
]
const APRIL = [
  'Sierra Coffee,SC-140,2026-04-01,2026-04-10,980,980,,1111',
  'Sierra Coffee,SC-140,2026-04-01,2026-04-12,980,980,,1111',
  'Harbor Linen,HL-3,2026-04-02,2026-04-11,615,615,,4444',
  'Harbor Linen,HL-3,2026-04-02,2026-04-13,615,615,,4444',
]

const vendorFindings = (env: LedgerEnvironment, vendor: string) => env.result.findings.filter((f) => f.vendor === vendor)

describe('patterns across uploads', () => {
  it('with one upload there is nothing to compare yet', () => {
    const env = add(null, 'march.csv', MARCH)
    const patterns = uploadPatterns(env)
    expect(patterns.uploads).toHaveLength(1)
    expect(patterns.repeatVendors).toEqual([])
    expect(patterns.repeatTypes).toEqual([])
    expect(patterns.earlyWarnings).toEqual([])
  })

  it('a vendor flagged in two uploads repeats, and its new finding is an early warning', () => {
    let env = add(null, 'march.csv', MARCH)
    const [marchSierra] = vendorFindings(env, 'Sierra Coffee')
    env = setCaseState(env, marchSierra.id, confirmCase('Paid twice'))
    env = add(env, 'april.csv', APRIL)

    const patterns = uploadPatterns(env)
    expect(patterns.uploads.map((u) => u.label)).toEqual(['march.csv', 'april.csv'])
    expect(patterns.latest?.label).toBe('april.csv')

    expect(patterns.repeatVendors).toHaveLength(1)
    expect(patterns.repeatVendors[0]).toMatchObject({ vendor: 'Sierra Coffee', uploads: 2, findings: 2, inLatest: true })
    expect(patterns.repeatVendors[0].flagged).toBe(1200 + 980)

    // The same kind of mistake showed up in both files.
    const duplicates = patterns.repeatTypes.find((t) => t.type === 'exact_duplicate')
    expect(duplicates).toMatchObject({ uploads: 2 })

    // Only April's Sierra finding: Harbor Linen is new this month, Northside was only in March.
    expect(patterns.earlyWarnings).toHaveLength(1)
    expect(patterns.earlyWarnings[0]).toMatchObject({ vendor: 'Sierra Coffee', earlierUploads: 1, confirmedBefore: true, amount: 980 })
  })

  it('a finding dismissed as expected was never a mistake and does not make a pattern', () => {
    let env = add(null, 'march.csv', MARCH)
    const [marchSierra] = vendorFindings(env, 'Sierra Coffee')
    env = setCaseState(env, marchSierra.id, markExpected('Two deliveries, one invoice number', 'intentional'))
    env = add(env, 'april.csv', APRIL)

    const patterns = uploadPatterns(env)
    expect(patterns.repeatVendors).toEqual([])
    expect(patterns.earlyWarnings).toEqual([])
  })

  it('the same file brought in twice is one upload', () => {
    let env = add(null, 'march.csv', MARCH)
    env = add(env, 'march-again.csv', MARCH)
    expect(uploadPatterns(env).uploads).toHaveLength(1)
  })
})
