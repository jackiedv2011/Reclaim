// #/reports on live data, drawn with V4's system: this audit's totals, payments by month, findings by check and every
// vendor checked. Same props and selectors as workspace/views/Reports.tsx; its charts are reused in a .wk frame.
import { formatCurrency, plural } from '@/lib/format';
import { overviewSummary } from '@/ledger/views';
import type { LedgerEnvironment } from '@/ledger/store';
import { EVIDENCE_LABEL, ladder, rootCauses, vendors } from '@/workspace/selectors';
import { Locked } from '@/components/plan/Locked';
import { REDACTED_MONEY, REDACTED_VENDOR } from '@/workspace/planGates';
import { useEntitlements } from '@/lib/auth/AuthContext';
import { currencyLabel, formatCauseValue } from '@/workspace/views/amounts';
import { useHeadlineMoney } from '@/workspace/preferences';
import { leftOutOfMonthly, MonthlyBars, monthlyPayments, VendorSpark } from '@/workspace/views/AuditCharts';
import { CHECK_CODE, CheckMix, checkMix, kindByType, VendorShare } from '@/workspace/views/ReportVisuals';
import '@/workspace/views/reports.css';
import { PageTitle } from '../../components/PageTitle';
import { Tag } from '../../components/primitives';
import './live.css';

const Facts = ({ rows }: { rows: [string, string][] }) => (
  <dl className="card lv-facts">
    {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>
);

export function Reports({ env }: { env: LedgerEnvironment }) {
  const l = ladder(env);
  const entitlements = useEntitlements();
  const s = overviewSummary(env);
  const causes = rootCauses(env);
  const rows = vendors(env);
  const clean = rows.filter((v) => v.caseCount === 0).length;
  const money = useHeadlineMoney();
  const months = monthlyPayments(env.records, env.result.findings);
  const biggestCause = Math.max(1, ...causes.map((c) => c.value));
  const kinds = kindByType(env.result.findings);
  // USD already leads the summary; only other currencies get their own row.
  const others = (byCurrency: Record<string, number>) => Object.entries(byCurrency).filter(([currency]) => currency !== 'USD');
  const otherFacts: [string, string][] = [
    ...others(l.flaggedByCurrency).map(([c, a]): [string, string] => [`Flagged exposure · ${currencyLabel(c)}`, formatCauseValue(a, c, money)]),
    ...others(l.atRiskByCurrency).map(([c, a]): [string, string] => [`Payments to verify · ${currencyLabel(c)}`, formatCauseValue(a, c, money)]),
    ...others(l.recoveredByCurrency).map(([c, a]): [string, string] => [`Verified returned · ${currencyLabel(c)}`, formatCauseValue(a, c, money)]),
  ];

  return (
    <div className="page lv">
      <div className="phead"><PageTitle title="Reports" sub={`${s.recordCount.toLocaleString('en-US')} payments · ${s.dateRangeLabel ?? 'no dates'}`} /></div>

      <div className="lv-body">
        <section className="lv-sec">
          <h2>This audit</h2>
          <p className="expl">Totals are in USD; a file without a currency column is read as USD. Other currencies, and findings whose rows disagree on currency, appear separately below. Flagged exposure is not money owed.</p>
          <Facts rows={[
            ['Payment records', String(s.recordCount)],
            ['Vendors', String(s.vendorCount)],
            ['Findings', String(l.openCount)],
            ['Open flagged value (USD)', money(l.flagged)],
            ['Potential recovery (USD)', money(l.potential)],
            ['Payments to verify (USD)', money(l.atRisk)],
            ['Recovered', money(l.recovered)],
          ]} />
          {otherFacts.length > 0 && <Facts rows={otherFacts} />}
        </section>

        <div className="wk v4-embed">
          <section className="wk-rp wk-rp-bento">
            <MonthlyBars months={months} money={(value) => money(value)} leftOut={leftOutOfMonthly(env.records)} />
            <div className="wk-rp-side">
              <CheckMix slices={checkMix(causes, kinds)} money={(value) => money(value)} />
              {entitlements.limits.advancedReports ? <VendorShare records={env.records} money={(value) => money(value)} /> : null}
            </div>
          </section>
        </div>

        <section className="lv-sec">
          <h2>By check</h2>
          <p className="expl">Every open finding by the check that raised it, including security alerts and discounts; this is not money owed. Closed and dismissed findings are left out.</p>
          {causes.length === 0 ? (
            <div className="card lv-empty"><b>Nothing flagged</b><span>No check produced a finding for this ledger.</span></div>
          ) : (
            <div className="card lv-table">
              <table className="table">
                <thead><tr><th>Check</th><th className="r">Findings</th><th aria-hidden="true" /><th className="r">Value</th></tr></thead>
                <tbody>
                  {causes.map((c) => (
                    <tr key={`${c.type}-${c.currency}`}>
                      <td><span className="lv-code">{CHECK_CODE[c.type] ?? 'CHK'}</span>{c.currency === 'USD' || c.currency === 'Unknown' ? c.label : `${c.label} · ${c.currency}`}</td>
                      <td className="r num">{c.count}</td>
                      <td aria-hidden="true" className="lv-barcell"><span className="lv-bar"><i style={{ width: `${Math.max(2, (c.value / biggestCause) * 100)}%` }} /></span></td>
                      <td className="r num">{formatCauseValue(c.value, c.currency, formatCurrency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="lv-sec">
          <h2>Every vendor checked</h2>
          <p className="expl">
            {rows.length === 0 ? 'No payment records in this ledger.' : clean === 0 ? `${rows.length} vendors, all with something to look at` : `${clean} of ${rows.length} came back clean`}
          </p>
          {rows.length > 0 && !entitlements.limits.advancedReports ? (
            <div className="wk v4-embed">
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
            </div>
          ) : rows.length > 0 ? (
            <div className="card lv-table">
              <table className="table">
                <thead>
                  <tr><th>Vendor</th><th className="r">Findings</th><th>Strongest evidence</th><th className="r">Recovered (USD)</th><th className="r">Potential recovery (USD)</th><th>Paid by month</th></tr>
                </thead>
                <tbody>
                  {rows.map((v) => (
                    <tr key={v.vendor}>
                      <td><span className="lv-name">{v.vendor}</span><span className="lv-sub">{v.recordCount} {plural(v.recordCount, 'payment')} in this ledger</span></td>
                      <td className="r num">{v.caseCount === 0 ? '—' : v.caseCount}</td>
                      <td>{v.strongest === null ? <span className="muted">Nothing flagged</span>
                        : <Tag tone={v.strongest === 'strong' ? 'risk' : v.strongest === 'review' ? 'caution' : 'neutral'}>{EVIDENCE_LABEL[v.strongest]}</Tag>}</td>
                      <td className={`r num ${v.recovered > 0 ? 'ink-returned' : ''}`}>{v.recovered > 0 ? formatCurrency(v.recovered) : '—'}</td>
                      <td className="r num">{v.potential > 0 ? formatCurrency(v.potential) : '—'}</td>
                      <td><VendorSpark records={env.records} vendor={v.vendor} months={months} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
