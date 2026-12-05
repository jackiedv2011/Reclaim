import { formatCurrency, plural } from '@/lib/format'
import { overviewSummary } from '@/ledger/views'
import type { LedgerEnvironment } from '@/ledger/store'
import { EVIDENCE_LABEL, ladder, rootCauses, vendors } from '../selectors'
import { Locked } from '@/components/plan/Locked'
import { REDACTED_MONEY, REDACTED_VENDOR } from '../planGates'
import { useEntitlements } from '@/lib/auth/AuthContext'
import { currencyLabel, formatCauseValue } from './amounts'
import { useHeadlineMoney } from '../preferences'
import { leftOutOfMonthly, MonthlyBars, monthlyPayments, VendorSpark } from './AuditCharts'
import { CHECK_CODE, CheckMix, checkMix, kindByType, VendorShare } from './ReportVisuals'
import './reports.css'

export function Facts({ rows }: { rows: Array<[string, string]> }) {
  return (
    <div className="wk-card-flat">
      <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 24 }}>
        {rows.map(([label, value]) => (
          <div key={label} style={{ minWidth: 0 }}>
            <dt className="wk-label">{label}</dt>
            {/* Long unbroken values (an email address) wrap inside their own column instead of running into the next. */}
            <dd className="wk-num" style={{ margin: '8px 0 0', fontSize: 18, fontWeight: 500, overflowWrap: 'anywhere' }}>
              {value.includes('@') ? value.replace('@', '@\u200B') : value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Reports' own fact row: big figures with a mono label under each. Same dt/dd shape as Facts. */
function ReportFacts({ rows }: { rows: Array<[string, string]> }) {
  return (
    <dl className="wk-rp-facts">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** What this audit produced: the totals, the breakdown by check, and every vendor checked. */
export function Reports({ env }: { env: LedgerEnvironment }) {
  const l = ladder(env)
  const entitlements = useEntitlements()
  const s = overviewSummary(env)
  const causes = rootCauses(env)
  const rows = vendors(env)
  const clean = rows.filter((v) => v.caseCount === 0).length
  const money = useHeadlineMoney()
  const months = monthlyPayments(env.records, env.result.findings)
  const biggestCause = Math.max(1, ...causes.map((c) => c.value))
  const kinds = kindByType(env.result.findings)
  // USD already leads the summary above; only other currencies get their own row.
  const others = (byCurrency: Record<string, number>) => Object.entries(byCurrency).filter(([currency]) => currency !== 'USD')
  const otherFacts: Array<[string, string]> = [
    ...others(l.flaggedByCurrency).map(([currency, amount]): [string, string] => [`Flagged exposure · ${currencyLabel(currency)}`, formatCauseValue(amount, currency, money)]),
    ...others(l.atRiskByCurrency).map(([currency, amount]): [string, string] => [`Payments to verify · ${currencyLabel(currency)}`, formatCauseValue(amount, currency, money)]),
    ...others(l.recoveredByCurrency).map(([currency, amount]): [string, string] => [`Verified returned · ${currencyLabel(currency)}`, formatCauseValue(amount, currency, money)]),
  ]

  return (
    <>
      <section className="wk-section wk-rp">
        <h2 className="wk-display wk-h2">This audit</h2><p className="wk-dim">Totals are in USD; a file without a currency column is read as USD. Other currencies, and findings whose rows disagree on currency, appear separately below. Flagged exposure is not money owed.</p>
        <ReportFacts
          rows={[
            ['Payment records', String(s.recordCount)],
            ['Vendors', String(s.vendorCount)],
            ['Findings', String(l.openCount)],
            ['Open flagged value (USD)', money(l.flagged)],
            ['Potential recovery (USD)', money(l.potential)],
            ['Payments to verify (USD)', money(l.atRisk)],
            ['Recovered', money(l.recovered)],
          ]}
        />
      </section>

      {otherFacts.length ? <section className="wk-section wk-rp"><ReportFacts rows={otherFacts} /></section> : null}
      <section className="wk-section wk-rp wk-rp-bento">
        <MonthlyBars months={months} money={(value) => money(value)} leftOut={leftOutOfMonthly(env.records)} />
        <div className="wk-rp-side">
          <CheckMix slices={checkMix(causes, kinds)} money={(value) => money(value)} />
          {entitlements.limits.advancedReports ? <VendorShare records={env.records} money={(value) => money(value)} /> : null}
        </div>
      </section>
      <section className="wk-section wk-rp">
        <div className="wk-section-head">
          <h2 className="wk-display wk-h2">By check</h2>
          <p>Every open finding by the check that raised it, including security alerts and discounts; this is not money owed. Closed and dismissed findings are left out.</p>
        </div>
        {causes.length === 0 ? (
          <div className="wk-empty">
            <span className="wk-label">Nothing flagged</span>
            <p>No check produced a finding for this ledger.</p>
          </div>
        ) : (
          <div className="wk-table-wrap wk-rp-table">
            <table className="wk-table">
              <thead>
                <tr>
                  <th>Check</th>
                  <th>Findings</th>
                  <th className="wk-col-bar" aria-hidden="true" />
                  <th className="wk-right">Value</th>
                </tr>
              </thead>
              <tbody>
                {causes.map((c) => (
                  <tr key={`${c.type}-${c.currency}`} style={{ cursor: 'default' }}>
                    <td><b className="wk-rp-code" data-kind={kinds.get(c.type) ?? 'review'}>{CHECK_CODE[c.type] ?? 'CHK'}</b>{c.currency === 'USD' || c.currency === 'Unknown' ? c.label : `${c.label} · ${c.currency}`}</td>
                    <td className="wk-num">{c.count}</td>
                    <td className="wk-col-bar" aria-hidden="true"><span className="wk-inline-bar"><i style={{ width: `${Math.max(2, (c.value / biggestCause) * 100)}%` }} /></span></td>
                    <td className="wk-right wk-table-money">{formatCauseValue(c.value, c.currency, formatCurrency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="wk-section wk-rp">
        <div className="wk-section-head">
          <h2 className="wk-display wk-h2">Every vendor checked</h2>
          <p>
            {rows.length === 0
              ? 'No payment records in this ledger.'
              : clean === 0
                ? `${rows.length} vendors, all with something to look at`
                : `${clean} of ${rows.length} came back clean`}
          </p>
        </div>
        {rows.length > 0 && !entitlements.limits.advancedReports ? (
          <Locked title="The every-vendor report is part of Growth and Flat" note="Findings, strongest evidence, potential and recovered — per vendor.">
            <div className="wk-table-wrap">
              <table className="wk-table">
                <tbody>
                  {rows.slice(0, 6).map((v, i) => (
                    <tr key={i} style={{ cursor: 'default' }}>
                      <td className="wk-table-vendor">{REDACTED_VENDOR}</td>
                      <td>{v.caseCount}</td>
                      <td className="wk-right wk-table-money">{REDACTED_MONEY}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Locked>
        ) : rows.length > 0 ? (
          <div className="wk-table-wrap wk-rp-table">
            <table className="wk-table">
              <thead>
                <tr>
                  <th>Vendor</th>
                  <th>Findings</th>
                  <th>Strongest evidence</th>
                  <th className="wk-right">Recovered (USD)</th>
                  <th className="wk-right">Potential recovery (USD)</th>
                  <th className="wk-col-spark">Paid by month</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((v) => (
                  <tr key={v.vendor} style={{ cursor: 'default' }}>
                    <td>
                      <div className="wk-table-vendor">{v.vendor}</div>
                      <div className="wk-table-sub">
                        {v.recordCount} {plural(v.recordCount, 'payment')} in this ledger
                      </div>
                    </td>
                    <td className="wk-num">{v.caseCount === 0 ? '—' : v.caseCount}</td>
                    <td>
                      {v.strongest === null ? (
                        <span className="wk-dim" style={{ fontSize: 13 }}>
                          Nothing flagged
                        </span>
                      ) : (
                        <span
                          className="wk-mark"
                          data-tone={v.strongest === 'strong' ? 'strong' : v.strongest === 'review' ? 'review' : 'quiet'}
                        >
                          {EVIDENCE_LABEL[v.strongest]}
                        </span>
                      )}
                    </td>
                    <td className="wk-right wk-table-money" style={{ color: v.recovered > 0 ? 'var(--accent-ink)' : undefined }}>
                      {v.recovered > 0 ? formatCurrency(v.recovered) : '—'}
                    </td>
                    <td className="wk-right wk-table-money">{v.potential > 0 ? formatCurrency(v.potential) : '—'}</td>
                    <td className="wk-col-spark"><VendorSpark records={env.records} vendor={v.vendor} months={months} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </>
  )
}
