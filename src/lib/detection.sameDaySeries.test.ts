// QA Q16: separately invoiced charges of one price on one day, every period (two seats, two meters). Run through the
// real import path (parseCsv → mergeImport → detectFindings). Before the fix in recurringRuns/sameDayLanes the
// two-seat ledger gave 11 "Same vendor and amount" findings and $550 flagged on 12 legitimate payments.
// The neighbouring controls pin what must still be flagged: different invoice numbers alone never clear a payment.
import { describe, expect, it } from 'vitest'
import { parseCsv } from '@/lib/csv'
import { mergeImport } from '@/ledger/store'
import { recurringSeriesOf } from '@/lib/detection'

const H = 'vendor,invoice_number,payment_date,amount_paid,invoice_amount'
const months = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1).padStart(2, '0'))
const seat = (m: string, n: string, ref = `SC-${m}${n}`) => `Seat Co,${ref},2025-${m}-03,50,50`
const twoSeats = (n = 6) => months(n).flatMap((m) => [seat(m, '01'), seat(m, '02')])

function run(lines: string[]) {
  const parsed = parseCsv(lines.join('\n'))
  expect(parsed.skippedCount).toBe(0)
  const { result } = mergeImport(null, { sourceLabel: 'q16.csv', mode: 'upload', parsed })
  return result
}
const summary = (lines: string[]) => {
  const r = run(lines)
  return { findings: r.findings.map((f) => `${f.ruleId} ${f.class} ${f.dollarImpact}`), review: r.reviewTotal, recoverable: r.recoverableTotal }
}

describe('Q16: same-day charges each with their own invoice number', () => {
  it('two seats billed on the same day every month are two schedules, not duplicates', () => {
    const r = run([H, ...twoSeats()])
    expect(r.findings).toEqual([])
    expect([r.recoverableTotal, r.reviewTotal, r.opportunityTotal]).toEqual([0, 0, 0])
    expect(recurringSeriesOf(r).map((s) => [s.vendor, s.amount, s.paymentCount, s.cadenceDays])).toEqual([
      ['Seat Co', 50, 6, 31], // gaps 31, 28, 31, 30, 31 days: median 31
      ['Seat Co', 50, 6, 31], // gaps 31, 28, 31, 30, 31 days: median 31
    ])
  })

  it('is the same whatever order the rows arrive in', () => {
    const forward = run([H, ...twoSeats()])
    const reversed = run([H, ...twoSeats().reverse()])
    expect(recurringSeriesOf(reversed).map((s) => [...s.recordIds].sort()).sort()).toEqual(recurringSeriesOf(forward).map((s) => [...s.recordIds].sort()).sort())
    expect(reversed.findings).toEqual([])
  })
})

describe('Q16 controls: what must still be flagged', () => {
  it('a third same-day charge in one month, under a new invoice number, is flagged once', () => {
    expect(summary([H, ...twoSeats(), seat('04', '99')])).toEqual({ findings: ['same_vendor_amount_near_duplicate_v1 review 50'], review: 50, recoverable: 0 })
  })

  it('a second seat that reuses the first seat\'s invoice number is a duplicate payment (Rule 1)', () => {
    const lines = [H, ...months(6).flatMap((m) => [seat(m, '01'), m === '04' ? seat(m, '02', 'SC-0401') : seat(m, '02')])]
    expect(summary(lines)).toEqual({ findings: ['exact_repeated_payment_v1 review 50'], review: 50, recoverable: 0 })
  })

  it('one monthly subscription with an extra same-day payment under a different invoice number is flagged', () => {
    const lines = [H, ...months(6).map((m) => seat(m, '01')), seat('04', '99')]
    expect(summary(lines)).toEqual({ findings: ['same_vendor_amount_near_duplicate_v1 review 50'], review: 50, recoverable: 0 })
  })

  it('two months of history is not enough to call it a schedule: still flagged for review', () => {
    const r = run([H, ...twoSeats(2)])
    expect(r.findings.map((f) => f.ruleId)).toEqual(Array(3).fill('same_vendor_amount_near_duplicate_v1'))
    expect(r.recoverableTotal).toBe(0)
  })
})

describe('Q16 weak evidence: no invoice number on one of the two charges', () => {
  // Without an invoice number on every row there is no proof the second charge was billed separately, so the
  // same-day lanes are not used. The rows stay as review findings: not cleared, and not called a confirmed duplicate.
  const lines = [H, ...months(6).flatMap((m) => [seat(m, '01'), `Seat Co,,2025-${m}-03,50,`])]

  it('is neither cleared nor treated as a confirmed duplicate', () => {
    const r = run(lines)
    expect(r.findings.length).toBeGreaterThan(0)
    expect(new Set(r.findings.map((f) => `${f.ruleId}|${f.class}|${f.severity}`))).toEqual(new Set(['same_vendor_amount_near_duplicate_v1|review|low']))
    expect(r.findings.some((f) => f.type === 'exact_duplicate')).toBe(false)
    expect(r.recoverableTotal).toBe(0)
    expect(recurringSeriesOf(r)).toEqual([])
  })
})

describe('Q31 (open, not changed in this run): two same-day charges with no reference at all', () => {
  // Characterisation, not an endorsement. With no reference on any row, the routine-price guard (ROUTINE_PRICE_*,
  // the card-wash / fuel case) treats 4+ payments of one price as routine and never pairs them, so this ledger is
  // quiet before and after the Q16 fix. Whether that guard should give way for exact same-day pairs is a product
  // decision recorded as QA Q31. If it changes, update this expectation deliberately.
  it('is quiet today because of the routine-price guard, not because of the Q16 lanes', () => {
    const r = run(['vendor,payment_date,amount_paid', ...months(6).flatMap((m) => [`Seat Co,2025-${m}-03,50`, `Seat Co,2025-${m}-03,50`])])
    expect(r.findings).toEqual([])
    expect(recurringSeriesOf(r)).toEqual([])
  })
})
