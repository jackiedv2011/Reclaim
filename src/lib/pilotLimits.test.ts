/**
 * Run 3, §2: what the USD pilot says about the limits it keeps (QA Q6, Q31, Q8).
 * Each expectation is written from the rule, not read off the code:
 *  - Q6: a blank cell in a file that has a currency column is not USD, so no sentence about it may print "$".
 *  - Q8: recovery stays USD-only; wherever that is said, it must agree with the eligibility gate.
 *  - Q31: rows with no invoice reference are a coverage limit; the note says so without calling them duplicates.
 * Run through the real import path (parseCsv → mergeImport → detectFindings) where detection is involved.
 */
import { describe, expect, it } from 'vitest'
import { parseCsv } from '@/lib/csv'
import { mergeImport } from '@/ledger/store'
import { recoveryCurrencyNote } from '@/lib/currency'
import { recoveryCurrencyNotice } from '@/lib/currencyCheck'
import { assessRecordReadiness, missingReferenceNote } from '@/audit/dataReadiness'
import { evaluateEligibility } from '@/recovery/eligibility'
import { completeEvidence, supportedFinding } from '@/recovery/eligibility.test'

function findingsOf(lines: string[]) {
  const parsed = parseCsv(lines.join('\n'))
  expect(parsed.skippedCount).toBe(0)
  return { parsed, result: mergeImport(null, { sourceLabel: 'limits.csv', mode: 'upload', parsed }).result }
}

describe('Q6: a blank currency in a file with a currency column is never written as dollars', () => {
  const H = 'vendor,invoice_number,payment_date,amount_paid,invoice_amount,currency'

  it('the duplicate-payment explanation names the amount without a "$"', () => {
    const { result } = findingsOf([H, 'Blankline Parts,B-7,2025-03-16,100.00,100.00,', 'Blankline Parts,B-7,2025-03-26,100.00,100.00,'])
    expect(result.findings).toHaveLength(1)
    const text = result.findings[0].explanation
    expect(text).toContain('100.00 (currency not known)')
    expect(text).not.toContain('$')
  })

  it('controls: a USD row keeps "$", and a file with no currency column is still read as USD', () => {
    const usd = findingsOf([H, 'Acme Test Supply,A-100,2025-03-15,250.00,250.00,USD', 'Acme Test Supply,A-100,2025-03-25,250.00,250.00,USD'])
    expect(usd.result.findings[0].explanation).toContain('$250.00')
    const noColumn = findingsOf(['vendor,invoice_number,payment_date,amount_paid,invoice_amount', 'Acme Test Supply,A-100,2025-03-15,250.00,250.00', 'Acme Test Supply,A-100,2025-03-25,250.00,250.00'])
    expect(noColumn.result.findings[0].explanation).toContain('$250.00')
  })

  it('control: a blank row beside a supplier\'s one known currency is priced in that currency, as before (Q8)', () => {
    const { result } = findingsOf([H, 'Euro Test GmbH,E-1,2025-03-17,300.00,300.00,EUR', 'Euro Test GmbH,E-1,2025-03-27,300.00,300.00,'])
    expect(result.findings[0].explanation).toContain('€300.00')
  })

  it('the finding, its class and its amount are what the same rows in USD give: only the currency wording differs', () => {
    const shape = (cur: string) => findingsOf([H, `Blankline Parts,B-7,2025-03-16,100.00,100.00,${cur}`, `Blankline Parts,B-7,2025-03-26,100.00,100.00,${cur}`])
      .result.findings.map((f) => `${f.ruleId} ${f.class} ${f.dollarImpact}`)
    expect(shape('')).toEqual(shape('USD'))
    expect(shape('')).toHaveLength(1)
  })
})

describe('Q8: the USD-only message agrees with the recovery gate', () => {
  // The gate takes the currency the reviewer attests on the bill and each payment.
  const gateFor = (currency: string) => {
    const evidence = completeEvidence()
    evidence.obligation.currency = currency
    evidence.payments.forEach((p) => { p.currency = currency })
    return evaluateEligibility(supportedFinding(), evidence)
  }

  it.each(['USD', 'EUR', 'GBP', 'KWD', 'JPY', 'XYZ', 'Unknown'])('%s: a note is shown exactly when the gate refuses for currency', (code) => {
    const gate = gateFor(code === 'Unknown' ? '' : code)
    const refusedForCurrency = gate.missingEvidence.some((m) => m.startsWith('USD currency is required'))
    expect(recoveryCurrencyNote(code) !== null).toBe(refusedForCurrency)
    if (code === 'USD') expect(gate.eligible).toBe(true)
  })

  it('names the currency, says what is still possible, and does not promise a request', () => {
    expect(recoveryCurrencyNote('EUR')).toBe('Recovery requests work in US dollars only for now. This finding is in EUR, so Reclaim can’t prepare a request for it. You can still review and confirm it.')
    expect(recoveryCurrencyNote('Unknown')).toMatch(/US dollars only for now\. The file leaves this finding’s currency blank/)
    expect(recoveryCurrencyNote('usd')).toBeNull()
  })

  it('before import: the file is told which of its rows cannot be requested, counted over that file', () => {
    const { parsed } = findingsOf([
      'vendor,invoice_number,payment_date,amount_paid,invoice_amount,currency',
      'Acme Test Supply,A-100,2025-03-15,250.00,250.00,USD',
      'Euro Test GmbH,E-1,2025-03-17,300.00,300.00,EUR',
      'Euro Test GmbH,E-1,2025-03-27,300.00,300.00,EUR',
      'Pound Test Ltd,P-1,2025-03-27,10.00,10.00,GBP',
      'Blankline Parts,B-7,2025-03-16,100.00,100.00,',
    ])
    expect(recoveryCurrencyNotice(parsed.records)).toBe(
      'Recovery requests work in US dollars only for now. 2 rows in EUR and 1 in GBP can be reviewed but not requested. 1 row with a blank currency can be requested only after you confirm, in its evidence, that it was paid in US dollars.',
    )
  })

  it('before import: an all-USD file, and a file with no currency column, get no notice', () => {
    expect(recoveryCurrencyNotice(findingsOf(['vendor,invoice_number,payment_date,amount_paid,currency', 'Acme,A-1,2025-03-15,250.00,USD']).parsed.records)).toBeNull()
    expect(recoveryCurrencyNotice(findingsOf(['vendor,invoice_number,payment_date,amount_paid', 'Acme,A-1,2025-03-15,250.00']).parsed.records)).toBeNull()
  })
})

describe('Q31: payments with no invoice reference are a stated coverage limit, not a finding', () => {
  // The Q31 shape: two same-day charges of one price, every month, with no reference at all. Quiet by design (the
  // routine-price guard); the guard and its characterisation test (detection.sameDaySeries.test.ts) are unchanged.
  const q31 = ['vendor,payment_date,amount_paid', ...['01', '02', '03', '04', '05'].flatMap((m) => [`Routine Fuel Test,2025-${m}-10,45`, `Routine Fuel Test,2025-${m}-10,45`])]

  it('the rule is unchanged: no finding and nothing flagged', () => {
    const { result } = findingsOf(q31)
    expect(result.findings).toEqual([])
    expect(result.reviewTotal).toBe(0)
    expect(result.recoverableTotal).toBe(0)
  })

  it('the note counts the rows, names the limit, and neither calls them duplicates nor offers money back', () => {
    const note = missingReferenceNote(10)
    expect(note).toBe('10 payments have no usable invoice reference. They are compared on vendor, amount and date only, and repeat payments of one routine price are not paired, so a double charge among them may not be flagged.')
    expect(note).not.toMatch(/duplicate|recover|owed|refund/i)
    expect(missingReferenceNote(1)).toMatch(/^1 payment has no usable invoice reference\./)
  })

  it('the import dialog says the same thing for the file it is reading', () => {
    const { parsed } = findingsOf(['vendor,invoice_number,payment_date,amount_paid', 'Acme,A-1,2025-03-15,250.00', ...q31.slice(1).map((l) => l.replace('Routine Fuel Test,', 'Routine Fuel Test,,'))])
    const labels = assessRecordReadiness(parsed.records, 0, ['vendor', 'invoice_number', 'payment_date', 'amount_paid']).weakerChecks.map((c) => c.label)
    expect(labels).toContain(missingReferenceNote(10))
  })
})
