// #/home: a dashboard for one audit (DEMO_SIMPLIFICATION.md, visual restoration 2026-12-06). Title and one button, the
// audit named once with its coverage notes, four figure cards (findings to review, ready to request, returned, awaiting
// vendor; never summed), findings by check as a donut of counts (seven groups, data/checks.ts) beside findings over time
// by month (or the most flagged vendors when the audit spans too few months for a trend), then Next actions and the
// active recoveries or recent findings. Everything is read from the open audit: no invented figures or activity.
import type { ReactNode } from 'react';
import { Icon } from '../components/Icon';
import { Amount, Button, CountAmount, Monogram, vendorHue, type Hue } from '../components/primitives';
import { OtherCurrencies } from '../components/OtherCurrencies';
import { VerdictWord } from '../components/VerdictWord';
import { AreaChart } from '../v4/shell/HomeCharts';
import { countByCheck, type CheckGroup } from '../data/checks';
import { isOpen, queue } from '../data/derive';
import { company, findings, people, totals, vendorById, type Finding, type Vendor } from '../data/sample';
import { decisionFor, turn } from '../data/recoveries-extra';
import { MONTH_LABELS, day } from '../format';
import { navigate, useHost, useStore } from '../store';
import { approvalRows, isOpenRecovery, liveOf, openDraft, useRecoveryState } from './recoveryStore';

const count = (k: number, word: string, plural = `${word}s`) => `${k.toLocaleString('en-US')} ${k === 1 ? word : plural}`;

type Action = { key: string; v?: Vendor; text: ReactNode; amount?: number; currency?: string; href: string; tone?: 'you' | 'wait' };

/** One colour per check group, from the system hues (the seventh uses the chart ink). */
const GROUP_HUE: Record<string, Hue | 'ink'> = {
  duplicates: 'clay', overpayments: 'plum', unusual: 'slate', bank: 'risk', 'shared-invoice': 'ink',
  'discount-not-taken': 'ochre', 'discount-missed': 'green',
};
const hueClass = (g: CheckGroup) => (GROUP_HUE[g.id] === 'ink' ? 'hue-ink' : `hue-${GROUP_HUE[g.id] ?? 'slate'}`);

/** Findings per calendar month, from the first dated finding's month to the last (empty months stay as zero). */
function byMonth(list: Pick<Finding, 'date'>[]): { key: string; label: string; n: number }[] {
  const keys = list.map((f) => f.date?.slice(0, 7)).filter((k): k is string => !!k && /^\d{4}-\d{2}$/.test(k)).sort();
  if (!keys.length) return [];
  const [y0, m0] = keys[0].split('-').map(Number) as [number, number];
  const [y1, m1] = keys[keys.length - 1].split('-').map(Number) as [number, number];
  const span = (y1 - y0) * 12 + (m1 - m0) + 1;
  const years = y0 !== y1;
  return Array.from({ length: span }, (_, i) => {
    const d = new Date(y0, m0 - 1 + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return { key, label: `${MONTH_LABELS[d.getMonth()]}${years ? ` ’${String(d.getFullYear()).slice(2)}` : ''}`, n: keys.filter((k) => k === key).length };
  });
}

/** Donut of finding counts (not dollars) by check; the centre shows the total. Each nonzero group links to its filter. */
function ChecksDonut({ rows }: { rows: { group: CheckGroup; count: number }[] }) {
  const total = rows.reduce((a, r) => a + r.count, 0);
  const R = 52, C = 2 * Math.PI * R, GAP = rows.filter((r) => r.count).length > 1 ? 1.5 : 0;
  let at = 0;
  return (
    <div className="hd-donut">
      <div className="hd-ring">
        <svg viewBox="0 0 128 128" role="img" aria-label={`Findings by check: ${rows.filter((r) => r.count).map((r) => `${r.group.label} ${r.count}`).join(', ') || 'none'}`}>
          <circle cx="64" cy="64" r={R} className="hd-track" />
          {total > 0 && rows.filter((r) => r.count).map((r) => {
            const len = (r.count / total) * C;
            const seg = <circle key={r.group.id} cx="64" cy="64" r={R} className={`hd-seg ${hueClass(r.group)}`} strokeDasharray={`${Math.max(len - GAP, 0.5)} ${C}`}
              strokeDashoffset={-at} transform="rotate(-90 64 64)"><title>{`${r.group.label}: ${count(r.count, 'finding')}`}</title></circle>;
            at += len;
            return seg;
          })}
        </svg>
        <div className="hd-centre" aria-hidden="true"><b>{total}</b><span>{total === 1 ? 'finding' : 'findings'}</span></div>
      </div>
      <ul className="hd-legend">
        {rows.map(({ group, count: n }) => {
          const inner = <><span className={`dot ${hueClass(group)}`} /><span className="nm">{group.label}</span><b>{n}</b></>;
          return (
            <li key={group.id} title={group.what}>
              {n ? <a href={`#/findings?tab=all&check=${group.id}`} aria-label={`${group.label}: ${count(n, 'finding')}`}>{inner}</a>
                : <span className="zero" aria-label={`${group.label}: no findings`}>{inner}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Home() {
  const { statuses, figures, counts, recoveries } = useStore();
  const host = useHost();
  const rs = useRecoveryState();
  const toReview = queue(statuses, (s) => s === 'Needs review');
  const lead = [...toReview].filter((f) => f.track === 'Recoverable').sort((a, b) => b.amount - a.amount)[0] ?? toReview[0];
  const noFile = !company.source.payments;
  const open = findings.filter((f) => isOpen(statuses[f.id]));

  // Next actions by kind, over the findings still open (to review or needing info).
  const byTrack = (t: string) => open.filter((f) => f.track === t);
  const risk = byTrack('Risk');
  const riskWord = risk.every((f) => f.check === 'bank_account_change') ? ['bank details alert', 'bank details alerts'] : ['payment risk alert', 'payment risk alerts'];
  const kinds = [
    { key: 'errors', n: byTrack('Recoverable').length, label: ['possible payment error', 'possible payment errors'], href: '#/findings?tab=all&track=Recoverable', hue: 'clay' },
    { key: 'risk', n: risk.length, label: riskWord, href: '#/findings?tab=risk', hue: 'risk' },
    { key: 'discounts', n: byTrack('Prevention').length, label: ['discount opportunity', 'discount opportunities'], href: '#/findings?tab=prevention', hue: 'ochre' },
  ].filter((k) => k.n > 0);

  // Recovery steps waiting on someone, live from the recovery store so Home agrees with Recoveries and Approvals.
  const waitingApprovals = approvalRows(rs, recoveries).filter((a) => a.state === 'waiting');
  const live = recoveries.filter(isOpenRecovery).map((r) => ({ r, t: turn(r, liveOf(rs, r.id), !!openDraft(rs, r)) }));
  const actions: Action[] = [
    ...waitingApprovals.map((a) => {
      const mine = !!decisionFor(host?.caseProps(a.findingId) ?? null)?.canApprove;
      return { key: `a-${a.id}`, v: vendorById(a.rec.vendorId), amount: a.rec.requested, currency: a.rec.currency, href: `#/approvals?tab=waiting&id=${a.id}`, tone: 'you' as const,
        text: mine ? 'Approve the refund request' : `Waiting on ${people.approver.name} to approve` };
    }),
    ...live.filter((x) => x.t.who === 'you' || x.t.who === 'approved').map(({ r, t }) => ({ key: `r-${r.id}`, v: vendorById(r.vendorId), amount: r.outstanding || r.requested,
      currency: r.currency, href: `#/recoveries/${r.id}`, tone: 'you' as const, text: t.line })),
    ...live.filter((x) => x.t.who === 'vendor').map(({ r, t }) => ({ key: `v-${r.id}`, v: vendorById(r.vendorId), amount: r.outstanding || r.requested,
      currency: r.currency, href: `#/recoveries/${r.id}`, tone: 'wait' as const, text: t.line })),
  ];

  const checks = countByCheck(findings);
  const months = byMonth(findings);
  const trend = months.length >= 3;
  // Fallback when the audit covers too few months for a trend: the vendors with the most findings.
  const flaggedVendors = [...findings.reduce((m, f) => m.set(f.vendorId, (m.get(f.vendorId) ?? 0) + 1), new Map<string, number>())]
    .sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ v: vendorById(id), n }));
  const recent = [...findings].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).slice(0, 5);

  return (
    <div className="page home hv">
      <div className="phead">
        <div className="trow">
          <h1>Payment review</h1>
          {!noFile && counts.findings > 0 && (
            <span className="acts">
              <Button kind="primary" onClick={() => navigate(lead ? `#/findings?open=${lead.id}` : '#/findings')}>Review findings<Icon name="arrowR" /></Button>
            </span>
          )}
        </div>
        {!noFile && (
          <p className="hv-meta">
            {company.name} · {company.source.covers} · {count(company.source.payments, 'payment')} · {count(company.source.vendors, 'vendor')} · from {company.source.name}
          </p>
        )}
        {!noFile && company.source.short === 'Sample' && (
          <p className="hv-sample" role="note">
            <b>These are made-up sample payments.</b> Try every step safely: press <b>Review findings</b>, check the first one, and
            follow it until the money comes back. When you’re ready, press <b>Import payments</b> to check your own.
          </p>
        )}
        {/* Findings the plan hides are named up front: an owner who sees three small discounts should not conclude that is all Reclaim found. */}
        {!noFile && host.lockedCount > 0 && (
          <p className="hv-sample" role="note">
            <b>Reclaim found {findings.length + host.lockedCount} findings in this file.</b> Your plan shows the {findings.length} smallest;
            the other {host.lockedCount} are hidden. Hidden ones can include duplicates and overpayments you could ask to get back.{' '}
            <a className="h-link" href="#/plans">See plans</a>
          </p>
        )}
        {/* What the checks could not cover stays in view: a reader should not have to open a fold to learn a limit. */}
        {!noFile && !!company.source.coverageNotes?.length && (
          <ul className="hv-limits" aria-label="Coverage notes">{company.source.coverageNotes.map((t) => <li key={t}>{t}</li>)}</ul>
        )}
      </div>

      {noFile ? (
        <section className="h-card hv-empty">
          <p className="t-heading">No payments yet</p>
          <p className="ink-2">Import a CSV of payments. Reclaim checks it for duplicate payments, overpayments, bank detail changes and missed discounts.</p>
          <Button kind="primary" onClick={host.importPayments} disabled={!host.canImport}><Icon name="plus" />Import payments</Button>
        </section>
      ) : (
        <>
          <section className="hv-money" aria-label="Money coming back">
            <a href={lead ? `#/findings?open=${lead.id}` : '#/findings'} className="h-card hv-fig">
              <span className="lbl">Findings to review</span>
              <span className="val">{counts.findings.toLocaleString('en-US')}</span>
              <span className="sub">{counts.findings ? (counts.findings === findings.length ? 'None reviewed yet' : `${findings.length - counts.findings} of ${findings.length} reviewed`) : findings.length ? 'All reviewed' : 'Nothing flagged'}</span>
            </a>
            <a href="#/recoveries" className="h-card hv-fig">
              <span className="lbl">Ready to request</span>
              <span className="val"><CountAmount cents={figures['Ready to request']} currency="USD" /></span>
              <span className="sub">Evidence verified</span>
            </a>
            <a href="#/recoveries" className="h-card hv-fig">
              <span className="lbl">Returned</span>
              <span className={`val${figures.Returned > 0 ? ' returned-ink' : ''}`}><CountAmount cents={figures.Returned} currency="USD" /></span>
              <OtherCurrencies list={totals.others.returned} />
            </a>
            <a href="#/recoveries" className="h-card hv-fig">
              <span className="lbl">Awaiting vendor</span>
              <span className="val"><CountAmount cents={figures.Outstanding} currency="USD" /></span>
              <span className="sub">Requested, not yet back</span>
            </a>
            <p className="hv-money-note ink-3">Every recovery to date. Ready to request means the evidence is verified; flagged amounts aren’t counted until then.</p>
          </section>

          <section className="hv-charts">
            <article className="h-card hv-card" aria-labelledby="hv-checks">
              <h2 id="hv-checks" className="hv-h2">Findings by check</h2>
              <p className="hv-cap">Number of findings, not dollars{host.lockedCount > 0 && ` · only the ${findings.length} your plan shows`}</p>
              <ChecksDonut rows={checks} />
            </article>

            {trend ? (
              <article className="h-card hv-card hv-trend hue-plum" aria-labelledby="hv-time">
                <h2 id="hv-time" className="hv-h2">Findings over time</h2>
                <p className="hv-cap">By month of the flagged payment · peak {Math.max(...months.map((m) => m.n))} in a month</p>
                <AreaChart values={months.map((m) => m.n)} labels={months.map((m, i) => (months.length > 8 && i % 2 ? '' : m.label))}
                  title={`Findings by month: ${months.map((m) => `${m.label} ${m.n}`).join(', ')}`} />
              </article>
            ) : (
              <article className="h-card hv-card" aria-labelledby="hv-vendors">
                <h2 id="hv-vendors" className="hv-h2">Most flagged vendors</h2>
                <p className="hv-cap">{months.length ? `This audit covers ${count(months.length, 'month')}, too few for a trend` : 'Findings by vendor'}</p>
                {flaggedVendors.length ? (
                  <ul className="hv-rows">
                    {flaggedVendors.map(({ v, n }) => (
                      <li key={v.id}>
                        <a href={`#/vendors/${v.id}`}>
                          <Monogram initials={v.initials} hue={vendorHue(v.id)} />
                          <span className="nm">{v.name}</span>
                          <span className="hv-n">{count(n, 'finding')}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : <p className="ink-3">No vendor has a finding.</p>}
              </article>
            )}
          </section>

          <section className="hv-grid">
            <article className="h-card hv-card" aria-labelledby="hv-next">
              <h2 id="hv-next" className="hv-h2">Next actions</h2>
              {kinds.length > 0 && (
                <ul className="hv-kinds">
                  {kinds.map((k) => (
                    <li key={k.key}><a href={k.href}><span className={`dot hue-${k.hue}`} /><b>{k.n}</b> {k.n === 1 ? k.label[0] : k.label[1]}<Icon name="chevR" /></a></li>
                  ))}
                </ul>
              )}
              {actions.length > 0 && (
                <ul className="hv-acts">
                  {actions.slice(0, 4).map((a) => (
                    <li key={a.key}>
                      <a href={a.href}>
                        {a.v && <Monogram initials={a.v.initials} hue={vendorHue(a.v.id)} />}
                        <span className="tx"><b>{a.v?.name}</b><span>{a.text}</span></span>
                        {a.amount !== undefined && <Amount cents={a.amount} currency={a.currency ?? 'USD'} />}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {!kinds.length && !actions.length && <p className="ink-3">Nothing is waiting on you.</p>}
            </article>

            {live.length > 0 ? (
              <article className="h-card hv-card" aria-labelledby="hv-recent">
                <h2 id="hv-recent" className="hv-h2">Active recoveries <a className="h-link" href="#/recoveries">All<Icon name="chevR" /></a></h2>
                <ul className="hv-rows">
                  {live.slice(0, 5).map(({ r, t }) => (
                    <li key={r.id}>
                      <a href={`#/recoveries/${r.id}`}>
                        <Monogram initials={vendorById(r.vendorId).initials} hue={vendorHue(r.vendorId)} />
                        <span className="tx"><b>{vendorById(r.vendorId).name}</b><span>{t.line && t.line !== r.status ? `${r.status} · ${t.line}` : r.status}</span></span>
                        <Amount cents={r.outstanding || r.requested} currency={r.currency} />
                      </a>
                    </li>
                  ))}
                </ul>
              </article>
            ) : recent.length > 0 && (
              <article className="h-card hv-card" aria-labelledby="hv-recent">
                <h2 id="hv-recent" className="hv-h2">Recent findings <a className="h-link" href="#/findings?tab=all">All<Icon name="chevR" /></a></h2>
                <ul className="hv-rows">
                  {recent.map((f) => {
                    const v = vendorById(f.vendorId);
                    return (
                      <li key={f.id}>
                        <a href={`#/findings?open=${f.id}`}>
                          <Monogram initials={v.initials} hue={vendorHue(v.id)} />
                          <span className="tx"><b>{v.name}</b><span>{f.type} · {day(f.date)} · <VerdictWord word={f.verdict.word} unconfirmed={false} /></span></span>
                          <Amount cents={f.amount} currency={f.currency} />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </article>
            )}
          </section>

          <details className="hv-notes">
            <summary>About this data</summary>
            <p>{company.source.name} · last import {company.source.synced}{host.lockedCount > 0 && ` · ${host.lockedCount} more findings locked on your plan`}</p>
            {!!company.source.currencyNotes?.length && <ul aria-label="Currency notes">{company.source.currencyNotes.map((t) => <li key={t}>{t}</li>)}</ul>}
          </details>
        </>
      )}
    </div>
  );
}
