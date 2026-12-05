import { useState } from 'react'
import type { APRecord, Finding } from '@/types'
import { normalizeVendor, plural } from '@/lib/format'
import type { FindingCategory } from '../findingsExport'

const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' })
const monthKey = (d: Date) => d.getFullYear() * 12 + d.getMonth()

export interface StripItem {
  id: string
  vendor: string
  label: string
  amount: number
  kind: FindingCategory
  locked: boolean
}

/** Findings as one strip, each block as wide as its money: the big ones are obvious at a glance. */
export function FindingsStrip({ items, money, onOpen }: { items: StripItem[]; money: (item: StripItem) => string; onOpen: (item: StripItem) => void }) {
  const [hover, setHover] = useState<StripItem | null>(null)
  const total = items.reduce((sum, i) => sum + i.amount, 0)
  if (!items.length || !total) return null
  const lead = items.filter((i) => !i.locked).reduce<StripItem | null>((best, i) => (!best || i.amount > best.amount ? i : best), null)
  const shown = hover ?? lead
  return (
    <div className="wk-strip">
      <div className="wk-strip-head">
        <span>{items.length} {plural(items.length, 'finding')}, sized by money</span>
        {shown && !shown.locked ? <span className="wk-strip-readout"><i data-kind={shown.kind} />{shown.vendor} · {shown.label} · <b>{money(shown)}</b>{shown === lead && !hover ? ' · largest' : ''}</span> : <span className="wk-strip-readout">Part of Growth and Flat</span>}
      </div>
      <div className="wk-strip-bar" onMouseLeave={() => setHover(null)}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            data-kind={item.kind}
            data-locked={item.locked || undefined}
            style={{ flexGrow: Math.max(item.amount, total * 0.006) }}
            onMouseEnter={() => setHover(item)}
            onFocus={() => setHover(item)}
            onClick={() => onOpen(item)}
            aria-label={item.locked ? `${item.label}, part of Growth and Flat` : `${item.vendor}, ${item.label}, ${money(item)}`}
          />
        ))}
      </div>
    </div>
  )
}

export interface Month {
  key: number
  label: string
  paid: number
  flagged: number
}

/** Money paid per calendar month, and how much of it sits on payments an open finding points at. */
export function monthlyPayments(records: APRecord[], findings: Finding[]): Month[] {
  // shortcut: sums every row as one currency; a mixed-currency ledger needs one series per currency.
  const dated = records.filter((r) => Number.isFinite(r.paymentDate.getTime()))
  if (!dated.length) return []
  const keys = dated.map((r) => monthKey(r.paymentDate))
  const first = Math.min(...keys)
  const months: Month[] = Array.from({ length: Math.max(...keys) - first + 1 }, (_, i) => ({ key: first + i, label: monthLabel.format(new Date(Math.floor((first + i) / 12), (first + i) % 12, 1)), paid: 0, flagged: 0 }))
  for (const r of dated) months[monthKey(r.paymentDate) - first].paid += r.amountPaid
  const flaggedIds = new Set(findings.flatMap((f) => f.relatedRecords.map((r) => r.id)))
  for (const r of dated) if (flaggedIds.has(r.id)) months[monthKey(r.paymentDate) - first].flagged += r.amountPaid
  return months
}

export function MonthlyBars({ months, money }: { months: Month[]; money: (value: number) => string }) {
  const [hover, setHover] = useState<Month | null>(null)
  if (months.length < 2) return null
  const max = Math.max(...months.map((m) => m.paid)) || 1
  const busiest = months.reduce((a, b) => (b.paid > a.paid ? b : a))
  const shown = hover ?? busiest
  return (
    <div className="wk-card-flat wk-months">
      <div className="wk-months-head">
        <div>
          <span className="wk-label">Paid each month</span>
          <p>{hover ? shown.label : `Busiest: ${shown.label}`} · <b>{money(shown.paid)}</b> paid · <b data-kind="review">{money(shown.flagged)}</b> on flagged payments</p>
        </div>
        <ul className="wk-pchart-legend"><li><i data-kind="paid" />Paid</li><li><i data-kind="review" />On flagged payments</li></ul>
      </div>
      <div className="wk-months-plot" onMouseLeave={() => setHover(null)}>
        {months.map((m) => (
          <button key={m.key} type="button" className="wk-months-col" data-active={shown === m || undefined} onMouseEnter={() => setHover(m)} onFocus={() => setHover(m)} aria-label={`${m.label}: ${money(m.paid)} paid, ${money(m.flagged)} on flagged payments`}>
            <span className="wk-months-bar" style={{ height: `${(m.paid / max) * 100}%` }}>
              <i style={{ height: m.paid ? `${(m.flagged / m.paid) * 100}%` : 0 }} />
            </span>
            <small>{m.label}</small>
          </button>
        ))}
      </div>
    </div>
  )
}

/** A vendor's payments per month across the ledger's span, as a small line. */
export function VendorSpark({ records, vendor, months }: { records: APRecord[]; vendor: string; months: Month[] }) {
  if (months.length < 2) return null
  const key = normalizeVendor(vendor)
  const values = months.map(() => 0)
  for (const r of records) if (normalizeVendor(r.vendor) === key && Number.isFinite(r.paymentDate.getTime())) values[monthKey(r.paymentDate) - months[0].key] += r.amountPaid
  const max = Math.max(...values) || 1
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 80},${22 - (v / max) * 20}`).join(' ')
  return (
    <svg className="wk-spark" viewBox="0 0 80 24" aria-hidden="true">
      <polyline points={points} />
    </svg>
  )
}
