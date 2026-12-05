import { describe, expect, it } from 'vitest'
import type { APRecord, Finding } from '@/types'
import { checkMatrix } from './AuditVisuals'

const rec = (over: Partial<APRecord> = {}) => ({ id: 'r', vendor: 'V', paymentDate: new Date(Date.UTC(2025, 0, 1)), amountPaid: 10, invoiceNumber: '', invoiceAmount: null, invoiceDate: null, terms: null, bankAccountLast4: null, ...over }) as APRecord

describe('checkMatrix', () => {
  it('lists all eight checks, marks the ones the columns cannot run, and counts what each found', () => {
    const finding = { id: 'f', type: 'near_duplicate', classification: 'recovery_candidate', relatedRecords: [] } as unknown as Finding
    const rows = checkMatrix([rec()], [finding, { ...finding, id: 'g' }])
    expect(rows.map((r) => r.code)).toEqual(['DUP', 'NEAR', 'OVER', 'DISC', 'MISS', 'BANK', 'OUTL', 'INV#'])
    expect(rows.filter((r) => r.ran).map((r) => r.code)).toEqual(['NEAR', 'OUTL'])
    expect(rows[1]).toMatchObject({ found: 2, kind: 'recoverable' })
    expect(rows[6]).toMatchObject({ found: 0, kind: null })
  })

  it('runs nothing on an empty ledger', () => {
    expect(checkMatrix([], []).every((r) => !r.ran && r.found === 0)).toBe(true)
  })
})
