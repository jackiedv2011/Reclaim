import { describe, expect, it } from 'vitest'
import type { APRecord, Finding } from '@/types'
import type { RootCause } from '../selectors'
import { checkMix, kindByType, vendorConcentration } from './ReportVisuals'

const rec = (vendor: string, amountPaid: number, currency?: string) => ({ vendor, amountPaid, currency }) as APRecord

describe('checkMix', () => {
  it('keeps USD checks with money, colors each by its kind, and shares sum to one', () => {
    const causes: RootCause[] = [
      { type: 'exact_duplicate', label: 'Duplicate', currency: 'USD', count: 2, value: 300 },
      { type: 'bank_account_change', label: 'Bank', currency: 'USD', count: 1, value: 100 },
      { type: 'overpayment', label: 'Over', currency: 'EUR', count: 1, value: 999 },
      { type: 'amount_outlier', label: 'Outlier', currency: 'USD', count: 1, value: 0 },
    ]
    const kinds = kindByType([{ type: 'bank_account_change', classification: 'preventive_security' } as Finding])
    const mix = checkMix(causes, kinds)
    expect(mix.map((s) => [s.type, s.kind, s.share])).toEqual([['exact_duplicate', 'review', 0.75], ['bank_account_change', 'security', 0.25]])
  })
})

describe('vendorConcentration', () => {
  it('merges spellings, ranks by USD paid, and folds the tail into one slice', () => {
    const records = [rec('Acme', 50), rec('ACME ', 50), rec('Beta', 60), rec('Gamma', 30, 'usd'), rec('Delta', 10), rec('Euro Co', 500, 'EUR')]
    const { slices, rest, total, vendorCount } = vendorConcentration(records, 2)
    expect(total).toBe(200)
    expect(vendorCount).toBe(4)
    expect(slices.map((v) => [v.vendor, v.paid, v.share])).toEqual([['Acme', 100, 0.5], ['Beta', 60, 0.3]])
    expect(rest).toEqual({ vendor: '2 other vendors', paid: 40, share: 0.2 })
  })

  it('leaves out a blank currency cell in a file that has a currency column (Q18)', () => {
    const blank = { vendor: 'Blank Co', amountPaid: 900, currency: '', source: { raw: { currency: '' } } } as unknown as APRecord
    const { slices, total } = vendorConcentration([rec('Acme', 100, 'USD'), blank])
    expect(total).toBe(100)
    expect(slices.map((v) => v.vendor)).toEqual(['Acme'])
  })

  it('is empty when nothing was paid in USD', () => {
    expect(vendorConcentration([rec('Euro Co', 5, 'EUR')]).slices).toEqual([])
  })
})
