import { describe, expect, it } from 'vitest'
import type { APRecord, Finding } from '@/types'
import { leftOutOfMonthly, monthlyPayments, vendorSeries } from './AuditCharts'

// Q18 (docs/overnight/QA.md): the Reports "Paid each month" chart and vendor sparklines added every currency into one
// figure. They now chart USD only and say what they leave out.
const rec = (id: string, vendor: string, month: number, amountPaid: number, currency?: string, withColumn = currency !== undefined) =>
  ({ id, vendor, paymentDate: new Date(2025, month, 10), amountPaid, currency,
    source: withColumn ? { raw: { currency: currency ?? '' } } : undefined }) as unknown as APRecord

describe('monthlyPayments', () => {
  it('counts only USD rows, keeps the full span, and lists what it leaves out', () => {
    const records = [rec('a', 'Acme', 0, 100, 'USD'), rec('b', 'Acme', 1, 1000, 'CAD'), rec('c', 'Beta', 2, 50, 'USD'), rec('d', 'Beta', 2, 7, '')]
    const finding = { id: 'f', relatedRecords: [records[1], records[2]] } as unknown as Finding
    const months = monthlyPayments(records, [finding])
    expect(months.map((m) => m.paid)).toEqual([100, 0, 50])
    expect(months.map((m) => m.flagged)).toEqual([0, 0, 50])
    expect(leftOutOfMonthly(records)).toEqual([['CAD', 1], ['Unknown', 1]])
  })

  it('reads a file with no currency column as USD, as the import says', () => {
    const records = [rec('a', 'Acme', 0, 100), rec('b', 'Acme', 1, 40)]
    expect(monthlyPayments(records, []).map((m) => m.paid)).toEqual([100, 40])
    expect(leftOutOfMonthly(records)).toEqual([])
  })

  it('charts another currency when asked', () => {
    const records = [rec('a', 'Acme', 0, 100, 'USD'), rec('b', 'Acme', 1, 1000, 'CAD')]
    expect(monthlyPayments(records, [], 'CAD').map((m) => m.paid)).toEqual([0, 1000])
  })
})

describe('vendorSeries', () => {
  it('draws a vendor in the currency most of its payments use, never a sum of two', () => {
    const records = [rec('a', 'Acme', 0, 100, 'USD'), rec('b', 'Acme', 1, 900, 'CAD'), rec('c', 'Acme', 2, 800, 'CAD'), rec('d', 'Beta', 0, 5, 'USD')]
    const months = monthlyPayments(records, [])
    expect(vendorSeries(records, 'Acme', months)).toEqual([0, 900, 800])
    expect(vendorSeries(records, 'Beta', months)).toEqual([5, 0, 0])
  })
})
