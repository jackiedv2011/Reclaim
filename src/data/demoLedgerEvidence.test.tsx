import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { parseCsv } from '@/lib/csv'
import { mergeImport } from '@/ledger/store'
import { evaluateEligibility, type RecoveryEvidence } from '@/recovery/eligibility'
import { EvidencePanel } from '@/workspace/views/EvidencePanel'
import { DEMO_LEDGER_FILE, getDemoLedgerEvidence } from './demoLedgerEvidence'

const header = 'vendor,invoice_number,invoice_date,payment_date,invoice_amount,amount_paid,currency,terms,bank_account_last4,transaction_id,supplier_id,company,source_account,transaction_type,category'
const row = (vendor: string, invoice: string, invoiceDate: string, paid: string, billAmount: string, amountPaid: string, bank: string, txn: string, supplier: string, company = 'Cedar Bend Cafe') =>
  [vendor, invoice, invoiceDate, paid, billAmount, amountPaid, 'USD', 'net 30', bank, txn, supplier, company, 'Operating-Checking', 'bill_payment', 'Supplies'].join(',')

function demoCsv(company?: string) {
  return [
    header,
    row('Pine Hollow Produce', 'PH-5108', '2026-08-01', '2026-08-25', '3305.00', '3305.00', '2231', 'TXN-0825-01', 'V-210', company),
    row('Pine Hollow Produce', 'PH-5120', '2026-09-01', '2026-09-04', '3450.00', '3450.00', '2231', 'TXN-0904-01', 'V-210', company),
    row('Pine Hollow Produce', 'PH-5120', '2026-09-01', '2026-09-12', '3450.00', '3450.00', '2231', 'TXN-0912-02', 'V-210', company),
    row('Harbor Label Co.', 'HL-7715', '2026-08-05', '2026-08-29', '1240.00', '1240.00', '5518', 'TXN-0829-01', 'V-221', company),
    row('Harbor Label Co.', 'HL-7731', '2026-09-07', '2026-09-30', '1200.00', '1380.00', '5518', 'TXN-0930-01', 'V-221', company),
  ].join('\n')
}

function load(sourceLabel: string, csv = demoCsv()) {
  const env = mergeImport(null, { sourceLabel, mode: 'upload', parsed: parseCsv(csv) })
  const duplicate = env.result.findings.find((f) => f.type === 'exact_duplicate')!
  const overpayment = env.result.findings.find((f) => f.type === 'overpayment')!
  return { env, duplicate, overpayment }
}

/** As the panel does on save: a named person, now. */
const saved = (evidence: RecoveryEvidence): RecoveryEvidence => {
  const stamp = { confirmedBy: 'Demo reviewer', confirmedAt: 1 }
  return {
    ...evidence,
    entity: { ...evidence.entity!, ...stamp },
    supplier: { ...evidence.supplier!, ...stamp },
    obligation: { ...evidence.obligation, ...stamp },
    payments: evidence.payments.map((p) => ({ ...p, ...stamp })),
    checks: Object.fromEntries(Object.entries(evidence.checks).map(([k, v]) => [k, { ...v!, ...stamp }])),
  }
}

describe('demo ledger evidence', () => {
  it('fills the duplicate and the overpayment from the demo file so the unchanged gate passes once saved', () => {
    const { env, duplicate, overpayment } = load(DEMO_LEDGER_FILE)
    for (const finding of [duplicate, overpayment]) {
      const evidence = getDemoLedgerEvidence(finding, env.imports)
      expect(evidence).toBeDefined()
      // Unsaved answers carry no confirmer, so they do not count yet.
      expect(evaluateEligibility(finding, evidence, env.result.findings).eligible).toBe(false)
      expect(evaluateEligibility(finding, saved(evidence!), env.result.findings).eligible).toBe(true)
    }
    expect(evaluateEligibility(duplicate, saved(getDemoLedgerEvidence(duplicate, env.imports)!), env.result.findings).potentialAmountMinor).toBe(345000)
    expect(evaluateEligibility(overpayment, saved(getDemoLedgerEvidence(overpayment, env.imports)!), env.result.findings).potentialAmountMinor).toBe(18000)
  })

  it('accepts the name a browser gives a second download', () => {
    const { env, duplicate } = load('Reclaim_Demo_Ledger_Recovery_Case (1).csv')
    expect(getDemoLedgerEvidence(duplicate, env.imports)).toBeDefined()
  })

  it('offers nothing for any other file name, or for different rows under the demo name', () => {
    const renamed = load('payments.csv')
    expect(getDemoLedgerEvidence(renamed.duplicate, renamed.env.imports)).toBeUndefined()
    expect(getDemoLedgerEvidence(renamed.overpayment, renamed.env.imports)).toBeUndefined()
    const otherCompany = load(DEMO_LEDGER_FILE, demoCsv('Another Company LLC'))
    expect(getDemoLedgerEvidence(otherCompany.duplicate, otherCompany.env.imports)).toBeUndefined()
    const otherAmounts = load(DEMO_LEDGER_FILE, demoCsv().replaceAll('3450.00', '3460.00'))
    expect(getDemoLedgerEvidence(otherAmounts.duplicate, otherAmounts.env.imports)).toBeUndefined()
  })

  it('shows the button only on a demo case, and filling it leaves nothing still needed', () => {
    const { env, duplicate } = load(DEMO_LEDGER_FILE)
    const onSave = vi.fn()
    render(<EvidencePanel finding={duplicate} findings={env.result.findings} imports={env.imports} onSave={onSave} />)
    expect(screen.getByTestId('missing-answers')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Fill demo evidence' }))
    expect(screen.queryByTestId('missing-answers')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Save evidence' }))
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(evaluateEligibility(duplicate, onSave.mock.calls[0]![0], env.result.findings).eligible).toBe(true)
  })

  it('has no button on an ordinary upload', () => {
    const { env, duplicate } = load('payments.csv')
    render(<EvidencePanel finding={duplicate} findings={env.result.findings} imports={env.imports} onSave={() => {}} />)
    expect(screen.queryByRole('button', { name: 'Fill demo evidence' })).toBeNull()
  })
})
