import type { ImportBatch } from '@/ledger/store'
import { evidenceChecksFor, type RecoveryEvidence } from '@/recovery/eligibility'
import type { APRecord, Finding } from '@/types'

/**
 * A fictional evidence packet for the demo ledger file
 * Reclaim_Demo_Ledger_Recovery_Case.csv (Cedar Bend Cafe), so a demo can walk a
 * finding to a recovery without typing every answer.
 *
 * It is offered only when every row of the finding came from a file with that
 * name AND matches the file's fictional rows exactly: company, vendor, supplier
 * ID, bill, transaction IDs and amounts. Any other ledger, including a real one
 * renamed to the demo's file name, gets nothing. The packet only fills the form:
 * the person still saves it, and the evidence gate is unchanged.
 */
export const DEMO_LEDGER_FILE = 'Reclaim_Demo_Ledger_Recovery_Case.csv'
const DEMO_FILE_NAME = /^Reclaim_Demo_Ledger_Recovery_Case( \(\d+\))?\.csv$/i
const DEMO_COMPANY = 'Cedar Bend Cafe'

interface DemoCase {
  type: Finding['type']
  vendor: string
  supplierId: string
  invoice: string
  billAmount: number
  /** Transaction ID → amount paid. */
  payments: Record<string, number>
  contactEmail: string
}

const DEMO_CASES: DemoCase[] = [
  {
    type: 'exact_duplicate', vendor: 'Pine Hollow Produce', supplierId: 'V-210', invoice: 'PH-5120', billAmount: 3450,
    payments: { 'TXN-0904-01': 3450, 'TXN-0912-02': 3450 }, contactEmail: 'billing@pine-hollow-produce.test',
  },
  {
    type: 'overpayment', vendor: 'Harbor Label Co.', supplierId: 'V-221', invoice: 'HL-7731', billAmount: 1200,
    payments: { 'TXN-0930-01': 1380 }, contactEmail: 'billing@harbor-label.test',
  },
]

const sameMoney = (a: number | null | undefined, b: number) => a !== null && a !== undefined && Math.round(a * 100) === Math.round(b * 100)

function fromDemoFile(record: APRecord, imports: ImportBatch[]): boolean {
  const batch = imports.find((entry) => entry.id === record.source?.batchId)
  return Boolean(batch && batch.mode === 'upload' && DEMO_FILE_NAME.test(batch.sourceLabel.trim()))
}

/** The demo case this finding is, or nothing when any row differs from the demo file. */
export function matchDemoCase(finding: Finding, imports: ImportBatch[]): DemoCase | undefined {
  const rows = finding.relatedRecords
  const demo = DEMO_CASES.find((entry) => entry.type === finding.type)
  if (!demo || rows.length !== Object.keys(demo.payments).length) return undefined
  const seen = new Set<string>()
  for (const row of rows) {
    const txn = row.externalTransactionId?.trim() ?? ''
    if (
      !fromDemoFile(row, imports) ||
      row.company?.trim() !== DEMO_COMPANY ||
      row.vendor.trim() !== demo.vendor ||
      row.stableSupplierId?.trim() !== demo.supplierId ||
      row.invoiceNumber?.trim() !== demo.invoice ||
      !sameMoney(row.invoiceAmount, demo.billAmount) ||
      !(txn in demo.payments) || !sameMoney(row.amountPaid, demo.payments[txn]!) ||
      (row.currency ?? 'USD').toUpperCase() !== 'USD' ||
      seen.has(txn)
    ) return undefined
    seen.add(txn)
  }
  return demo
}

/** The filled-in answers for a demo case. Confirmer and time are stamped when the person saves. */
export function getDemoLedgerEvidence(finding: Finding, imports: ImportBatch[]): RecoveryEvidence | undefined {
  const demo = matchDemoCase(finding, imports)
  if (!demo) return undefined
  const stamp = { confirmedBy: '', confirmedAt: 0 }
  const source = `Demo file ${DEMO_LEDGER_FILE}`
  return {
    entity: { ...stamp, entityId: DEMO_COMPANY, reference: `${source}, company column` },
    supplier: {
      ...stamp, supplierId: demo.supplierId, reference: `Demo supplier record ${demo.supplierId}`,
      contact: { email: demo.contactEmail, source: 'supplier_record', reference: `Demo supplier record ${demo.supplierId}` },
    },
    obligation: { ...stamp, obligationId: demo.invoice, reference: `Demo bill ${demo.invoice}`, amountMinor: Math.round(demo.billAmount * 100), currency: 'USD' },
    payments: finding.relatedRecords.map((record) => {
      const txn = record.externalTransactionId!.trim()
      return {
        ...stamp, recordId: record.id, paymentId: txn, reference: `Demo bank statement line ${txn}`,
        amountMinor: Math.round(record.amountPaid * 100), currency: 'USD', settled: true, obligationId: demo.invoice,
      }
    }),
    priorReturns: [],
    checks: Object.fromEntries(evidenceChecksFor(finding.type).map(([key]) => [key, { ...stamp, reference: `Demo bill, bank statement and vendor records for ${demo.invoice}`, confirmed: true }])),
    contradictions: [],
    notes: `Fictional demo evidence for ${DEMO_LEDGER_FILE}. Not real records.`,
  }
}

/** Finding types the evidence form can walk to a recovery (the rest are reviewed, not claimed). */
const SAMPLE_CLAIMABLE: ReadonlySet<Finding['type']> = new Set(['exact_duplicate', 'near_duplicate', 'overpayment'])

function fromSampleLedger(record: APRecord, imports: ImportBatch[]): boolean {
  const batch = imports.find((entry) => entry.id === record.source?.batchId)
  return Boolean(batch && batch.mode === 'sample')
}

/**
 * The same kind of fictional packet for Reclaim's built-in sample ledger (the "Run a free audit" data). Its payments are
 * invented, so there is no bank statement or bill anyone could look up: without this, a person trying the sample stops
 * at twenty questions about records that don't exist. Offered only when every row of the finding came from the sample
 * import (batch mode 'sample', which an upload can never have). It only fills the form; the person still saves it and
 * the evidence gate is unchanged.
 */
export function getSampleLedgerEvidence(finding: Finding, imports: ImportBatch[]): RecoveryEvidence | undefined {
  const rows = finding.relatedRecords
  if (!SAMPLE_CLAIMABLE.has(finding.type) || rows.length === 0 || !rows.every((row) => fromSampleLedger(row, imports))) return undefined
  if (rows.some((row) => (row.currency ?? 'USD').toUpperCase() !== 'USD')) return undefined
  const first = rows[0]!
  const invoice = first.invoiceNumber?.trim() || `SAMPLE-BILL-${first.id}`
  const billAmount = finding.type === 'overpayment' ? first.invoiceAmount : (first.invoiceAmount ?? first.amountPaid)
  if (billAmount === null || billAmount === undefined) return undefined
  const supplierId = first.stableSupplierId?.trim() || `SAMPLE-${first.vendor.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toUpperCase()}`
  const company = first.company?.trim() || 'Sample company'
  const stamp = { confirmedBy: '', confirmedAt: 0 }
  const source = 'Reclaim sample ledger'
  return {
    entity: { ...stamp, entityId: company, reference: `${source}, company` },
    supplier: {
      ...stamp, supplierId, reference: `Sample supplier record ${supplierId}`,
      contact: { email: `billing@${supplierId.toLowerCase()}.example`, source: 'supplier_record', reference: `Sample supplier record ${supplierId}` },
    },
    obligation: { ...stamp, obligationId: invoice, reference: `Sample bill ${invoice}`, amountMinor: Math.round(billAmount * 100), currency: 'USD' },
    payments: rows.map((record) => {
      const txn = record.externalTransactionId?.trim() || `SAMPLE-PAY-${record.id}`
      return {
        ...stamp, recordId: record.id, paymentId: txn, reference: `Sample bank statement line ${txn}`,
        amountMinor: Math.round(record.amountPaid * 100), currency: 'USD', settled: true, obligationId: invoice,
      }
    }),
    priorReturns: [],
    checks: Object.fromEntries(evidenceChecksFor(finding.type).map(([key]) => [key, { ...stamp, reference: `Sample bill, bank statement and vendor records for ${invoice}`, confirmed: true }])),
    contradictions: [],
    notes: 'Fictional sample evidence for Reclaim’s sample ledger. Not real records.',
  }
}
