import { describe, expect, it } from 'vitest'
import type { APRecord, Finding } from '@/types'
import { weeklyPayments } from './PaymentsChart'

const rec = (id: string, day: number, amountPaid: number) => ({ id, vendor: 'V', paymentDate: new Date(Date.UTC(2025, 0, day)), amountPaid }) as APRecord

describe('weeklyPayments', () => {
  it('sums payments per week, keeps empty weeks, and marks each flagged payment once', () => {
    const records = [rec('a', 1, 100), rec('b', 3, 50), rec('c', 20, 25)]
    const finding = { id: 'f', class: 'review', relatedRecords: [records[1], records[2]] } as unknown as Finding
    const weeks = weeklyPayments(records, [finding, finding])
    expect(weeks.map((w) => w.paid)).toEqual([150, 0, 25])
    expect(weeks.map((w) => w.flagged.length)).toEqual([1, 0, 1])
  })

  it('is empty for a ledger with no dated payments', () => {
    expect(weeklyPayments([], [])).toEqual([])
  })
})
