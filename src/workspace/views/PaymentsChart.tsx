import { useState } from 'react'
import type { APRecord, Finding, FindingClass } from '@/types'
import { plural } from '@/lib/format'

const WEEK = 7 * 24 * 60 * 60 * 1000
const W = 1000
const H = 240
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
const monthName = new Intl.DateTimeFormat('en-US', { month: 'short' })

export interface Week {
  start: number
  paid: number
  count: number
  flagged: Array<{ finding: Finding; record: APRecord }>
}

/** Payments grouped by week, with each week's payments that an open finding points at. */
export function weeklyPayments(records: APRecord[], findings: Finding[]): Week[] {
  // shortcut: sums every row as one currency; a mixed-currency ledger needs one series per currency.
  const dated = records.filter((r) => Number.isFinite(r.paymentDate.getTime()))
  if (!dated.length) return []
  const first = Math.min(...dated.map((r) => r.paymentDate.getTime()))
  const index = (r: APRecord) => Math.floor((r.paymentDate.getTime() - first) / WEEK)
  const weeks: Week[] = Array.from({ length: Math.max(...dated.map(index)) + 1 }, (_, i) => ({ start: first + i * WEEK, paid: 0, count: 0, flagged: [] }))
  for (const r of dated) {
    weeks[index(r)].paid += r.amountPaid
    weeks[index(r)].count += 1
  }
  const seen = new Set<string>()
  for (const finding of findings) {
    for (const record of finding.relatedRecords) {
      if (seen.has(record.id) || !Number.isFinite(record.paymentDate.getTime())) continue
      seen.add(record.id)
      weeks[index(record)]?.flagged.push({ finding, record })
    }
  }
  return weeks
}

/** The class that leads a week's marker: money that may come back outranks review, which outranks savings. */
function leadClass(week: Week): FindingClass {
  const classes = week.flagged.map((f) => f.finding.class)
  return classes.includes('recoverable') ? 'recoverable' : classes.includes('review') ? 'review' : 'opportunity'
}

interface Props {
  records: APRecord[]
  findings: Finding[]
  money: (value: number) => string
  onOpenCase: (findingId: string) => void
}

/** The Overview's hero: every dollar paid out, week by week, with the weeks Reclaim flagged marked on the line. */
export function PaymentsChart({ records, findings, money, onOpenCase }: Props) {
  const weeks = weeklyPayments(records, findings)
  const [hover, setHover] = useState<number | null>(null)
  if (weeks.length < 2) return null

  const max = Math.max(...weeks.map((w) => w.paid)) || 1
  const x = (i: number) => (i / (weeks.length - 1)) * W
  const y = (paid: number) => H - 12 - (paid / max) * (H - 36)
  const points = weeks.map((w, i) => [x(i), y(w.paid)] as const)
  // A smooth line through every week (Catmull-Rom as cubic Béziers).
  const line = points.reduce((d, [px, py], i) => {
    if (i === 0) return `M${px},${py}`
    const p0 = points[i - 2] ?? points[i - 1]
    const p1 = points[i - 1]
    const p3 = points[i + 1] ?? [px, py]
    const c1 = [p1[0] + (px - p0[0]) / 6, p1[1] + (py - p0[1]) / 6]
    const c2 = [px - (p3[0] - p1[0]) / 6, py - (p3[1] - p1[1]) / 6]
    return `${d} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${px},${py}`
  }, '')
  const area = `${line} L${W},${H} L0,${H} Z`

  const total = weeks.reduce((sum, w) => sum + w.paid, 0)
  const months = weeks.map((w, i) => ({ i, label: monthName.format(w.start), first: i === 0 || monthName.format(weeks[i - 1].start) !== monthName.format(w.start) })).filter((m) => m.first)
  const shown = hover === null ? null : weeks[hover]

  return (
    <div className="wk-pchart">
      <div className="wk-pchart-head">
        <div>
          <span className="wk-label">Payments out</span>
          <strong className="wk-pchart-total">{money(total)}</strong>
          <span className="wk-pchart-sub">{records.length} {plural(records.length, 'payment')} over {weeks.length} weeks</span>
        </div>
        <div className="wk-pchart-readout" aria-live="polite">
          {shown ? (
            <>
              <span>Week of {shortDate.format(shown.start)}</span>
              <strong>{money(shown.paid)}</strong>
              <small>{shown.count} {plural(shown.count, 'payment')}{shown.flagged.length ? ` · ${shown.flagged.length} flagged` : ''}</small>
            </>
          ) : (
            <ul className="wk-pchart-legend">
              <li><i data-kind="paid" />Paid</li>
              <li><i data-kind="review" />Needs review</li>
              <li><i data-kind="recoverable" />Possible recovery</li>
            </ul>
          )}
        </div>
      </div>
      <div className="wk-pchart-plot" onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="wk-pchart-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-ink)" stopOpacity=".28" />
              <stop offset="100%" stopColor="var(--accent-ink)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} className="wk-pchart-grid" />)}
          <path d={area} fill="url(#wk-pchart-fill)" />
          <path d={line} className="wk-pchart-line" />
          {hover !== null ? <line x1={x(hover)} x2={x(hover)} y1="0" y2={H} className="wk-pchart-cursor" /> : null}
        </svg>
        {/* Markers are HTML so they stay round while the SVG stretches. */}
        {weeks.map((w, i) => w.flagged.length ? (
          <i key={w.start} className="wk-pchart-mark" data-kind={leadClass(w)} data-active={hover === i || undefined} style={{ left: `${(x(i) / W) * 100}%`, top: `${(y(w.paid) / H) * 100}%`, '--n': Math.min(w.flagged.length, 4) } as React.CSSProperties} />
        ) : null)}
        <div className="wk-pchart-hits">
          {weeks.map((w, i) => (
            <button
              key={w.start}
              type="button"
              aria-label={`Week of ${shortDate.format(w.start)}: ${money(w.paid)} paid${w.flagged.length ? `, ${w.flagged.length} flagged, open the first` : ''}`}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={w.flagged.length ? () => onOpenCase(w.flagged[0].finding.id) : undefined}
              data-flagged={w.flagged.length > 0 || undefined}
            />
          ))}
        </div>
      </div>
      <div className="wk-pchart-axis" aria-hidden="true">
        {months.map((m) => <span key={m.i} style={{ left: `${(x(m.i) / W) * 100}%` }}>{m.label}</span>)}
      </div>
    </div>
  )
}

interface ShareProps {
  total: number
  parts: Array<{ kind: FindingClass; label: string; value: number }>
  money: (value: number) => string
}

/** Money in open findings as a share of everything paid, split by kind. Wider than the review total: it counts savings and security findings too. */
export function FlaggedShare({ total, parts, money }: ShareProps) {
  const flagged = parts.reduce((sum, p) => sum + p.value, 0)
  if (!total || !flagged) return null
  const pct = (value: number) => (value / total) * 100
  return (
    <div className="wk-share">
      <p><strong>{money(flagged)}</strong> of {money(total)} paid sits in open findings · {pct(flagged) < 1 ? '<1' : Math.round(pct(flagged))}%</p>
      <div className="wk-share-bar" role="img" aria-label={parts.map((p) => `${p.label} ${money(p.value)}`).join(', ')}>
        {parts.filter((p) => p.value > 0).map((p) => <i key={p.kind} data-kind={p.kind} style={{ width: `${Math.max(pct(p.value), 0.8)}%` }} />)}
      </div>
      <ul className="wk-share-legend">
        {parts.map((p) => <li key={p.kind}><i data-kind={p.kind} />{p.label}<b>{money(p.value)}</b></li>)}
      </ul>
    </div>
  )
}

/** A small ring: how many of the findings have a decision. */
export function DecidedRing({ done, total }: { done: number; total: number }) {
  const r = 15
  const c = 2 * Math.PI * r
  const share = total ? done / total : 0
  return (
    <span className="wk-ring" role="img" aria-label={`${done} of ${total} decided`}>
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r={r} className="wk-ring-track" />
        <circle cx="18" cy="18" r={r} className="wk-ring-fill" strokeDasharray={`${share * c} ${c}`} transform="rotate(-90 18 18)" />
      </svg>
      <span><b>{done}</b>/{total}<small>decided</small></span>
    </span>
  )
}
