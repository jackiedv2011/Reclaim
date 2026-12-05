// False-positive goldens for the pilot (docs/overnight/RULES.md). Each case is a legitimate pattern a real AP ledger
// contains, run through the real import path (parseCsv → mergeImport → detectFindings). The expectation comes from the
// rule's own documented guard (cited per case), not from a run: none of these rows may become a finding, and every
// total must stay zero. Rule-level unit tests of the same guards live in detection*.test.ts; these pin them end to end.
import { describe, expect, it } from 'vitest'
import { parseCsv } from '@/lib/csv'
import { mergeImport } from '@/ledger/store'
import { recurringSeriesOf } from '@/lib/detection'

function run(lines: string[]) {
  const parsed = parseCsv(lines.join('\n'))
  const env = mergeImport(null, { sourceLabel: 'fp-golden.csv', mode: 'upload', parsed })
  return { parsed, result: env.result }
}
const months = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1).padStart(2, '0'))

function expectQuiet(lines: string[], rows: number) {
  const { parsed, result } = run(lines)
  expect(parsed.skippedCount).toBe(0)
  expect(parsed.records).toHaveLength(rows)
  expect(result.findings.map((f) => `${f.type}: ${f.title}`)).toEqual([])
  expect([result.recoverableTotal, result.reviewTotal, result.opportunityTotal]).toEqual([0, 0, 0])
  return result
}

describe('recurring charges are a schedule, not duplicates (detection.ts recurringRuns, RECURRING_*)', () => {
  it('monthly rent with no reference, twelve months', () => {
    const result = expectQuiet(['vendor,payment_date,amount_paid', ...months(12).map((m) => `Harbor Properties LLC,2025-${m}-01,4200`)], 12)
    expect(recurringSeriesOf(result).map((s) => [s.vendor, s.amount, s.paymentCount])).toEqual([['Harbor Properties LLC', 4200, 12]])
  })
  it('a monthly subscription, each month with its own invoice number', () => {
    expectQuiet(['vendor,invoice_number,payment_date,amount_paid,invoice_amount', ...months(9).map((m, i) => `Cloudly Inc,CL-${1040 + i},2025-${m}-15,299,299`)], 9)
  })
  it('a cleaner paid on the 1st and the 15th with no reference', () => {
    expectQuiet(['vendor,payment_date,amount_paid', ...months(4).flatMap((m) => [`Sparkle Cleaning,2025-${m}-01,400`, `Sparkle Cleaning,2025-${m}-15,400`])], 8)
  })
  it('rent paid a few days early one month stays on the schedule', () => {
    expectQuiet(['vendor,payment_date,amount_paid', 'Harbor Properties LLC,2025-01-01,4200', 'Harbor Properties LLC,2025-01-28,4200', ...['03', '04', '05'].map((m) => `Harbor Properties LLC,2025-${m}-01,4200`)], 5)
  })
})

describe('one invoice paid in parts (Rule 1 instalment guard, detection.ts detectExactDuplicates)', () => {
  it('two uneven instalments that add up to the invoice', () => {
    expectQuiet(['vendor,invoice_number,payment_date,amount_paid,invoice_amount', 'Granite Build Co,GB-77812,2025-03-01,3000,5000', 'Granite Build Co,GB-77812,2025-04-01,2000,5000'], 2)
  })
  it('three equal instalments that add up to the invoice', () => {
    expectQuiet(['vendor,invoice_number,payment_date,amount_paid,invoice_amount', ...['03', '04', '05'].map((m) => `Granite Build Co,GB-77813,2025-${m}-10,1000,3000`)], 3)
  })
  it('a payment below the invoice (partial payment, balance still open)', () => {
    expectQuiet(['vendor,invoice_number,payment_date,amount_paid,invoice_amount', 'Granite Build Co,GB-77814,2025-03-01,400,500'], 1)
  })
  it('a one-cent rounding difference over the invoice (OVERPAYMENT_MIN_CENTS)', () => {
    expectQuiet(['vendor,invoice_number,payment_date,amount_paid,invoice_amount', 'Granite Build Co,GB-77815,2025-03-01,100.01,100'], 1)
  })
})

describe('money that went out and came back (Returns, detection.ts)', () => {
  const H = 'vendor,invoice_number,payment_date,amount_paid,invoice_amount,transaction_type'
  it('a credit memo, then the bill paid again under the same number', () => {
    expectQuiet([H, 'Kitchen Supply Co,KS-50017,2025-03-01,500,500,Bill Payment', 'Kitchen Supply Co,KS-50017,2025-03-05,-500,,Credit Memo', 'Kitchen Supply Co,KS-50017,2025-03-10,500,500,Bill Payment'], 3)
  })
  it('a credit memo, then a corrected lower bill under the same number', () => {
    expectQuiet([H, 'Kitchen Supply Co,KS-50018,2025-03-01,500,500,Bill Payment', 'Kitchen Supply Co,KS-50018,2025-03-05,-500,,Credit Memo', 'Kitchen Supply Co,KS-50018,2025-03-10,450,450,Bill Payment'], 3)
  })
  it('a voided check reissued for the same bill', () => {
    expectQuiet([H, 'Office Depot Supply,OD-88120,2025-03-01,742.18,742.18,Check', 'Office Depot Supply,OD-88120,2025-03-02,-742.18,,Void', 'Office Depot Supply,OD-88120,2025-03-03,742.18,742.18,Check'], 3)
  })
  it('a card charge refunded and charged again the same day, with no reference', () => {
    expectQuiet(['vendor,payment_date,amount_paid,transaction_type', 'Corner Hardware,2025-03-01,80,Card', 'Corner Hardware,2025-03-02,-80,Refund', 'Corner Hardware,2025-03-02,80,Card'], 3)
  })
})

describe('rows that look alike but cannot be one event (incompatible(), Rule 8 short-reference guard)', () => {
  it('a short invoice number shared by two vendors at different amounts', () => {
    expectQuiet(['vendor,invoice_number,payment_date,amount_paid', 'Alpha Ltd,1001,2025-03-01,300', 'Beta Inc,1001,2025-03-05,120'], 2)
  })
  it('one vendor billing two of our companies the same number and amount', () => {
    expectQuiet(['vendor,invoice_number,payment_date,amount_paid,company', 'Metro Power,MP-202503,2025-03-10,180,North LLC', 'Metro Power,MP-202503,2025-03-10,180,South LLC'], 2)
  })
  it('two locations on one utility, separate companies, same bill each month', () => {
    expectQuiet(['vendor,invoice_number,payment_date,amount_paid,company', ...['01', '02', '03'].flatMap((m) => [`Metro Power,PW-A-${m}00,2025-${m}-10,180,North LLC`, `Metro Power,PW-B-${m}00,2025-${m}-10,180,South LLC`])], 6)
  })
  it('the same number and amount in two currencies', () => {
    expectQuiet(['vendor,invoice_number,payment_date,amount_paid,currency', 'Northwind Supply,NW-30311,2025-03-01,100,USD', 'Northwind Supply,NW-30311,2025-03-02,100,CAD'], 2)
  })
})

describe('discounts honoured and accounts written two ways (Rules 4–6)', () => {
  const H = 'vendor,invoice_number,invoice_date,payment_date,amount_paid,invoice_amount,terms,bank_account_last4'
  it('the discounted amount paid inside the window, and paid late', () => {
    expectQuiet([H, 'Fresh Foods,FF-1201,2025-03-01,2025-03-08,980,1000,2/10 net 30,', 'Fresh Foods,FF-1202,2025-04-01,2025-04-25,980,1000,2/10 net 30,'], 2)
  })
  it('the same account with and without its leading zero', () => {
    expectQuiet([H, 'Fresh Foods,FF-1301,,2025-03-01,250,,,0457', 'Fresh Foods,FF-1302,,2025-04-01,260,,,457'], 2)
  })
})

describe('known false positives (QA candidates; fix belongs in detection.ts with its own regression tests)', () => {
  // recurringRuns groups one vendor's payments by amount and takes the median gap as the cadence. Two seats (or two
  // meters, two licences) billed separately at one price on one day give a median gap of 0, below
  // INVOICED_RECURRING_MIN_CADENCE_DAYS, so neither is a series, and same_vendor_amount_near_duplicate_v1 pairs each
  // payment with the one before it: 11 "Same vendor and amount" review findings ($550) on 12 legitimate payments.
  // The documented intent (detection.ts RECURRING_* comment): "When every payment carries its own invoice number,
  // each one was billed separately". Expected: quiet. Remove `.fails` once fixed.
  it.fails('two separately invoiced charges of one price, monthly (two seats)', () => {
    expectQuiet(['vendor,invoice_number,payment_date,amount_paid,invoice_amount', ...months(6).flatMap((m) => [`Seat Co,SC-${m}01,2025-${m}-03,50,50`, `Seat Co,SC-${m}02,2025-${m}-03,50,50`])], 12)
  })
})
