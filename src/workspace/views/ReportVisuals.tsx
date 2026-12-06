import { useState } from 'react'
import type { APRecord, Finding, FindingType } from '@/types'
import { normalizeVendor, plural } from '@/lib/format'
import { categoryOf, type FindingCategory } from '../findingsExport'
import { recordExposureCurrency } from '../money'
import type { RootCause } from '../selectors'

/** Short ledger codes, matching the Overview flag tape. */
export const CHECK_CODE: Record<FindingType, string> = {
  exact_duplicate: 'DUP',
  near_duplicate: 'NEAR',
  overpayment: 'OVER',
  unclaimed_discount: 'DISC',
  missed_discount: 'DISC',
  bank_account_change: 'BANK',
  amount_outlier: 'OUTL',
  shared_invoice_number: 'INV#',
}

/** The kind (and so the color) each check's findings fall under. */
export function kindByType(findings: Finding[]): Map<FindingType, FindingCategory> {
  // shortcut: one kind per check, taken from its first finding; upgrade if a check can raise findings of mixed kinds.
  const kinds = new Map<FindingType, FindingCategory>()
  for (const f of findings) if (!kinds.has(f.type)) kinds.set(f.type, categoryOf(f))
  return kinds
}

export interface MixSlice extends RootCause { kind: FindingCategory; share: number }

/** Open USD money by check, each with its share of the total. Other currencies stay in the table. */
export function checkMix(causes: RootCause[], kinds: Map<FindingType, FindingCategory>): MixSlice[] {
  const usd = causes.filter((c) => c.currency === 'USD' && c.value > 0)
  const total = usd.reduce((s, c) => s + c.value, 0)
  return usd.map((c) => ({ ...c, kind: kinds.get(c.type) ?? 'review', share: c.value / total }))
}

export interface VendorSlice { vendor: string; paid: number; share: number }

/** The vendors that took the most USD, then everyone else as one slice. */
export function vendorConcentration(records: APRecord[], top = 5): { slices: VendorSlice[]; rest: VendorSlice | null; total: number; vendorCount: number } {
  const byVendor = new Map<string, VendorSlice>()
  for (const r of records) {
    // A blank cell in a file with a currency column is not USD (Q18; exposureCurrencyOf's rule).
    if (recordExposureCurrency(r) !== 'USD' || !Number.isFinite(r.amountPaid)) continue
    const key = normalizeVendor(r.vendor)
    const row = byVendor.get(key) ?? { vendor: r.vendor, paid: 0, share: 0 }
    row.paid += r.amountPaid
    byVendor.set(key, row)
  }
  const all = [...byVendor.values()].sort((a, b) => b.paid - a.paid)
  const total = all.reduce((s, v) => s + v.paid, 0)
  if (!total) return { slices: [], rest: null, total: 0, vendorCount: all.length }
  for (const v of all) v.share = v.paid / total
  const restRows = all.slice(top)
  const restPaid = restRows.reduce((s, v) => s + v.paid, 0)
  return {
    slices: all.slice(0, top),
    rest: restRows.length ? { vendor: `${restRows.length} other ${plural(restRows.length, 'vendor')}`, paid: restPaid, share: restPaid / total } : null,
    total,
    vendorCount: all.length,
  }
}

const pct = (share: number) => `${share >= 0.995 ? 100 : share < 0.01 ? '<1' : Math.round(share * 100)}%`

/** Open flagged money as one stacked block, one segment per check. */
export function CheckMix({ slices, money }: { slices: MixSlice[]; money: (value: number) => string }) {
  const [hover, setHover] = useState<MixSlice | null>(null)
  if (!slices.length) return null
  const shown = hover ?? slices[0]
  return (
    <section className="wk-panelcard wk-rp-mix" aria-labelledby="rp-mix">
      <div className="wk-panelcard-head"><div><h2 id="rp-mix">Open money by check</h2><p>USD, flagged value, not money owed</p></div></div>
      <div className="wk-panelcard-body wk-rp-panel">
        <p className="wk-rp-readout">
          <b data-kind={shown.kind}>{CHECK_CODE[shown.type]}</b>
          <span>{shown.label}{hover ? '' : ' · largest'}</span>
          <strong>{money(shown.value)}</strong>
          <small>{pct(shown.share)} · {shown.count} {plural(shown.count, 'finding')}</small>
        </p>
        <div className="wk-rp-stack" role="img" aria-label={slices.map((s) => `${s.label} ${money(s.value)}`).join(', ')} onMouseLeave={() => setHover(null)}>
          {slices.map((s) => <i key={s.type} data-kind={s.kind} data-dim={hover && hover !== s ? '' : undefined} style={{ flexGrow: Math.max(s.share, 0.02) }} onMouseEnter={() => setHover(s)} />)}
        </div>
        <ul className="wk-rp-list" onMouseLeave={() => setHover(null)}>
          {slices.map((s) => (
            <li key={s.type} data-active={shown === s || undefined} onMouseEnter={() => setHover(s)}>
              <b data-kind={s.kind}>{CHECK_CODE[s.type]}</b>
              <span>{s.label}</span>
              <em>{pct(s.share)}</em>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** How much of what was paid went to the biggest few vendors. */
export function VendorShare({ records, money }: { records: APRecord[]; money: (value: number) => string }) {
  const [hover, setHover] = useState<VendorSlice | null>(null)
  const { slices, rest, vendorCount } = vendorConcentration(records)
  if (!slices.length) return null
  const all = rest ? [...slices, rest] : slices
  const shown = hover ?? slices[0]
  const topShare = slices.reduce((s, v) => s + v.share, 0)
  return (
    <section className="wk-panelcard wk-rp-share" aria-labelledby="rp-share">
      <div className="wk-panelcard-head"><div><h2 id="rp-share">Where the money went</h2><p>Top {slices.length} of {vendorCount} vendors took {pct(topShare)} of USD paid</p></div></div>
      <div className="wk-panelcard-body wk-rp-panel">
        <p className="wk-rp-readout">
          <span>{shown.vendor}{hover ? '' : ' · largest'}</span>
          <strong>{money(shown.paid)}</strong>
          <small>{pct(shown.share)} of paid</small>
        </p>
        <div className="wk-rp-stack" role="img" aria-label={all.map((v) => `${v.vendor} ${pct(v.share)}`).join(', ')} onMouseLeave={() => setHover(null)}>
          {all.map((v, i) => <i key={v.vendor} data-kind="paid" data-rest={v === rest || undefined} data-dim={hover && hover !== v ? '' : undefined} style={{ flexGrow: Math.max(v.share, 0.02), '--shade': `${100 - i * 14}%` } as React.CSSProperties} onMouseEnter={() => setHover(v)} />)}
        </div>
      </div>
    </section>
  )
}
