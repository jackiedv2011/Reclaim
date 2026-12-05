import { useState } from 'react'
import type { APRecord, Finding, FindingType } from '@/types'
import { normalizeVendor, plural } from '@/lib/format'
import { FINDING_TYPE_LABELS } from '@/lib/labels'
import { categoryOf } from '../findingsExport'
import { findingMoney, recordMoney } from '../money'

const DAY = 24 * 60 * 60 * 1000
const tapeDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
const axisDate = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' })

/** The same clerk's codes as the Overview's flag tape. */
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
const PAIRED = new Set<FindingType>(['exact_duplicate', 'near_duplicate', 'shared_invoice_number'])

export interface VendorTimeline {
  payments: Array<{ record: APRecord; flagged: boolean }>
  /** The middle half of this vendor's unflagged payments, when there are enough to call it typical. */
  band: [number, number] | null
  /** When the payee account first changed on a flagged payment. */
  bankChangeAt: number | null
}

/** Every dated payment to this finding's vendor, oldest first, with the finding's own records marked. */
export function vendorTimeline(records: APRecord[], finding: Finding): VendorTimeline {
  const names = new Set(finding.relatedRecords.map((r) => normalizeVendor(r.vendor)))
  const flaggedIds = new Set(finding.relatedRecords.map((r) => r.id))
  const byId = new Map<string, APRecord>()
  for (const r of [...records.filter((r) => names.has(normalizeVendor(r.vendor))), ...finding.relatedRecords]) {
    if (Number.isFinite(r.paymentDate.getTime())) byId.set(r.id, r)
  }
  const sorted = [...byId.values()].sort((a, b) => a.paymentDate.getTime() - b.paymentDate.getTime())
  const typical = sorted.filter((r) => !flaggedIds.has(r.id)).map((r) => r.amountPaid).sort((a, b) => a - b)
  const at = (q: number) => typical[Math.floor((typical.length - 1) * q)]
  let bankChangeAt: number | null = null
  let last4: string | null = null
  for (const r of sorted) {
    if (!r.bankAccountLast4) continue
    if (bankChangeAt === null && last4 !== null && r.bankAccountLast4 !== last4 && flaggedIds.has(r.id)) bankChangeAt = r.paymentDate.getTime()
    last4 = r.bankAccountLast4
  }
  return {
    payments: sorted.map((record) => ({ record, flagged: flaggedIds.has(record.id) })),
    band: typical.length >= 3 ? [at(0.25), at(0.75)] : null,
    bankChangeAt: finding.type === 'bank_account_change' ? bankChangeAt : null,
  }
}

/** The case's hero: this vendor's payments on a date axis, the flagged ones in the finding's color, beside a tape of the facts. */
export function CaseHero({ finding, records }: { finding: Finding; records: APRecord[] }) {
  const { payments, band, bankChangeAt } = vendorTimeline(records, finding)
  const [hover, setHover] = useState<number | null>(null)
  if (!payments.length) return null

  const kind = categoryOf(finding)
  const rows = payments.map((p) => p.record)
  const first = payments[0].record.paymentDate.getTime()
  const span = payments[payments.length - 1].record.paymentDate.getTime() - first
  const max = Math.max(...rows.map((r) => r.amountPaid), band?.[1] ?? 0) || 1
  const x = (t: number) => (span ? 4 + ((t - first) / span) * 92 : 50)
  const y = (amount: number) => 92 - (Math.max(amount, 0) / max) * 76
  const flagged = payments.flatMap((p, i) => (p.flagged ? [i] : []))
  const shown = hover === null ? null : payments[hover].record
  const money = (r: APRecord, v: number) => recordMoney(r, v, rows)
  const px = (i: number) => x(payments[i].record.paymentDate.getTime())
  const py = (i: number) => y(payments[i].record.amountPaid)

  return (
    <div className="cd-hero">
      <section className="wk-panelcard cd-plot-card" aria-labelledby="cd-hero-title">
        <div className="cd-plot-head">
          <div>
            <h2 id="cd-hero-title">Payments to {finding.vendor}</h2>
            <p>{payments.length} {plural(payments.length, 'payment')} in the ledger · {flagged.length} in this finding</p>
          </div>
          <div className="cd-readout" aria-live="polite">
            {shown ? (
              <>
                <span>{tapeDate.format(shown.paymentDate)} · {shown.invoiceNumber ?? 'No invoice #'}</span>
                <strong>{money(shown, shown.amountPaid)}</strong>
                <small>{payments[hover!].flagged ? 'In this finding' : 'Other payment to this vendor'}</small>
              </>
            ) : (
              <ul className="cd-legend">
                <li><i data-kind={kind} />This finding</li>
                <li><i />Other payments</li>
                {band ? <li><i data-band="" />Typical amount</li> : null}
              </ul>
            )}
          </div>
        </div>
        <div className="cd-plot" onMouseLeave={() => setHover(null)}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`${payments.length} payments to ${finding.vendor}, ${flagged.length} flagged${band ? `, typical amount ${money(rows[0], band[0])} to ${money(rows[0], band[1])}` : ''}`}>
            {band ? <rect x="0" width="100" y={y(band[1])} height={Math.max(y(band[0]) - y(band[1]), 0.6)} className="cd-band" /> : null}
            <line x1="0" x2="100" y1="92" y2="92" className="cd-base" />
            {payments.map((p, i) => <line key={p.record.id} x1={px(i)} x2={px(i)} y1="92" y2={py(i)} className="cd-stem" data-kind={p.flagged ? kind : undefined} data-active={hover === i || undefined} />)}
            {PAIRED.has(finding.type) ? flagged.slice(1).map((b, n) => {
              const a = flagged[n]
              const top = Math.min(py(a), py(b)) - 10
              return <path key={b} d={`M${px(a)},${py(a)} Q${(px(a) + px(b)) / 2},${top} ${px(b)},${py(b)}`} className="cd-arc" data-kind={kind} />
            }) : null}
          </svg>
          {bankChangeAt !== null ? <span className="cd-rule" data-kind={kind} style={{ left: `${x(bankChangeAt)}%` }}><span>Bank changed</span></span> : null}
          {payments.map((p, i) => (
            <button
              key={p.record.id}
              type="button"
              className="cd-dot"
              data-kind={p.flagged ? kind : undefined}
              data-active={hover === i || undefined}
              style={{ left: `${px(i)}%`, top: `${py(i)}%` }}
              aria-label={`${tapeDate.format(p.record.paymentDate)}, ${p.record.invoiceNumber ?? 'no invoice number'}, ${money(p.record, p.record.amountPaid)}${p.flagged ? ', in this finding' : ''}`}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
            />
          ))}
        </div>
        <div className="cd-axis" aria-hidden="true">
          <span>{axisDate.format(first)}</span>
          {span ? <span>{axisDate.format(first + span)}</span> : null}
        </div>
      </section>
      <FactTape finding={finding} />
    </div>
  )
}

/** The finding's facts as a printed strip: what was paid, when, and how far apart. */
function FactTape({ finding }: { finding: Finding }) {
  const rows = [...finding.relatedRecords].sort((a, b) => a.paymentDate.getTime() - b.paymentDate.getTime())
  const dated = rows.map((r) => r.paymentDate.getTime()).filter(Number.isFinite)
  const amounts = rows.map((r) => r.amountPaid)
  const banks = [...new Set(rows.map((r) => r.bankAccountLast4).filter(Boolean))]
  return (
    <section className="wk-panelcard wk-tape cd-tape" aria-labelledby="cd-tape-title">
      <div className="wk-tape-head">
        <h2 id="cd-tape-title">Fact tape</h2>
        <b data-kind={categoryOf(finding)}>{CODE[finding.type]}</b>
      </div>
      <dl>
        <div><dt>Rule</dt><dd>{FINDING_TYPE_LABELS[finding.type] ?? finding.type}</dd></div>
        <div><dt>Vendor</dt><dd>{finding.vendor}</dd></div>
        {rows.map((r) => (
          <div key={r.id} className="cd-tape-row">
            <dt>{Number.isFinite(r.paymentDate.getTime()) ? tapeDate.format(r.paymentDate) : '—'}</dt>
            <dd><span>{r.invoiceNumber ?? '—'}</span><span>{recordMoney(r, r.amountPaid, rows)}</span></dd>
          </div>
        ))}
        {dated.length > 1 ? <div><dt>Days apart</dt><dd>{Math.round((Math.max(...dated) - Math.min(...dated)) / DAY)}</dd></div> : null}
        {amounts.length > 1 ? <div><dt>Difference</dt><dd>{findingMoney(finding, Math.max(...amounts) - Math.min(...amounts), { cents: true })}</dd></div> : null}
        {banks.length > 1 ? <div><dt>Bank</dt><dd>{banks.map((b) => `••${b}`).join(' → ')}</dd></div> : null}
      </dl>
    </section>
  )
}
