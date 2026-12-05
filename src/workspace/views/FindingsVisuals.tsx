import { useState } from 'react'
import type { Finding, FindingType } from '@/types'
import { plural } from '@/lib/format'
import { FINDING_CATEGORY_LABEL, type FindingCategory } from '../findingsExport'
import type { StripItem } from './AuditCharts'

/** Short codes a ledger clerk would mark a row with; same codes as the Overview tape. */
export const FINDING_CODE: Record<FindingType, string> = {
  exact_duplicate: 'DUP',
  near_duplicate: 'NEAR',
  overpayment: 'OVER',
  unclaimed_discount: 'DISC',
  missed_discount: 'DISC',
  bank_account_change: 'BANK',
  amount_outlier: 'OUTL',
  shared_invoice_number: 'INV#',
}

/** The latest payment date a finding points at, or 0 when none of its rows has one. */
export const latestPayment = (f: Finding) => Math.max(0, ...f.relatedRecords.map((r) => r.paymentDate.getTime()).filter(Number.isFinite))

export interface PlotItem extends StripItem {
  code: string
  /** Latest payment time in ms; 0 when undated. */
  at: number
}

export interface PlotPoint extends PlotItem {
  /** Percent from the left. */
  x: number
  /** Percent from the bottom on a log scale; null for locked findings, which sit in their own lane. */
  y: number | null
}

const KINDS: FindingCategory[] = ['recoverable', 'review', 'security', 'opportunity']
const dotDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const axisDate = new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit' })

/** Dated findings placed by payment date (x) and amount (y, log scale so a $90 and a $90k finding both read). */
export function plotFindings(items: PlotItem[]) {
  const dated = items.filter((i) => i.at > 0)
  const amounts = dated.filter((i) => !i.locked).map((i) => Math.max(i.amount, 1))
  const lo = amounts.length ? Math.log10(Math.min(...amounts)) : 0
  const hi = amounts.length ? Math.log10(Math.max(...amounts)) : 0
  const first = dated.length ? Math.min(...dated.map((i) => i.at)) : 0
  const last = dated.length ? Math.max(...dated.map((i) => i.at)) : 0
  const points: PlotPoint[] = dated.map((i) => ({
    ...i,
    x: last > first ? 4 + ((i.at - first) / (last - first)) * 92 : 50,
    // A locked finding's amount is not shown, so its height must not give it away either.
    y: i.locked ? null : hi > lo ? 8 + ((Math.log10(Math.max(i.amount, 1)) - lo) / (hi - lo)) * 84 : 50,
  }))
  return { points, undated: items.length - dated.length, first, last, min: amounts.length ? 10 ** lo : 0, max: amounts.length ? 10 ** hi : 0 }
}

/** Findings on a timeline: when the money left, how much, coloured by kind. */
export function FindingsTimeline({ items, money, headline, onOpen }: { items: PlotItem[]; money: (item: PlotItem) => string; headline: (value: number) => string; onOpen: (item: PlotItem) => void }) {
  const [hover, setHover] = useState<PlotPoint | null>(null)
  const { points, undated, first, last, min, max } = plotFindings(items)
  if (!points.length) return null
  const lead = points.filter((p) => !p.locked).reduce<PlotPoint | null>((best, p) => (!best || p.amount > best.amount ? p : best), null)
  const shown = hover ?? lead
  const hasLocked = points.some((p) => p.locked)
  const mid = Math.sqrt(min * max)
  return (
    <section className="wk-panelcard wk-ftime" aria-labelledby="fd-time">
      <div className="wk-panelcard-head">
        <div>
          <h2 id="fd-time">When the money left</h2>
          <p>{points.length} {plural(points.length, 'finding')} by payment date and amount{undated ? ` · ${undated} without a date` : ''}</p>
        </div>
        <p className="wk-ftime-readout" aria-live="polite">
          {shown && !shown.locked ? <>
            <span>{dotDate.format(shown.at)}{shown === lead && !hover ? ' · largest' : ''}</span>
            <b>{money(shown)}</b>
            <small><i data-kind={shown.kind}>{shown.code}</i>{shown.vendor}</small>
          </> : <><span>{shown ? dotDate.format(shown.at) : ''}</span><b>Locked</b><small>Part of Growth and Flat</small></>}
        </p>
      </div>
      <div className="wk-panelcard-body">
        <div className="wk-ftime-frame">
          <div className="wk-ftime-y" aria-hidden="true">
            <span style={{ bottom: '92%' }}>{headline(max)}</span>
            {max > min * 4 ? <span style={{ bottom: '50%' }}>{headline(mid)}</span> : null}
            <span style={{ bottom: '8%' }}>{headline(min)}</span>
          </div>
          <div className="wk-ftime-plot" data-locked-lane={hasLocked || undefined} onMouseLeave={() => setHover(null)} role="img" aria-label={`${points.length} findings plotted from ${dotDate.format(first)} to ${dotDate.format(last)}`}>
            {[8, 50, 92].map((y) => <i key={y} className="wk-ftime-grid" style={{ bottom: `${y}%` }} />)}
            {points.map((p) => (
              <button
                key={p.id}
                type="button"
                className="wk-ftime-dot"
                data-kind={p.kind}
                data-locked={p.locked || undefined}
                data-active={shown === p || undefined}
                style={{ left: `${p.x}%`, bottom: p.y === null ? undefined : `${p.y}%` }}
                onMouseEnter={() => setHover(p)}
                onFocus={() => setHover(p)}
                onBlur={() => setHover(null)}
                onClick={() => onOpen(p)}
                aria-label={p.locked ? `${p.label}, part of Growth and Flat` : `${p.vendor}, ${p.label}, ${money(p)}, paid ${dotDate.format(p.at)}`}
              />
            ))}
          </div>
        </div>
        <div className="wk-ftime-x" aria-hidden="true"><span>{axisDate.format(first)}</span>{last > first ? <span>{axisDate.format(last)}</span> : null}</div>
      </div>
    </section>
  )
}

export interface KindRow {
  kind: FindingCategory
  count: number
  /** Money on the unlocked findings only: a locked finding's amount stays hidden, even in a sum. */
  value: number
  locked: number
  codes: [string, number][]
}

/** Counts, money and check codes per kind of finding, biggest money first. */
export function tallyKinds(items: PlotItem[]): KindRow[] {
  return KINDS.map((kind) => {
    const of = items.filter((i) => i.kind === kind)
    const codes = new Map<string, number>()
    for (const i of of) codes.set(i.code, (codes.get(i.code) ?? 0) + 1)
    return { kind, count: of.length, value: of.filter((i) => !i.locked).reduce((s, i) => s + i.amount, 0), locked: of.filter((i) => i.locked).length, codes: [...codes].sort((a, b) => b[1] - a[1]) }
  }).filter((k) => k.count > 0).sort((a, b) => b.value - a.value)
}

/** The narrow panel: what the shown findings add up to, by kind, as one stacked bar and a mono tally. */
export function KindTally({ items, headline }: { items: PlotItem[]; headline: (value: number) => string }) {
  // shortcut: sums every currency as one figure; a mixed-currency ledger needs one tally per currency.
  const rows = tallyKinds(items)
  const total = rows.reduce((s, k) => s + k.value, 0)
  if (!rows.length) return null
  return (
    <section className="wk-panelcard wk-ftally" aria-labelledby="fd-tally">
      <div className="wk-panelcard-head">
        <div><h2 id="fd-tally">By kind</h2><p>{items.length} shown · {headline(total)}{rows.some((k) => k.locked) ? ' unlocked' : ''}</p></div>
      </div>
      <div className="wk-panelcard-body">
        <div className="wk-ftally-bar" role="img" aria-label={rows.map((k) => `${FINDING_CATEGORY_LABEL[k.kind]} ${headline(k.value)}`).join(', ')}>
          {rows.map((k) => <i key={k.kind} data-kind={k.kind} style={{ flexGrow: Math.max(k.value, total * 0.02) }} />)}
        </div>
        <ul className="wk-ftally-list">
          {rows.map((k) => (
            <li key={k.kind}>
              <span className="wk-ftally-name"><i data-kind={k.kind} />{FINDING_CATEGORY_LABEL[k.kind]}</span>
              <b>{headline(k.value)}</b>
              <span className="wk-ftally-codes">{k.codes.map(([code, n]) => <span key={code}><em data-kind={k.kind}>{code}</em>{n}</span>)}</span>
              <small>{k.locked ? `${k.locked} locked` : `${total ? Math.round((k.value / total) * 100) : 0}%`}</small>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
