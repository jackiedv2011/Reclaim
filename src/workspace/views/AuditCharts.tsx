import { useState } from 'react'
import type { APRecord, Finding } from '@/types'
import { normalizeVendor, plural } from '@/lib/format'
import type { FindingCategory } from '../findingsExport'
import { recordExposureCurrency as currencyOf } from '../money'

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

/**
 * Money paid per calendar month in one currency (USD unless told otherwise), and how much of it sits on payments an
 * open finding points at. Rows in any other currency, or with no known currency, are left out rather than added in:
 * no bar mixes two currencies. The months still span every dated row, so a vendor's line lines up with the ledger.
 */
export function monthlyPayments(records: APRecord[], findings: Finding[], currency = 'USD'): Month[] {
  const dated = records.filter((r) => Number.isFinite(r.paymentDate.getTime()))
  if (!dated.length) return []
  const keys = dated.map((r) => monthKey(r.paymentDate))
  const first = Math.min(...keys)
  const months: Month[] = Array.from({ length: Math.max(...keys) - first + 1 }, (_, i) => ({ key: first + i, label: monthLabel.format(new Date(Math.floor((first + i) / 12), (first + i) % 12, 1)), paid: 0, flagged: 0 }))
  const counted = dated.filter((r) => currencyOf(r) === currency)
  for (const r of counted) months[monthKey(r.paymentDate) - first].paid += r.amountPaid
  const flaggedIds = new Set(findings.flatMap((f) => f.relatedRecords.map((r) => r.id)))
  for (const r of counted) if (flaggedIds.has(r.id)) months[monthKey(r.paymentDate) - first].flagged += r.amountPaid
  return months
}

/** Currencies (other than the one charted) whose payments a monthly chart leaves out, with how many rows each. */
export function leftOutOfMonthly(records: APRecord[], currency = 'USD'): Array<[string, number]> {
  const counts = new Map<string, number>()
  for (const r of records) if (Number.isFinite(r.paymentDate.getTime()) && currencyOf(r) !== currency) counts.set(currencyOf(r), (counts.get(currencyOf(r)) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}

export function MonthlyBars({ months, money, leftOut = [] }: { months: Month[]; money: (value: number) => string; leftOut?: Array<[string, number]> }) {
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
      {leftOut.length ? <p className="wk-months-note">US dollars only. Not included: {leftOut.map(([c, n]) => `${n} ${n === 1 ? 'payment' : 'payments'} in ${c === 'Unknown' ? 'an unknown currency' : c}`).join(', ')}.</p> : null}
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

/**
 * A vendor's payments per month across the ledger's span, as a small line. A vendor paid in more than one currency
 * is drawn in the currency most of its payments use; the others are left out, never added in.
 */
export function vendorSeries(records: APRecord[], vendor: string, months: Month[]): number[] {
  const key = normalizeVendor(vendor)
  const mine = records.filter((r) => normalizeVendor(r.vendor) === key && Number.isFinite(r.paymentDate.getTime()))
  const counts = new Map<string, number>()
  for (const r of mine) counts.set(currencyOf(r), (counts.get(currencyOf(r)) ?? 0) + 1)
  const main = [...counts].sort((a, b) => b[1] - a[1] || (a[0] === 'USD' ? -1 : b[0] === 'USD' ? 1 : a[0].localeCompare(b[0])))[0]?.[0]
  const values = months.map(() => 0)
  for (const r of mine) {
    const i = monthKey(r.paymentDate) - months[0].key
    if (currencyOf(r) === main && i >= 0 && i < values.length) values[i] += r.amountPaid
  }
  return values
}

export function VendorSpark({ records, vendor, months }: { records: APRecord[]; vendor: string; months: Month[] }) {
  if (months.length < 2) return null
  const values = vendorSeries(records, vendor, months)
  const max = Math.max(...values) || 1
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 80},${22 - (v / max) * 20}`).join(' ')
  return (
    <svg className="wk-spark" viewBox="0 0 80 24" aria-hidden="true">
      <polyline points={points} />
    </svg>
  )
}
