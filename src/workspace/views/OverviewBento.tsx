import { useState } from 'react'
import type { APRecord, Finding, FindingType } from '@/types'
import { plural } from '@/lib/format'
import { categoryOf, type FindingCategory } from '../findingsExport'

const DAY = 24 * 60 * 60 * 1000
const tapeDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit' })
const dayDate = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })

/** Short codes for the tape, the way a ledger clerk would mark a row. */
const CODE: Record<FindingType, string> = {
  exact_duplicate: 'DUP',
  near_duplicate: 'NEAR',
  overpayment: 'OVER',
  unclaimed_discount: 'DISC',
  missed_discount: 'DISC',
  bank_account_change: 'BANK',
  amount_outlier: 'OUTL',
  shared_invoice_number: 'INV#',
}

const latestPayment = (f: Finding) => Math.max(...f.relatedRecords.map((r) => r.paymentDate.getTime()).filter(Number.isFinite), 0)

/** Open findings as a printed tape: date, vendor, code, amount, biggest first. */
export function FlagTape({ findings, visible, money, onOpenCase }: { findings: Finding[]; visible: Set<string>; money: (f: Finding) => string; onOpenCase: (id: string) => void }) {
  const rows = findings.filter((f) => visible.has(f.id)).sort((a, b) => b.dollarImpact - a.dollarImpact).slice(0, 8)
  if (!rows.length) return null
  return (
    <section className="wk-panelcard wk-tape" aria-labelledby="ov-tape">
      <div className="wk-tape-head">
        <h2 id="ov-tape">Flag tape</h2>
        <span>{findings.length} open</span>
      </div>
      <ol>
        {rows.map((f) => {
          const at = latestPayment(f)
          return (
            <li key={f.id}>
              <button type="button" onClick={() => onOpenCase(f.id)} aria-label={`${f.vendor}, ${f.title}, ${money(f)}`}>
                <time>{at ? tapeDate.format(at) : '—'}</time>
                <span className="wk-tape-vendor">{f.vendor}</span>
                <b data-kind={categoryOf(f)}>{CODE[f.type]}</b>
                <span className="wk-tape-amt">{money(f)}</span>
              </button>
            </li>
          )
        })}
      </ol>
      {findings.length > rows.length ? <p className="wk-tape-foot">+ {findings.length - rows.length} more in Findings</p> : null}
    </section>
  )
}

const KIND_LABEL: Record<FindingCategory, string> = { recoverable: 'Possible recovery', review: 'Needs review', security: 'Security', opportunity: 'Future savings' }

/** Where the open money sits, by kind of finding. */
export function KindDonut({ findings, money }: { findings: Finding[]; money: (value: number) => string }) {
  const [hover, setHover] = useState<FindingCategory | null>(null)
  const kinds = (['review', 'security', 'opportunity', 'recoverable'] as FindingCategory[])
    .map((kind) => ({ kind, value: findings.filter((f) => categoryOf(f) === kind).reduce((s, f) => s + f.dollarImpact, 0), count: findings.filter((f) => categoryOf(f) === kind).length }))
  const total = kinds.reduce((s, k) => s + k.value, 0)
  if (!total) return null
  const r = 52
  const c = 2 * Math.PI * r
  let offset = 0
  const shown = kinds.find((k) => k.kind === hover)
  return (
    <section className="wk-panelcard wk-donut" aria-labelledby="ov-donut">
      <div className="wk-panelcard-head"><div><h2 id="ov-donut">Where the open money sits</h2><p>By kind of finding</p></div></div>
      <div className="wk-panelcard-body wk-donut-body">
        <div className="wk-donut-chart" onMouseLeave={() => setHover(null)}>
          <svg viewBox="0 0 128 128" role="img" aria-label={kinds.map((k) => `${KIND_LABEL[k.kind]} ${money(k.value)}`).join(', ')}>
            <circle cx="64" cy="64" r={r} className="wk-donut-track" />
            {kinds.filter((k) => k.value > 0).map((k) => {
              const len = (k.value / total) * c
              const seg = <circle key={k.kind} cx="64" cy="64" r={r} data-kind={k.kind} data-dim={hover && hover !== k.kind ? '' : undefined} strokeDasharray={`${Math.max(len - 2, 1)} ${c}`} strokeDashoffset={-offset} transform="rotate(-90 64 64)" onMouseEnter={() => setHover(k.kind)} />
              offset += len
              return seg
            })}
          </svg>
          <div className="wk-donut-center">
            <strong>{money(shown ? shown.value : total)}</strong>
            <span>{shown ? KIND_LABEL[shown.kind] : 'open'}</span>
          </div>
        </div>
        <ul className="wk-donut-legend">
          {kinds.map((k) => (
            <li key={k.kind} onMouseEnter={() => setHover(k.kind)} onMouseLeave={() => setHover(null)}>
              <i data-kind={k.kind} />
              <span>{KIND_LABEL[k.kind]}<small>{k.count} {plural(k.count, 'finding')}</small></span>
              <b>{Math.round((k.value / total) * 100)}%</b>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Every day in the ledger's span as a cell: brighter for more paid, coral where a flagged payment landed. */
export function PaymentHeatmap({ records, findings, money }: { records: APRecord[]; findings: Finding[]; money: (value: number) => string }) {
  const [hover, setHover] = useState<number | null>(null)
  const dated = records.filter((r) => Number.isFinite(r.paymentDate.getTime()))
  if (!dated.length) return null
  const dayOf = (d: Date) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY)
  const first = Math.min(...dated.map((r) => dayOf(r.paymentDate)))
  const last = Math.max(...dated.map((r) => dayOf(r.paymentDate)))
  const start = first - new Date(first * DAY).getUTCDay() // back to Sunday
  const paid = new Map<number, number>()
  const count = new Map<number, number>()
  for (const r of dated) {
    const d = dayOf(r.paymentDate)
    paid.set(d, (paid.get(d) ?? 0) + r.amountPaid)
    count.set(d, (count.get(d) ?? 0) + 1)
  }
  const flaggedDays = new Set(findings.flatMap((f) => f.relatedRecords.filter((r) => Number.isFinite(r.paymentDate.getTime())).map((r) => dayOf(r.paymentDate))))
  const max = Math.max(...paid.values()) || 1
  const weeks = Math.ceil((last - start + 1) / 7)
  const level = (v: number) => (v <= 0 ? 0 : Math.min(4, Math.ceil((v / max) * 4)))
  const shown = hover ?? [...paid.entries()].reduce((a, b) => (b[1] > a[1] ? b : a))[0]
  return (
    <section className="wk-panelcard wk-heat" aria-labelledby="ov-heat">
      <div className="wk-panelcard-head">
        <div><h2 id="ov-heat">Payment days</h2><p>{paid.size} days with payments · {flaggedDays.size} with a flag</p></div>
        <p className="wk-heat-readout"><span>{dayDate.format(shown * DAY)}{hover === null ? ' · busiest' : ''}</span><b>{money(paid.get(shown) ?? 0)}</b><small>{count.get(shown) ?? 0} {plural(count.get(shown) ?? 0, 'payment')}{flaggedDays.has(shown) ? ' · flagged' : ''}</small></p>
      </div>
      <div className="wk-panelcard-body">
        <div className="wk-heat-grid" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(6px, 16px))` }} onMouseLeave={() => setHover(null)} role="img" aria-label={`${paid.size} payment days across ${weeks} weeks`}>
          {Array.from({ length: weeks * 7 }, (_, i) => {
            const d = start + Math.floor(i / 7) * 7 + (i % 7)
            const out = d < first || d > last
            return <i key={d} data-level={out ? undefined : level(paid.get(d) ?? 0)} data-out={out || undefined} data-flagged={flaggedDays.has(d) || undefined} data-active={d === hover || undefined} onMouseEnter={out ? undefined : () => setHover(d)} style={{ gridRow: (i % 7) + 1, gridColumn: Math.floor(i / 7) + 1 }} />
          })}
        </div>
        <div className="wk-heat-key"><span>Less</span>{[0, 1, 2, 3, 4].map((n) => <i key={n} data-level={n} />)}<span>More</span><i data-flagged data-level={2} /><span>Flagged</span></div>
      </div>
    </section>
  )
}
