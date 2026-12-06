import { useEffect, useRef, useState } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { AlertCircle, AlertTriangle, CheckCircle2, Columns3, Download, FileText, HelpCircle, ShieldCheck, Sparkles, Upload, X } from 'lucide-react'
import { parseCsv } from '@/lib/csv'
import Papa from 'papaparse'
import { canMatchColumns, dataRows, headingsOf, readCsvTable, readingNotes, readsWithoutAsking, recognizedColumns, tableOf, type CsvTable } from '@/lib/csvMapping'
import { WorkbookError, readWorkbook, spreadsheetKind } from '@/lib/xlsx'
import { ColumnMatch, type ColumnChoices } from './ColumnMatch'
import type { ParseResult } from '@/types'
import { assessDataReadiness, assessFatalFile } from '@/audit/dataReadiness'
import { currencyIssues, recoveryCurrencyNotice } from '@/lib/currencyCheck'
import { QuickBooksImport } from './QuickBooksSource'
import type { QuickBooksFacts } from '../../../server/quickbooksFacts.ts'
import { describeQuickBooksSync, type QuickBooksSyncSummary } from '@/ledger/quickbooksSync'
import { DEMO_LEDGER_FILE } from '@/data/demoLedgerEvidence'

/** What the app knows about QuickBooks imports: when a company was last pulled, and what an import would change. */
export interface QuickBooksImportContext {
  sinceFor: (companyName: string) => number | null
  preview: (parsed: ParseResult, facts: QuickBooksFacts) => { summary: QuickBooksSyncSummary; targetName: string | null; targetId: string | null }
}
import '@/workspace/workspace.css'
import '@/workspace/reclaim.css'

const COLUMN_WORDS: Record<string, string> = {
  vendor: 'a vendor (or payee) name',
  payment_date: 'a payment date',
  amount_paid: 'the amount paid',
  invoice_number: 'an invoice number',
  invoice_date: 'an invoice date',
  invoice_amount: 'the invoice amount',
}

export interface ImportInput {
  file: File
  parsed: ParseResult
  sourceLabel: string
  mode: 'upload'
  /** Set when the file came from QuickBooks: the source facts behind its rows. */
  quickbooks?: QuickBooksFacts
}

interface ImportPanelProps {
  /** Sample data is only offered where there's no ledger yet — see AuditEntry. */
  allowSample: boolean
  animateEntry?: boolean
  autoFocusUpload?: boolean
  error: string | null
  onImport: (input: ImportInput) => void
  onRunSample?: () => void
  intro: string
  confirmLabel: string
  quickbooks?: QuickBooksImportContext
}

const REQUIRED_COLUMNS: { name: string; description: string }[] = [
  { name: 'vendor', description: 'Vendor / supplier name' },
  { name: 'invoice_number', description: 'Invoice ID as printed' },
  { name: 'invoice_date', description: 'Date on the invoice' },
  { name: 'payment_date', description: 'Date the business paid (required)' },
  { name: 'invoice_amount', description: 'Amount the invoice was for' },
  { name: 'amount_paid', description: 'Amount actually paid (required)' },
  { name: 'terms', description: 'e.g. 2/10 net 30, net 30, net 15, or blank' },
  { name: 'bank_account_last4', description: 'Last 4 digits of the vendor bank account paid to (may be blank)' },
  { name: 'category', description: 'GL category, optional' },
]

/** Well above any real SMB AP export (50k rows is ~6 MB); guards the tab against reading something enormous. */
const MAX_UPLOAD_BYTES = 50 * 1024 * 1024

interface PendingUpload {
  file: File
  parsed: ParseResult
  /** The file and the choices made about it, so the person can go back to them. Not for QuickBooks pulls. */
  table?: CsvTable
  sheets?: CsvTable[]
  choices?: ColumnChoices
  quickbooks?: QuickBooksFacts
  quickbooksPreview?: ReturnType<QuickBooksImportContext['preview']>
}

interface MatchingUpload {
  file: File
  table: CsvTable
  /** Every sheet of a workbook that could hold payments. */
  sheets: CsvTable[]
  choices: ColumnChoices | null
  notice: string | null
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Text as the file meant it: UTF-16 and UTF-8 by their marks, and older Windows exports that are neither. */
function decodeText(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes)
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes)
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
  } catch {
    // A stray bad byte in a UTF-8 file should cost one character, not turn every accent in it to nonsense.
    const text = new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes)
    const bad = text.split('\ufffd').length - 1
    const accented = (text.match(/[\u0080-\u{10ffff}]/gu) ?? []).length - bad
    return accented > bad ? text : new TextDecoder('windows-1252').decode(bytes)
  }
}

/** The workbook's sheets as tables, the likeliest to hold payments first. */
async function workbookTables(bytes: Uint8Array): Promise<CsvTable[]> {
  const sheets = await readWorkbook(bytes)
  const tables = sheets.filter((sheet) => !sheet.hidden).map((sheet) => {
    const others = sheets.filter((other) => other !== sheet).map((other) => (other.hidden ? `${other.name} (hidden)` : other.name))
    return tableOf(Papa.unparse(sheet.rows), sheet.rows, [], { name: sheet.name, others }, sheet.numbers)
  })
  const rank = (table: CsvTable) => (readsWithoutAsking(table).ask ? 0 : 1e9) + (canMatchColumns(table) ? dataRows(table).length : -1)
  return tables.map((table) => ({ table, rank: rank(table) })).sort((a, b) => b.rank - a.rank).map(({ table }) => table)
}

/** Where the reader is in an import: Choose file → Review rows → Check payments (demo simplification, 2026-12-06). */
function ImportSteps({ at }: { at: 0 | 1 }) {
  const labels = ['Choose file', 'Review rows', 'Check payments']
  return (
    <ol className="wk-steps4 wk-import-steps" aria-label="Import steps">
      {labels.map((label, i) => (
        <li key={label} data-state={i < at ? 'done' : i === at ? 'current' : 'next'} aria-current={i === at ? 'step' : undefined}>
          <span className="n" aria-hidden="true">{i < at ? '✓' : i + 1}</span>{label}
        </li>
      ))}
    </ol>
  )
}

/**
 * The one piece of UI that turns a CSV or Excel export into ledger-ready records — reused as
 * the full-page first-time entry (AuditEntry) and as a lightweight "Add
 * records" dialog for a returning user. Never gates a returning user; it
 * only ever produces an ImportInput for the caller to merge into the ledger.
 *
 * Dressed in the dashboard's primitives (reclaim.css, "launch and import"
 * section): it carries `wk` so it holds the tokens wherever it is mounted,
 * including inside a portalled `.wk-panel`, which is outside `.wk` in the DOM.
 */
export function ImportPanel({ allowSample, animateEntry = false, autoFocusUpload, error, onImport, onRunSample, intro, confirmLabel, quickbooks: quickbooksContext }: ImportPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [formatOpen, setFormatOpen] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [pending, setPending] = useState<PendingUpload | null>(null)
  const [matching, setMatching] = useState<MatchingUpload | null>(null)
  const [parseError, setParseError] = useState<string | null>(null)
  const confirmRef = useRef<HTMLHeadingElement>(null)
  // The column step can be scrolled well down; the confirm screen starts at its top.
  useEffect(() => {
    if (pending) confirmRef.current?.focus()
  }, [pending])

  const reads = useRef(0)

  async function handleFile(file: File, quickbooks?: QuickBooksFacts) {
    // A second file chosen while the first is still being read replaces it.
    const read = (reads.current += 1)
    setParseError(null)
    if (/\.(numbers|ods|xlsb)$/i.test(file.name)) {
      setParseError('That spreadsheet format can’t be read. Use File → Save As / Download → CSV or Excel (.xlsx), then upload that file.')
      return
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setParseError(`That file is ${formatFileSize(file.size)}. Reclaim reads files up to ${formatFileSize(MAX_UPLOAD_BYTES)} — split the export by date range and add each part to the same audit.`)
      return
    }
    try {
      const bytes = new Uint8Array(await file.arrayBuffer())
      let tables: CsvTable[]
      if (spreadsheetKind(bytes)) {
        tables = (await workbookTables(bytes)).filter((table, index) => index === 0 || canMatchColumns(table))
      } else {
        const text = decodeText(bytes)
        // NUL bytes mean this is not a text CSV, whatever it is named.
        if (text.slice(0, 4096).includes('\u0000')) {
          setParseError('That file isn’t a CSV or an Excel workbook. Export the ledger as CSV or .xlsx and upload that.')
          return
        }
        tables = [readCsvTable(text)]
      }
      if (reads.current !== read) return
      if (tables.length === 0) {
        setParseError('That workbook has no rows in any visible sheet.')
        return
      }
      const table = tables[0]
      const match = (notice: string | null) => setMatching({ file, table, sheets: tables, choices: null, notice })
      // QuickBooks pulls are written by Reclaim itself; there is never anything to ask about them.
      const asIs = readsWithoutAsking(table)
      if (!quickbooks && canMatchColumns(table) && (asIs.ask || table.warnings.length > 0 || tables.length > 1)) {
        match(null)
        return
      }
      const choices = quickbooks || asIs.ask ? {} : { dateOrder: asIs.dateOrder, amountStyle: asIs.amountStyle }
      const parsed = parseCsv(table, choices)
      // A QuickBooks change pull can carry no payment rows (nothing changed, or only voids); that is still an answer.
      if (parsed.records.length === 0 && !(quickbooks && parsed.skippedCount === 0)) {
        const guidance = assessFatalFile(parsed)
        if (guidance.missingRequiredColumns.length > 0) {
          // Column names in words a person would recognise from their own spreadsheet, not the parser's keys.
          const words = (columns: string[]) => columns.map((c) => COLUMN_WORDS[c] ?? c.replaceAll('_', ' '))
          const list = (items: string[]) => (items.length <= 2 ? items.join(' and ') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`)
          setParseError(
            guidance.detectedColumns.length > 0
              ? `Reclaim found ${list(words(guidance.detectedColumns))}, but not ${list(words(guidance.missingRequiredColumns))}. Add ${guidance.missingRequiredColumns.length === 1 ? 'that column' : 'those columns'} to the file and upload it again.`
              : `Reclaim couldn’t match this file’s column headings. Every payment row needs at least ${list(words(guidance.missingRequiredColumns))}. Check that this is the payments export, or start from the sample CSV.`
          )
        } else {
          const first = parsed.rowResults?.find((row) => row.status === 'rejected')
          const why = `Reclaim recognised the headings, but no row had a vendor, a payment date and an amount paid under them.${first ? ` Row ${first.rowNumber}: ${first.reason}.` : ''}`
          if (!quickbooks && canMatchColumns(table)) match(`${why} Check that each field points at the right column.`)
          else setParseError(`${why} Check the required format below.`)
        }
        return
      }
      setPending({
        file,
        parsed,
        ...(quickbooks
          ? { quickbooks, ...(quickbooksContext ? { quickbooksPreview: quickbooksContext.preview(parsed, quickbooks) } : {}) }
          : { table, sheets: tables, choices: { headerIndex: table.headerIndex, columns: recognizedColumns(headingsOf(table)), ...choices } }),
      })
    } catch (error) {
      if (reads.current !== read) return
      setParseError(error instanceof WorkbookError ? error.message : 'Could not read that file. Please upload a valid CSV or Excel (.xlsx) file.')
    }
  }

  const [demoLoading, setDemoLoading] = useState(false)
  /** Fetches the fictional demo ledger the site serves and reads it exactly as if it had been uploaded. */
  async function loadDemoLedger() {
    setParseError(null)
    setDemoLoading(true)
    try {
      const response = await fetch(`/${DEMO_LEDGER_FILE}`)
      const text = response.ok ? await response.text() : ''
      // A host that answers a missing file with the app's own page must not be read as a ledger.
      if (!text.trimStart().toLowerCase().startsWith('vendor,')) throw new Error('demo ledger missing')
      await handleFile(new File([text], DEMO_LEDGER_FILE, { type: 'text/csv' }))
    } catch {
      setParseError('The demo ledger couldn’t be loaded. Check the connection and try again.')
    } finally {
      setDemoLoading(false)
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ''
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  if (matching) {
    return (
      <>
      <ImportSteps at={1} />
      <ColumnMatch
        key={`${reads.current}-${matching.table.sheet?.name ?? ''}`}
        table={matching.table}
        sheets={matching.sheets.flatMap((table) => table.sheet?.name ?? [])}
        onSheet={(name) => setMatching({ ...matching, table: matching.sheets.find((table) => table.sheet?.name === name) ?? matching.table, choices: null, notice: null })}
        filename={matching.file.name}
        initial={matching.choices}
        notice={matching.notice}
        onCancel={() => setMatching(null)}
        onDone={(parsed, choices) => {
          setMatching(null)
          setPending({ file: matching.file, parsed, table: matching.table, sheets: matching.sheets, choices })
        }}
      />
      </>
    )
  }

  if (pending) {
    const { table, choices, sheets = table ? [table] : [] } = pending
    const notes = readingNotes(pending.parsed.reading)
    const readiness = assessDataReadiness(pending.parsed)
    // What this file's currencies mean before it is added: the same notes Home shows afterwards, plus where recovery
    // requests stop (USD only, QA Q8). Counted over this file only.
    const recoveryNotice = recoveryCurrencyNotice(pending.parsed.records)
    const fileCurrencyNotes = [...currencyIssues(pending.parsed.records).map((issue) => issue.message), ...(recoveryNotice ? [recoveryNotice] : [])]
    const recordCount = pending.parsed.records.length
    const vendorCount = new Set(pending.parsed.records.map((r) => r.vendor)).size
    const skipped = pending.parsed.skippedCount
    return (
      <div className="wk wk-import" data-state="confirmed">
        <h2 className="wk-sr" ref={confirmRef} tabIndex={-1}>Confirm before adding to the ledger</h2>
        <ImportSteps at={1} />
        <p className="wk-import-intro">Reclaim read this file. Review the rows, then check the payments.</p>

        <div className="wk-import-file">
          <span className="wk-import-file-icon" aria-hidden="true">
            <FileText />
          </span>
          <div className="wk-import-file-copy">
            <strong title={pending.file.name}>{pending.file.name}</strong>
            <small>{formatFileSize(pending.file.size)}</small>
          </div>
          <span className="wk-chip" data-tone="accent">Read</span>
        </div>

        <dl className="wk-import-stats" aria-live="polite">
          <div>
            <dt className="wk-label">Valid records</dt>
            <dd>{recordCount}</dd>
          </div>
          <div>
            <dt className="wk-label">Vendors</dt>
            <dd>{vendorCount}</dd>
          </div>
          {readiness.dateRangeLabel ? (
            <div data-wide>
              <dt className="wk-label">Payments dated</dt>
              <dd>{readiness.dateRangeLabel}</dd>
            </div>
          ) : null}
        </dl>

        {pending.quickbooksPreview ? (
          <div className="wk-callout" data-tone="done" role="status" data-testid="quickbooks-sync-preview">
            <CheckCircle2 aria-hidden="true" />
            <div className="wk-callout-body">
              <p>
                <strong>From QuickBooks:</strong> {describeQuickBooksSync(pending.quickbooksPreview.summary)}.
              </p>
              {pending.quickbooksPreview.targetName && pending.quickbooksPreview.summary.mode !== 'first' ? (
                <p className="wk-table-sub">Updates “{pending.quickbooksPreview.targetName}”, the audit that already has this company. Payments already reviewed keep their findings and cases.</p>
              ) : null}
            </div>
          </div>
        ) : null}

        {(pending.parsed.warnings ?? []).map((warning) => (
          <div className="wk-callout" data-tone="danger" role="alert" key={warning}>
            <AlertCircle aria-hidden="true" />
            <div className="wk-callout-body"><p>{warning}</p></div>
          </div>
        ))}

        {notes.length > 0 ? (
          <div className="wk-import-reading">
            <span className="wk-label">How Reclaim read this file</span>
            <ul>{notes.map((note) => <li key={note}>{note}</li>)}</ul>
          </div>
        ) : null}

        {table && choices ? (
          <div className="wk-import-links">
            <button type="button" className="wk-link" onClick={() => { setPending(null); setMatching({ file: pending.file, table, sheets, choices, notice: null }) }}>
              <Columns3 aria-hidden="true" />
              Check the column matches
            </button>
          </div>
        ) : null}

        {skipped > 0 && (
          <div className="wk-callout" data-tone="warn">
            <AlertTriangle aria-hidden="true" />
            <div className="wk-callout-body">
              <p>
                {skipped} row{skipped === 1 ? '' : 's'} {skipped === 1 ? 'needs' : 'need'} attention and will be skipped
              </p>
              {/* Which rows, and why, so the file can be fixed rather than guessed at. */}
              <ul className="wk-skipped-rows">
                {(pending.parsed.rowResults ?? []).filter((row) => row.status === 'rejected').slice(0, 6).map((row) => (
                  <li key={row.rowNumber}>Row {row.rowNumber}: {row.reason}</li>
                ))}
                {skipped > 6 ? <li>…and {skipped - 6} more</li> : null}
              </ul>
            </div>
          </div>
        )}

        {readiness.weakerChecks.length > 0 && (
          <div className="wk-import-weaker">
            <span className="wk-label">Some checks will be weaker for this file</span>
            <ul>
              {readiness.weakerChecks.map((check) => (
                <li key={check.label}>{check.label}</li>
              ))}
            </ul>
          </div>
        )}

        {fileCurrencyNotes.length > 0 && (
          <div className="wk-import-weaker" data-testid="import-currency">
            <span className="wk-label">Currencies in this file</span>
            <ul>
              {fileCurrencyNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        )}

        {error ? (
          <div className="wk-alert" role="alert" data-testid="import-flag">
            <p>{error}</p>
          </div>
        ) : null}

        <div className="wk-panel-foot">
          <button type="button" className="wk-btn" data-variant="outline" onClick={() => setPending(null)}>
            <X aria-hidden="true" />
            Choose a different file
          </button>
          <button
            type="button"
            className="wk-btn"
            data-variant="primary"
            onClick={() =>
              onImport({ file: pending.file, parsed: pending.parsed, sourceLabel: pending.file.name, mode: 'upload', ...(pending.quickbooks ? { quickbooks: pending.quickbooks } : {}) })
            }
          >
            {pending.quickbooksPreview?.targetId && pending.quickbooksPreview.summary.mode !== 'first' ? 'Update the audit' : confirmLabel}
          </button>
        </div>
      </div>
    )
  }

  const shownError = error ?? parseError

  return (
    <div className="wk wk-import" data-reveal={animateEntry}>
      <h2 className="wk-sr">Add records</h2>
      <ImportSteps at={0} />
      <p className="wk-import-intro">{intro}</p>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={(e) => {
          // Moving between the zone's own children fires dragleave too; only a real exit clears it.
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsDragging(false)
        }}
        onDrop={handleDrop}
        onClick={(e) => {
          // The whole zone opens the picker. The input's own click bubbles back here, so skip it.
          if (e.target === fileInputRef.current) return
          fileInputRef.current?.click()
        }}
        className="wk-drop"
        data-dragging={isDragging}
        data-invalid={shownError ? true : undefined}
      >
        <span className="wk-drop-icon" aria-hidden="true">
          <Upload />
        </span>
        <div className="wk-drop-copy">
          <strong>{isDragging ? 'Drop the file to read it' : 'Drop a CSV or Excel file here, or choose one'}</strong>
          <span>Accepts .csv and .xlsx exports from QuickBooks, Xero, BILL, NetSuite or your own ledger</span>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.txt,.tsv,.xlsx,.xlsm"
          onChange={handleInputChange}
          aria-label="Upload a CSV ledger"
        />
        {/* A click here bubbles to the zone, which opens the picker once. */}
        <button type="button" className="wk-btn" data-variant="primary" autoFocus={autoFocusUpload}>
          <Upload aria-hidden="true" />
          Upload file
        </button>
      </div>

      <div className="wk-import-demo" data-testid="demo-ledger">
        <span>No ledger to hand? Try the fictional demo ledger: it goes through the same steps as an upload.</span>
        <button type="button" className="wk-btn" data-variant="outline" data-size="sm" onClick={() => void loadDemoLedger()} disabled={demoLoading}>
          <FileText aria-hidden="true" />
          {demoLoading ? 'Loading demo ledger…' : 'Try the demo ledger'}
        </button>
      </div>

      <QuickBooksImport onFile={(file, facts) => void handleFile(file, facts ?? undefined)} sinceFor={quickbooksContext?.sinceFor} />

      {shownError && (
        <div className="wk-callout" data-tone="danger" role="alert">
          <AlertCircle aria-hidden="true" />
          <div className="wk-callout-body">
            <p>{shownError}</p>
            <ul className="wk-callout-actions">
              <li>
                <button type="button" className="wk-link" onClick={() => setFormatOpen(true)}>
                  View required format
                </button>
              </li>
              <li>
                <a className="wk-link" href="/sample-ledger.csv" download>
                  Download sample CSV
                </a>
              </li>
            </ul>
          </div>
        </div>
      )}

      {shownError ? null : <div className="wk-import-links">
        <a className="wk-link" href="/sample-ledger.csv" download>
          <Download aria-hidden="true" />
          Download sample CSV
        </a>
        <button type="button" className="wk-link" onClick={() => setFormatOpen(true)}>
          <HelpCircle aria-hidden="true" />
          See required format
        </button>
      </div>}

      {allowSample && onRunSample && (
        <div className="wk-import-sample">
          <div className="wk-import-or">
            <hr className="wk-rule" />
            <span className="wk-label">or</span>
            <hr className="wk-rule" />
          </div>
          <button type="button" className="wk-btn" data-variant="outline" onClick={onRunSample}>
            <Sparkles aria-hidden="true" />
            See how this works with sample data
          </button>
        </div>
      )}

      <p className="wk-import-privacy">
        <ShieldCheck aria-hidden="true" />
        The checks run in your browser. With an account, the audit is saved to that account; as a guest it stays in this tab.
      </p>

      <DialogPrimitive.Root open={formatOpen} onOpenChange={setFormatOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="wk wk-overlay" />
          <DialogPrimitive.Content className="wk wk-panel wk-flow-panel" data-size="wide">
            <header className="wk-panel-head">
              <div>
                <DialogPrimitive.Title className="wk-display wk-h2">Expected columns</DialogPrimitive.Title>
                <DialogPrimitive.Description className="wk-dim">
                  Files with these headings import straight away. With any others, Reclaim shows you the columns and asks which is which. Dates can be 2026-03-04, 04/03/2026 or 4 Mar 2026. Amounts may include $ and commas.
                </DialogPrimitive.Description>
              </div>
              <DialogPrimitive.Close className="wk-panel-close" aria-label="Close">
                <X aria-hidden="true" />
              </DialogPrimitive.Close>
            </header>

            <div className="wk-table-wrap wk-format-table">
              <table className="wk-table">
                <thead>
                  <tr>
                    <th scope="col">Column</th>
                    <th scope="col">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {REQUIRED_COLUMNS.map((col) => (
                    <tr key={col.name}>
                      <td>
                        <code>{col.name}</code>
                      </td>
                      <td>{col.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  )
}
