// Idempotency and malformed-input goldens for the pilot (docs/overnight/RULES.md). They complement
// importIntegrity.test.ts (byte-identical and renamed re-uploads, overlapping batches) and csv.adversarial.test.ts
// (parser structure) by checking the whole path, parseCsv → mergeImport → findings and totals:
// the same payments written another way, in another order or in pieces never change what is found or counted,
// and a row that cannot be read is rejected with a reason, never stored as a different number.
import { describe, expect, it } from 'vitest'
import { parseCsv } from '@/lib/csv'
import { mergeImport, type LedgerEnvironment } from './store'

const H = 'vendor,invoice_number,invoice_date,payment_date,amount_paid,invoice_amount,terms,currency'
// One of each money-moving rule, plus quiet rows around them.
const ROWS = [
  'Acme Industrial,AI-40021,2025-02-01,2025-02-10,1250.00,1250.00,,USD', // Rule 1: paid twice
  'Acme Industrial,AI-40021,2025-02-01,2025-02-24,1250.00,1250.00,,USD',
  'Bolt Fasteners,BF-77310,2025-03-01,2025-03-05,980.40,950.00,,USD', // Rule 3: overpaid by 30.40
  'Cedar Logistics,CL-5001,2025-03-02,2025-03-10,612.00,612.00,,USD', // Rule 2: reference variant
  'Cedar Logistics,CL-05001,2025-03-02,2025-03-30,612.00,612.00,,USD',
  'Delta Paper,DP-9001,2025-04-01,2025-04-05,500.00,500.00,2/10 net 30,USD', // Rule 4: unclaimed discount, 10.00
  'Evergreen Lawn,EL-1,2025-04-01,2025-04-15,90.00,90.00,,USD',
  'Fjord Tools,FT-3,2025-04-03,2025-04-20,45.10,45.10,,EUR',
]
const file = (rows: string[], { eol = '\n', bom = false } = {}) => (bom ? '﻿' : '') + [H, ...rows].join(eol)
const load = (env: LedgerEnvironment | null, text: string, name = 'ledger.csv') => mergeImport(env, { sourceLabel: name, mode: 'upload', parsed: parseCsv(text) })

/** What a finding says, without the record ids a fresh environment mints in row order. */
const said = (env: LedgerEnvironment) =>
  env.result.findings.map((f) => `${f.type}|${f.class}|${f.vendor}|${f.dollarImpact}|${f.relatedRecords.map((r) => `${r.invoiceNumber}@${r.amountPaid}`).sort().join(',')}`).sort()
const totals = (env: LedgerEnvironment) => [env.result.recoverableTotal, env.result.reviewTotal, env.result.opportunityTotal]

describe('the same payments, imported again, change nothing', () => {
  const first = load(null, file(ROWS))

  it('finds what the rules say, once (baseline for the cases below)', () => {
    expect(first.records).toHaveLength(8)
    const byType = Object.fromEntries(first.result.findings.map((f) => [f.type, f.dollarImpact]))
    expect(byType).toMatchObject({ exact_duplicate: 1250, overpayment: 30.4, near_duplicate: 612, unclaimed_discount: 10 })
  })

  it.each([
    ['with Windows line endings', file(ROWS, { eol: '\r\n' })],
    ['with a byte-order mark', file(ROWS, { bom: true })],
    ['in reverse order', file([...ROWS].reverse())],
    ['with the columns in another order', ['currency,terms,invoice_amount,amount_paid,payment_date,invoice_date,invoice_number,vendor', ...ROWS.map((r) => r.split(',').reverse().join(','))].join('\n')],
  ])('%s: no new payments, the same findings, the same totals', (_, text) => {
    const again = load(first, text, 'again.csv')
    expect(again.records).toHaveLength(first.records.length)
    expect(again.result.findings.map((f) => f.id).sort()).toEqual(first.result.findings.map((f) => f.id).sort())
    expect(totals(again)).toEqual(totals(first))
  })

  it('a fresh audit of the rows in reverse order finds the same things and the same totals', () => {
    const reversed = load(null, file([...ROWS].reverse()))
    expect(said(reversed)).toEqual(said(first))
    expect(totals(reversed)).toEqual(totals(first))
  })

  it('the file in two overlapping pieces adds up to the whole file, once', () => {
    const pieces = load(load(null, file(ROWS.slice(0, 5)), 'jan-mar.csv'), file(ROWS.slice(3)), 'mar-apr.csv')
    expect(pieces.records).toHaveLength(8)
    expect(said(pieces)).toEqual(said(first))
    expect(totals(pieces)).toEqual(totals(first))
  })

  it('the second half of a duplicate arriving in a later file is still the same duplicate, counted once', () => {
    const later = load(load(null, file([ROWS[0]]), 'feb-a.csv'), file([ROWS[1]]), 'feb-b.csv')
    expect(later.result.findings.map((f) => [f.type, f.dollarImpact])).toEqual([['exact_duplicate', 1250]])
    const thrice = load(later, file([ROWS[1]]), 'feb-b-again.csv')
    expect(thrice.result.findings.map((f) => [f.type, f.dollarImpact])).toEqual([['exact_duplicate', 1250]])
  })
})

describe('rows that cannot be read are rejected with a reason, never misread', () => {
  const text = [
    'vendor,invoice_number,payment_date,amount_paid',
    ',NV-1,2025-03-01,100', //                       2 no vendor
    'Word Co,W-1,2025-03-01,abc', //                 3 not an amount
    'Date Co,D-1,2025-02-30,10', //                   4 no such day
    'Date Co,D-2,13/13/2025,10', //                   5 no such month
    'Sci Co,S-1,2025-03-01,1e3', //                   6 scientific notation: not read as 1000
    'Comma Co,C-1,2025-03-01,"1,00"', //              7 European decimal in a point file: not 1.00 or 100
    'Empty Co,E-1,2025-03-01,', //                    8 no amount
    'Neg Co,N-1,2025-03-01,-50', //                   9 a negative is kept as a negative (a return), not a payment
    'Paren Co,P-1,2025-03-01,(75.00)', //            10 accounting brackets are negative
    'Dollar Co,DL-1,2025-03-01,"$1,000.00"', //      11 symbol and grouping
    'Quoted Co,"Q,1",2025-03-01,"1,234.50"', //      12 comma inside quotes
    `${'L'.repeat(5000)},LONG-1,2025-03-01,10`, //   13 very long vendor cell
  ].join('\n')

  it('never throws, and accounts for every row', () => {
    const parsed = parseCsv(text)
    const env = load(null, text)
    expect(parsed.records.length + parsed.skippedCount).toBe(12)
    expect(env.imports[0].rowResults?.filter((r) => r.status === 'rejected').map((r) => r.rowNumber)).toEqual([2, 3, 4, 5, 6, 7, 8])
    expect(env.imports[0].rowResults?.filter((r) => r.status === 'rejected').every((r) => (r.reason ?? '').length > 0)).toBe(true)
  })

  it('reads what it keeps exactly', () => {
    const { records } = parseCsv(text)
    expect(records.map((r) => [r.vendor.slice(0, 10), r.invoiceNumber, r.amountPaid])).toEqual([
      ['Neg Co', 'N-1', -50], ['Paren Co', 'P-1', -75], ['Dollar Co', 'DL-1', 1000], ['Quoted Co', 'Q,1', 1234.5], ['L'.repeat(10), 'LONG-1', 10],
    ])
  })

  it('negative rows with nothing to undo are never findings or totals', () => {
    const env = load(null, text)
    expect(env.result.findings).toEqual([])
    expect(totals(env)).toEqual([0, 0, 0])
  })

  it('an empty file, a header alone and blank lines add nothing and raise nothing', () => {
    for (const t of ['', '\r\n', H, `${H}\r\n\r\n,,,,,,,\r\n`]) {
      const env = load(null, t)
      expect(env.records).toEqual([])
      expect(env.result.findings).toEqual([])
    }
  })
})
