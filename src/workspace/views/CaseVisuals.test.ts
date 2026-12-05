import { describe, expect, it } from 'vitest'
import type { APRecord, Finding } from '@/types'
import { vendorTimeline } from './CaseVisuals'

const rec = (id: string, vendor: string, day: number, amountPaid: number, bankAccountLast4: string | null = null) =>
  ({ id, vendor, paymentDate: new Date(Date.UTC(2025, 0, day)), amountPaid, bankAccountLast4 }) as APRecord

describe('vendorTimeline', () => {
  const records = [
    rec('a', 'Acme Inc.', 1, 100, '1111'),
    rec('b', 'ACME', 5, 120, '1111'),
    rec('c', 'acme, inc', 9, 140, '2222'),
    rec('d', 'Other Co', 3, 9000),
    rec('e', 'Acme', 12, 110, '2222'),
    rec('f', 'Acme', 15, 130, '2222'),
  ]

  it('keeps only this vendor by normalized name, oldest first, and marks the finding records', () => {
    const finding = { type: 'exact_duplicate', relatedRecords: [records[4], records[1]] } as unknown as Finding
    const t = vendorTimeline(records, finding)
    expect(t.payments.map((p) => p.record.id)).toEqual(['a', 'b', 'c', 'e', 'f'])
    expect(t.payments.filter((p) => p.flagged).map((p) => p.record.id)).toEqual(['b', 'e'])
    expect(t.band).toEqual([100, 130])
    expect(t.bankChangeAt).toBeNull()
  })

  it('marks where the payee account changed on a flagged payment', () => {
    const finding = { type: 'bank_account_change', relatedRecords: [records[2]] } as unknown as Finding
    expect(vendorTimeline(records, finding).bankChangeAt).toBe(Date.UTC(2025, 0, 9))
  })

  it('has no typical band with fewer than three other payments', () => {
    const finding = { type: 'amount_outlier', relatedRecords: [records[0]] } as unknown as Finding
    expect(vendorTimeline(records.slice(0, 3), finding).band).toBeNull()
  })
})
