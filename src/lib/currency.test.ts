import { describe, expect, it } from 'vitest'
import { canRecoverIn, currencyInfo, formatMinor, formatTotals, hasExcessDigits, isCountableCurrency, toMinor, totalsPerCurrency } from './currency.ts'

describe('currencyInfo', () => {
  it('trusts only codes on the pinned list', () => {
    expect(currencyInfo('USD').status).toBe('active')
    expect(currencyInfo('XYZ').status).toBe('invalid')
    expect(currencyInfo('usd').status).toBe('invalid') // callers canonicalise; this never guesses
    expect(currencyInfo('DEM')).toMatchObject({ status: 'historic', minorUnits: null })
    expect(currencyInfo('').status).toBe('unknown')
    expect(currencyInfo(null).status).toBe('unknown')
    expect(currencyInfo('Unknown').status).toBe('unknown')
  })

  it('only current codes with minor units are countable, and only USD may enter recovery', () => {
    expect(['USD', 'JPY', 'KWD', 'CLF'].map(isCountableCurrency)).toEqual([true, true, true, true])
    expect(['XAU', 'XDR', 'DEM', 'XYZ', '', null].map(isCountableCurrency)).toEqual([false, false, false, false, false, false])
    expect(['USD', 'CAD', 'EUR', null].map(canRecoverIn)).toEqual([true, false, false, false])
  })
})

describe('toMinor', () => {
  it('uses the ISO exponent of each currency', () => {
    expect(toMinor(100, 'USD')).toBe(10000)
    expect(toMinor(12000, 'JPY')).toBe(12000)
    expect(toMinor(1.234, 'KWD')).toBe(1234)
    expect(toMinor(1.235, 'BHD')).toBe(1235)
    expect(toMinor(1.2345, 'CLF')).toBe(12345)
  })
  it('rounds half away from zero without float drift', () => {
    expect(toMinor(1.005, 'USD')).toBe(101)
    expect(toMinor(-1.005, 'USD')).toBe(-101)
    expect(toMinor(0.1 + 0.2, 'USD')).toBe(30)
    expect(toMinor(-0, 'USD')).toBe(0)
  })
  it('refuses amounts it cannot hold exactly', () => {
    expect(() => toMinor(1e17, 'USD')).toThrow(RangeError)
  })
})

describe('hasExcessDigits', () => {
  it('flags precision a currency does not have', () => {
    expect(hasExcessDigits(10.005, 'USD')).toBe(true)
    expect(hasExcessDigits(10.05, 'USD')).toBe(false)
    expect(hasExcessDigits(1200.5, 'JPY')).toBe(true)
    expect(hasExcessDigits(1.234, 'KWD')).toBe(false)
    expect(hasExcessDigits(1.2345, 'KWD')).toBe(true)
  })
})

describe('formatMinor', () => {
  it('formats each currency with its own exponent and symbol', () => {
    expect(formatMinor(120000, 'USD')).toBe('$1,200.00')
    expect(formatMinor(10000, 'CAD')).toBe('CA$100.00')
    expect(formatMinor(12000, 'JPY')).toBe('¥12,000')
    expect(formatMinor(1234, 'KWD')).toBe('KWD 1.234') // Intl keeps code and amount together
    expect(formatMinor(10050, 'EUR')).toBe('€100.50')
    expect(formatMinor(-2500, 'USD')).toBe('−$25.00')
  })
  it('never gives a dollar sign to money whose currency is not established', () => {
    expect(formatMinor(10000, null)).toBe('100.00 (currency not known)')
    expect(formatMinor(10000, 'XYZ')).toBe('100.00 XYZ (not a currency code)')
    expect(formatMinor(10000, 'DEM')).toBe('100.00 DEM (withdrawn)')
    expect(formatMinor(10000, 'XDR')).toBe('100.00 XDR')
    for (const c of [null, 'XYZ', 'DEM', 'XDR', 'XAU']) expect(formatMinor(10000, c)).not.toContain('$')
  })
})

describe('totals', () => {
  it('never adds two currencies together', () => {
    const rows = [{ c: 'USD', a: 10000 }, { c: 'CAD', a: 10000 }, { c: 'USD', a: 500 }, { c: 'JPY', a: 12000 }]
    const totals = totalsPerCurrency(rows, (r) => r.a, (r) => r.c)
    expect(totals).toEqual([{ currency: 'USD', amount: 10500 }, { currency: 'JPY', amount: 12000 }, { currency: 'CAD', amount: 10000 }])
    expect(formatTotals(totals)).toBe('$105.00 + ¥12,000 + CA$100.00 (separate currencies, not added together)')
    expect(formatTotals([])).toBe('$0.00')
  })
})
