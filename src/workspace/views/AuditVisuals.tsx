import { useState } from 'react'
import type { APRecord, Finding, FindingType } from '@/types'
import { plural } from '@/lib/format'
import { FINDING_TYPE_LABELS, FINDING_TYPE_ORDER } from '@/lib/labels'
import { runnableChecks } from '@/audit/dataReadiness'
import { categoryOf, type FindingCategory } from '../findingsExport'

/** Ledger-clerk codes, one per check so no two rows share a code. */
const CODE: Record<FindingType, string> = {
  exact_duplicate: 'DUP',
  near_duplicate: 'NEAR',
  overpayment: 'OVER',
  unclaimed_discount: 'DISC',
  missed_discount: 'MISS',
  bank_account_change: 'BANK',
  amount_outlier: 'OUTL',
  shared_invoice_number: 'INV#',
}

export interface CheckRow {
  type: FindingType
  code: string
  label: string
  ran: boolean
  found: number
  /** The kind of the findings it raised, for their color; null when it raised none. */
  kind: FindingCategory | null
}

/** Each of the eight checks: could it run on these records, and how many findings did it raise. */
export function checkMatrix(records: APRecord[], findings: Finding[]): CheckRow[] {
  const runnable = new Set(runnableChecks(records))
  return FINDING_TYPE_ORDER.map((type) => {
    const raised = findings.filter((f) => f.type === type)
    return { type, code: CODE[type], label: FINDING_TYPE_LABELS[type], ran: runnable.has(type) || raised.length > 0, found: raised.length, kind: raised.length ? categoryOf(raised[0]) : null }
  })
}

const status = (row: CheckRow) => (!row.ran ? 'could not run' : row.found ? `found ${row.found}` : 'clear')
const spanDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
const tickDate = new Intl.DateTimeFormat('en-US', { month: 'short' })

const latestPayment = (f: Finding) => Math.max(...f.relatedRecords.map((r) => r.paymentDate.getTime()).filter(Number.isFinite), 0)

/** The open audit's eight checks as a matrix, over a calendar strip of the ledger's span with each finding marked. */
export function CoverageMatrix({ records, findings }: { records: APRecord[]; findings: Finding[] }) {
  const rows = checkMatrix(records, findings)
  const [hover, setHover] = useState<FindingType | null>(null)
  const ran = rows.filter((r) => r.ran).length
  const maxFound = Math.max(...rows.map((r) => r.found), 1)
  const shown = rows.find((r) => r.type === hover) ?? rows.reduce((a, b) => (b.found > a.found ? b : a))

  const times = records.map((r) => r.paymentDate.getTime()).filter(Number.isFinite)
  const first = times.length ? Math.min(...times) : 0
  const last = times.length ? Math.max(...times) : 0
  const width = Math.max(last - first, 1)
  const at = (t: number) => `${((t - first) / width) * 100}%`
  const ticks: number[] = []
  const start = new Date(first)
  for (let m = new Date(start.getFullYear(), start.getMonth() + 1, 1); m.getTime() < last; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) ticks.push(m.getTime())
  const marks = findings.map((f) => ({ id: f.id, t: latestPayment(f), kind: categoryOf(f) })).filter((m) => m.t >= first && m.t <= last)

  return (
    <section className="wk-panelcard au-matrix" aria-labelledby="au-matrix">
      <div className="wk-panelcard-head">
        <div><h2 id="au-matrix">Check coverage</h2><p>{ran} of {rows.length} checks ran on the open audit</p></div>
        <p className="au-readout" aria-live="polite"><b data-kind={shown.kind ?? undefined} data-off={!shown.ran || undefined}>{shown.code}</b><span>{status(shown)}</span></p>
      </div>
      <div className="wk-panelcard-body">
        <ol className="au-matrix-rows" onMouseLeave={() => setHover(null)}>
          {rows.map((row) => (
            <li key={row.type} data-active={row.type === hover || undefined} onMouseEnter={() => setHover(row.type)}>
              <b data-kind={row.kind ?? undefined} data-off={!row.ran || undefined}>{row.code}</b>
              <span className="au-matrix-label">{row.label}</span>
              <span className="au-matrix-cell" data-state={!row.ran ? 'off' : row.found ? 'found' : 'clear'}>
                {row.found ? <i data-kind={row.kind ?? undefined} style={{ width: `${Math.max(8, (row.found / maxFound) * 100)}%` }} /> : null}
              </span>
              <span className="au-matrix-status">{status(row)}</span>
            </li>
          ))}
        </ol>
        {times.length ? (
          <div className="au-span">
            <div className="au-span-head"><span>Ledger span</span><time>{spanDate.format(first)}</time><span aria-hidden="true">→</span><time>{spanDate.format(last)}</time><span className="au-span-count">{marks.length} {plural(marks.length, 'flag')}</span></div>
            <div className="au-span-axis" role="img" aria-label={`Payments from ${spanDate.format(first)} to ${spanDate.format(last)}, ${marks.length} ${plural(marks.length, 'finding')} marked on their payment date`}>
              {ticks.map((t) => <span key={t} className="au-span-tick" style={{ left: at(t) }}>{tickDate.format(t)}</span>)}
              {marks.map((m) => <i key={m.id} data-kind={m.kind} style={{ left: at(m.t) }} />)}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

/** The open audit's facts as a printed tape. */
export function AuditTape({ rows, foot }: { rows: Array<[code: string, value: string]>; foot?: string }) {
  return (
    <section className="wk-panelcard wk-tape au-tape" aria-labelledby="au-tape">
      <div className="wk-tape-head"><h2 id="au-tape">Open audit</h2><span>tape</span></div>
      <dl>
        {rows.map(([code, value]) => (
          <div key={code}><dt>{code}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      {foot ? <p className="wk-tape-foot">{foot}</p> : null}
    </section>
  )
}

/** A tiny bar of one audit's flagged money against the largest audit's. */
export function FlagBar({ value, max, label }: { value: number; max: number; label: string }) {
  if (max <= 0) return null
  return (
    <span className="au-flagbar" title={`${label} flagged`}>
      <span aria-hidden="true"><i style={{ width: `${Math.max(value > 0 ? 4 : 0, (value / max) * 100)}%` }} /></span>
      <span>{label} flagged</span>
    </span>
  )
}
