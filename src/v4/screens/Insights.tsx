// #/insights, laid out as Mercury 25 (Insights: title + chip, toolbar chips, timeline brush), then — in place of the
// old vendor chart and AI trends, which were hard to read (2026-12-06) — "At a glance": plain-language cards on the money
// that came back and from which case, what went wrong and what went right, the mistakes that happen most, the vendors
// you pay most and the vendors with the most mistakes. The lower cards (price creep, discounts, paid to vendors) follow.
// Drawn with the system (.chip pickers, ghost buttons, .card, chart tokens). The date chip picks the months
// "Your payment patterns" counts. Amounts in different currencies are never added: the glance figures are USD only.
import { useState, type ReactNode } from 'react';
import type { CaseState } from '@/ledger/caseState';
import { validSettlements } from '@/recovery/financials';
import { Icon, type IconName } from '../components/Icon';
import { Amount, Button } from '../components/primitives';
import { creep, discountCapture, otherCurrencyVendors, otherVendors, paidCurrency, paidToVendors, topVendors } from '../data/insights-extra';
import { company, findings, me, payments, vendorById, type Finding, type Status, type Vendor } from '../data/sample';
import { checkGroupOf, countByCheck } from '../data/checks';
import { day, money, MONTH_LABELS } from '../format';
import { useHost, useStore } from '../store';
import '../styles/insights.css';
import './insightsGlance.css';

const pct = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;
const avg = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);

/** The data's year and its last month (the newest payment's), and the date chip's ranges: Jan, last 6 and last 3 months. */
function span() {
  const latest = payments[0]?.date ?? '';
  const year = latest.slice(0, 4);
  const LAST = Math.max(0, Number(latest.slice(5, 7)) - 1);
  const ranges = [...new Set([0, LAST - 5, LAST - 2].filter((m) => m >= 0))].map((from) => ({ from, label: `${MONTH_LABELS[from]} 1 – ${day(latest)}` }));
  return { year, LAST, ranges };
}
/** A picker .chip with a caret; a native select underneath, so it is a real, keyboard-usable filter. */
function Chip({ label, value, onChange, options, icon }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][]; icon?: IconName }) {
  return (
    <label className="chip pick">
      {icon && <Icon name={icon} />}
      <span>{options.find(([v]) => v === value)?.[1]}</span>
      <Icon name="chevD" className="chip-caret" />
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  );
}

/** Mercury 25's timeline brush: Jan of the year before to Dec of the data's year, the selected months boxed in the accent. */
function Brush({ from, label, year, LAST }: { from: number; label: string; year: string; LAST: number }) {
  const months = [...MONTH_LABELS, ...MONTH_LABELS].map((m, i) => ({ m, i: i - 12 })); // i: month index in the data's year
  return (
    <div className="brush" aria-label={`Showing ${label}, ${year}`}>
      {months.map(({ m, i }) => {
        const sel = i >= from && i <= LAST;
        return (
          <span key={i} className={`mo ${sel ? 'in' : ''} ${i === from ? 'first' : ''} ${i === LAST ? 'last' : ''} ${i === -12 || i > LAST ? 'faded' : ''}`}>
            {i === 0 && <em className="yr">{year}</em>}
            {i === -12 && <em className="yr">{Number(year) - 1}</em>}
            {i === from && <em className="sel">{label.replace(' – ', ' - ')}</em>}
            {m}
          </span>
        );
      })}
    </div>
  );
}

/** Statuses a reviewer reaches only by confirming the finding (Recoverable: Ready to request onward). Everything else the
 *  checks raised is flagged, not a confirmed mistake. Dismissed findings are left out of both. */
const CONFIRMED: Status[] = ['Ready to request', 'Approved', 'With vendor', 'Vendor agreed', 'Partly returned', 'Returned', 'Closed (nothing returned)'];
const top = <K,>(xs: K[], n: number) => [...xs.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map<K, number>())].sort((a, b) => b[1] - a[1]).slice(0, n);
const plural = (k: number, w: string) => `${k.toLocaleString('en-US')} ${k === 1 ? w : `${w}s`}`;

/** "Your payment patterns" (visual restoration 2026-12-06): the open audit's findings dated in the selected range, by
 *  type, by check and by vendor, with flagged and confirmed kept apart. Counts only; nothing is projected. */
function PaymentPatterns({ from, year, latest }: { from: number; year: string; latest: string }) {
  const { statuses } = useStore();
  const start = `${year}-${String(from + 1).padStart(2, '0')}-01`;
  const inRange = findings.filter((f) => f.date >= start && f.date <= latest && statuses[f.id] !== 'Dismissed');
  const confirmed = (list: Finding[]) => list.filter((f) => CONFIRMED.includes(statuses[f.id])).length;
  const [lead] = top(inRange.map((f) => f.type), 1);
  const checks = countByCheck(inRange).filter((c) => c.count > 0).sort((a, b) => b.count - a.count).slice(0, 3);
  const flagged = top(inRange.map((f) => f.vendorId), 3);
  const nConfirmed = confirmed(inRange);
  return (
    <section className="patterns" aria-labelledby="ins-patterns">
      <div className="pt-head">
        <h2 id="ins-patterns">Your payment patterns</h2>
        <span className="ink-3">{plural(inRange.length, 'finding')} flagged · {nConfirmed.toLocaleString('en-US')} confirmed as {nConfirmed === 1 ? 'a mistake' : 'mistakes'}</span>
      </div>
      {inRange.length === 0 ? <p className="ink-3">No findings are dated in this range.</p> : (
        <div className="pt-grid">
          <div className="card pt-card">
            <p className="t-label ink-3">Most common finding</p>
            <p className="pt-lead">{lead[0]}</p>
            <p className="ink-2">{plural(lead[1], 'finding')} flagged · {confirmed(inRange.filter((f) => f.type === lead[0]))} confirmed</p>
          </div>
          <div className="card pt-card">
            <p className="t-label ink-3">Top recurring issues</p>
            <ul className="pt-rows">
              {checks.map(({ group, count }) => {
                const c = confirmed(inRange.filter((f) => checkGroupOf(f) === group));
                return (
                  <li key={group.id}><a href={`#/findings?tab=all&check=${group.id}`}><span className="nm">{group.label}</span>
                    <span className="ink-3">{c ? `${c} confirmed · ` : ''}{count} flagged</span></a></li>
                );
              })}
            </ul>
          </div>
          <div className="card pt-card">
            <p className="t-label ink-3">Vendors with the most flags</p>
            <ul className="pt-rows">
              {flagged.map(([id, n]) => (
                <li key={id}><a href={`#/vendors/${id}`}><span className="nm">{vendorById(id).name}</span>
                  <span className="ink-3">{n} flagged</span></a></li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <p className="pt-note ink-3">Flagged means a check raised it; confirmed means a reviewer agreed it is a payment mistake. Dismissed findings are left out.</p>
    </section>
  );
}

/** Insights reads the largest vendor's months; with no payments yet there is nothing to read. */
export function Insights() {
  return creep.vendor ? <InsightsBody lead={creep.vendor} /> : <div className="page"><div className="phead"><div className="trow"><h1>Insights</h1></div></div><p className="ink-3">Insights appear once your payments are imported.</p></div>;
}

function InsightsBody({ lead }: { lead: Vendor }) {
  const { showToast } = useStore();
  const { year, LAST, ranges } = span();
  const [readingDone, setReadingDone] = useState(false);
  const [rangeIx, setRangeIx] = useState(0);
  const range = ranges[rangeIx] ?? ranges[0];
  // The price-creep card: the lead vendor's latest month, its flagged parts, and its months before.
  const t = creep.trend;
  const cv = creep.vendor ?? lead;
  const cm = creep.months[creep.flagMonth] ?? 0;
  const cFlagged = creep.flags.reduce((a, f) => a + f.amount, 0);
  const cPrior = creep.months.slice(0, creep.flagMonth);

  return (
    <div className="v4-ins">
      <div className="head">
        <h1>Insights</h1>
        <span className="src">{company.source.name} · synced {company.source.synced}</span>
      </div>

      <div className="toolbar">
        <Chip label="Dates" value={String(rangeIx)} onChange={(x) => setRangeIx(Number(x))} options={ranges.map((r, i) => [String(i), r.label])} />
      </div>

      <Brush from={range.from} label={range.label} year={year} LAST={LAST} />

      <PaymentPatterns from={range.from} year={year} latest={payments[0]?.date ?? ''} />

      <AtAGlance />

      <div className="lower">
        {t && (
          <section className="card">
            <h2 className="card-title">Price creep <a className="btn icon" href={`#/vendors/${cv.id}`} aria-label={`Open ${cv.name}`} title={`Open ${cv.name}`}><Icon name="arrowUR" /></a></h2>
            <p className="k">{cv.name}, average bill</p>
            <Amount className="big t-figure" cents={t.recentAvg} currency={t.currency} />
            <p className="d">Up {Math.round(t.pct * 100)}% since {MONTH_LABELS[t.recentFrom]} · {t.bills} bills</p>
            <div className={`readout ${readingDone ? 'ok' : ''}`}>
              {creep.flags.length
                ? creep.flags.map((f) => <p key={f.href + f.label}>{MONTH_LABELS[creep.flagMonth]}’s <Amount cents={cm} currency={cv.currency} /> includes <Amount cents={f.amount} currency={cv.currency} />, {f.label}. <a className="inline-act" href={f.href}>Open</a></p>)
                : <p>Nothing in {MONTH_LABELS[creep.flagMonth]}’s <Amount cents={cm} currency={cv.currency} /> is flagged.</p>}
              {creep.flags.length > 0 && <p>Without {creep.flags.length === 1 ? 'it' : 'them'}, {MONTH_LABELS[creep.flagMonth]} is <Amount cents={cm - cFlagged} currency={cv.currency} />{cPrior.length > 0 && <>, against the {MONTH_LABELS[0]}–{MONTH_LABELS[creep.flagMonth - 1]} average of <Amount cents={avg(cPrior)} currency={cv.currency} /></>}.</p>}
              <p className="by">From your {company.source.short} bills{readingDone ? ` · reviewed by ${me.name}` : ''}
                {!readingDone && <Button kind="ghost" onClick={() => {
                  setReadingDone(true);
                  showToast({ message: 'Reading marked reviewed', undo: () => setReadingDone(false) });
                }}>Mark reviewed</Button>}
              </p>
            </div>
          </section>
        )}

        {discountCapture.length > 0 && <section className="card">
          <h2 className="card-title">Early-payment discounts</h2>
          <p className="k">Bills in {year} with no missed-discount finding</p>
          <ul className="bars">
            {discountCapture.map((d) => {
              const dv = vendorById(d.vendorId);
              return (
                <li key={d.vendorId}>
                  <a href={`#/vendors/${dv.id}`}>
                    <span className="nm">{dv.name}</span><span className="v">{d.taken} of {d.of}</span><span className="p">{d.terms.split(',')[0]}</span>
                    <span className="bar"><b style={{ width: `${(d.taken / d.of) * 100}%` }} /></span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>}

        <section className="card">
          <h2 className="card-title">Paid to vendors</h2>
          <p className="k">{year}, {company.source.vendors} vendors</p>
          <Amount className="big t-figure" cents={paidToVendors} currency={paidCurrency} />
          <ul className="bars">
            {topVendors.map((tv) => (
              <li key={tv.id}>
                <a href={`#/vendors/${tv.id}`}>
                  <span className="nm">{tv.name}</span><Amount className="v" cents={tv.paidThisYear} currency={tv.currency} /><span className="p">{pct(tv.paidThisYear, paidToVendors)}</span>
                  <span className="bar"><b style={{ width: pct(tv.paidThisYear, topVendors[0].paidThisYear) }} /></span>
                </a>
              </li>
            ))}
            {otherVendors.count > 0 && <li className="rest">
              <span>
                <span className="nm">{otherVendors.count} other vendors</span><Amount className="v" cents={otherVendors.paid} currency={paidCurrency} /><span className="p">{pct(otherVendors.paid, paidToVendors)}</span>
              </span>
            </li>}
          </ul>
          {/* Shares are of one currency's total; vendors paid in other currencies are named here, never added in. */}
          {otherCurrencyVendors.length > 0 && <p className="d">
            {paidCurrency === 'USD' ? 'US dollars only' : `${paidCurrency} only`}. Not counted: {otherCurrencyVendors.map((o) => `${o.name}${o.supplierId ? '' : ` (${o.currency})`} ${money(o.paidThisYear, o.currency)}`).join('; ')}. Amounts in different currencies are not added together.
          </p>}
        </section>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- at a glance (2026-12-06) */

const usd = (cents: number) => money(cents, 'USD');
const DAY_MS = 864e5;

/** A thin bar for a share of the largest row. */
const Bar = ({ part, of, tone }: { part: number; of: number; tone?: 'ok' | 'warn' }) => (
  <span className={`gl-bar${tone ? ` ${tone}` : ''}`} aria-hidden="true"><b style={{ width: `${of > 0 ? Math.max(3, Math.round((part / of) * 100)) : 0}%` }} /></span>
);

function GlanceCard({ title, icon, children, wide = false }: { title: string; icon: IconName; children: ReactNode; wide?: boolean }) {
  return (
    <section className={`card gl-card${wide ? ' wide' : ''}`}>
      <h3 className="gl-title"><Icon name={icon} />{title}</h3>
      {children}
    </section>
  );
}

/** Days from the request going out to the last money back on a case, from the case itself, when both are known. */
function daysToMoney(state: CaseState | undefined): number | null {
  const sent = state?.recoveryRequestedAt;
  const last = state ? Math.max(0, ...validSettlements(state).map((x) => x.settledAt)) : 0;
  if (!sent || !last) return null;
  return Math.max(0, Math.round((last - sent) / DAY_MS));
}

function AtAGlance() {
  const { statuses, recoveries } = useStore();
  const host = useHost();
  const live = findings.filter((f) => statuses[f.id] !== 'Dismissed');
  const usdRecs = recoveries.filter((r) => r.currency === 'USD');
  const back = usdRecs.reduce((a, r) => a + r.returned, 0);
  const asked = usdRecs.reduce((a, r) => a + r.requested, 0);
  const outstanding = usdRecs.filter((r) => !['Returned', 'Closed (nothing returned)'].includes(r.status)).reduce((a, r) => a + r.outstanding, 0);
  const paidBack = usdRecs.filter((r) => r.returned > 0).sort((a, b) => b.returned - a.returned);
  const finished = usdRecs.filter((r) => r.status === 'Returned' || r.status === 'Closed (nothing returned)');
  const perCase = paidBack.length ? Math.round(back / paidBack.length) : 0;

  // Mistakes by kind: how often, and how much money they touched (USD findings only).
  const kinds = [...live.reduce((m, f) => {
    const k = m.get(f.type) ?? { type: f.type, n: 0, cents: 0, confirmed: 0 };
    k.n += 1; if (f.currency === 'USD') k.cents += f.amount;
    if (!['Needs review', 'Needs info'].includes(statuses[f.id])) k.confirmed += 1;
    return m.set(f.type, k);
  }, new Map<string, { type: string; n: number; cents: number; confirmed: number }>()).values()].sort((a, b) => b.n - a.n || b.cents - a.cents);
  const topKinds = kinds.slice(0, 5);

  // Vendors with the most mistakes, and the vendors paid most.
  const byVendor = [...live.reduce((m, f) => {
    const k = m.get(f.vendorId) ?? { id: f.vendorId, n: 0, cents: 0 };
    k.n += 1; if (f.currency === 'USD') k.cents += f.amount;
    return m.set(f.vendorId, k);
  }, new Map<string, { id: string; n: number; cents: number }>()).values()].sort((a, b) => b.n - a.n || b.cents - a.cents).slice(0, 5);
  const paidMost = topVendors.slice(0, 5);

  // What went wrong and what went right, in sentences.
  const flaggedVendors = new Set(live.map((f) => f.vendorId));
  const cleanPayments = payments.filter((p) => !p.findingId).length;
  const closedEmpty = usdRecs.filter((r) => r.status === 'Closed (nothing returned)');
  const wrong: ReactNode[] = [];
  const right: ReactNode[] = [];
  if (topKinds[0]) wrong.push(<><b>{topKinds[0].type}</b> {topKinds[0].type.endsWith('s') ? 'are' : 'is'} your most common mistake: {topKinds[0].n} time{topKinds[0].n === 1 ? '' : 's'}{topKinds[0].cents ? <>, touching <b>{usd(topKinds[0].cents)}</b></> : null}.</>);
  if (byVendor[0]) wrong.push(<><b>{vendorById(byVendor[0].id).name}</b> had the most problems: {byVendor[0].n} finding{byVendor[0].n === 1 ? '' : 's'}.</>);
  for (const r of closedEmpty.slice(0, 2)) {
    const note = host.caseProps(r.findingId)?.state.recoveryOutcomeNote;
    wrong.push(<><b>{vendorById(r.vendorId).name}</b> didn’t pay back {usd(r.requested)}{note ? <>: {note}</> : '.'}</>);
  }
  const stuck = usdRecs.filter((r) => r.status === 'With vendor' || r.status === 'Partly returned');
  if (stuck.length) wrong.push(<>{stuck.length} case{stuck.length === 1 ? ' is' : 's are'} still waiting on the vendor, with <b>{usd(outstanding)}</b> outstanding.</>);
  for (const r of paidBack.slice(0, 3)) {
    const d = daysToMoney(host.caseProps(r.findingId)?.state);
    right.push(<><b>{vendorById(r.vendorId).name}</b> {r.status === 'Returned' ? 'paid back' : 'has returned'} <b>{usd(r.returned)}</b>{r.status === 'Partly returned' ? ` of ${usd(r.requested)} so far` : ''}{d !== null ? ` · ${d} day${d === 1 ? '' : 's'} from request to money back` : ''}.</>);
  }
  if (payments.length) right.push(<><b>{cleanPayments.toLocaleString('en-US')} of {payments.length.toLocaleString('en-US')}</b> payments ({Math.round((cleanPayments / payments.length) * 100)}%) had no problem at all.</>);
  if (flaggedVendors.size < company.source.vendors) right.push(<>{company.source.vendors - flaggedVendors.size} of your {company.source.vendors} vendors had no findings.</>);

  return (
    <section className="ins-glance" aria-labelledby="ins-glance">
      <div className="pt-head">
        <h2 id="ins-glance">At a glance</h2>
        <span className="ink-3">What came back, what went wrong and who it involved · US dollars</span>
      </div>

      <div className="gl-money" role="group" aria-label="Money back">
        <div className="gl-fig ok"><span className="lbl">Money recovered</span><Amount className="t-figure" cents={back} currency="USD" /><span className="sub">{paidBack.length ? `from ${paidBack.length} case${paidBack.length === 1 ? '' : 's'}` : 'Nothing returned yet'}</span></div>
        <div className="gl-fig"><span className="lbl">Average per case paid back</span><Amount className="t-title" cents={perCase} currency="USD" /><span className="sub">{paidBack.length ? 'money back ÷ cases that paid' : '—'}</span></div>
        <div className="gl-fig"><span className="lbl">Still outstanding</span><Amount className="t-title" cents={outstanding} currency="USD" /><span className="sub">asked for, not back yet</span></div>
        <div className="gl-fig"><span className="lbl">Cases finished</span><span className="t-title gl-num">{finished.length} of {usdRecs.length}</span><span className="sub">{asked ? `${Math.round((back / asked) * 100)}% of what you asked for is back` : 'No requests yet'}</span></div>
      </div>

      <div className="gl-grid">
        <GlanceCard title="Money back, case by case" icon="recoveries" wide>
          {usdRecs.length === 0 ? <p className="ink-3">No recovery cases yet. Confirm a finding and add its evidence to start one.</p> : (
            <ul className="gl-rows gl-cases">
              {[...usdRecs].sort((a, b) => b.returned - a.returned || b.requested - a.requested).map((r) => (
                <li key={r.id}>
                  <a href={`#/recoveries/${r.id}`}>
                    <span className="nm">{vendorById(r.vendorId).name}<span className="ink-3"> · {findings.find((f) => f.id === r.findingId)?.type ?? 'Recovery'}</span></span>
                    <span className={`gl-st${r.returned > 0 ? ' ok' : r.status === 'Closed (nothing returned)' ? ' no' : ''}`}>{r.status}</span>
                    <span className="v"><b>{usd(r.returned)}</b><span className="ink-3"> of {usd(r.requested)}</span></span>
                    <Bar part={r.returned} of={r.requested} tone={r.returned > 0 ? 'ok' : undefined} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </GlanceCard>

        <GlanceCard title="What went wrong" icon="info">
          {wrong.length ? <ul className="gl-say bad">{wrong.map((w, i) => <li key={i}>{w}</li>)}</ul> : <p className="ink-3">Nothing so far.</p>}
        </GlanceCard>
        <GlanceCard title="What went right" icon="check">
          {right.length ? <ul className="gl-say good">{right.map((w, i) => <li key={i}>{w}</li>)}</ul> : <p className="ink-3">Nothing to report yet.</p>}
        </GlanceCard>

        <GlanceCard title="Most frequent mistakes" icon="findings">
          {topKinds.length === 0 ? <p className="ink-3">No mistakes found.</p> : (
            <ul className="gl-rows">
              {topKinds.map((k) => (
                <li key={k.type}><a href={`#/findings?tab=all`}>
                  <span className="nm">{k.type}</span><span className="v"><b>{k.n}×</b>{k.cents ? <span className="ink-3"> · {usd(k.cents)}</span> : null}</span>
                  <Bar part={k.n} of={topKinds[0]!.n} tone="warn" />
                </a></li>
              ))}
            </ul>
          )}
        </GlanceCard>
        <GlanceCard title="Vendors with the most mistakes" icon="store">
          {byVendor.length === 0 ? <p className="ink-3">No vendor had a finding.</p> : (
            <ul className="gl-rows">
              {byVendor.map((x) => (
                <li key={x.id}><a href={`#/vendors/${x.id}`}>
                  <span className="nm">{vendorById(x.id).name}</span><span className="v"><b>{x.n}</b><span className="ink-3"> finding{x.n === 1 ? '' : 's'}{x.cents ? ` · ${usd(x.cents)}` : ''}</span></span>
                  <Bar part={x.n} of={byVendor[0]!.n} tone="warn" />
                </a></li>
              ))}
            </ul>
          )}
        </GlanceCard>
        <GlanceCard title="Vendors you pay most" icon="payments">
          {paidMost.length === 0 ? <p className="ink-3">No payments yet.</p> : (
            <ul className="gl-rows">
              {paidMost.map((v: Vendor) => (
                <li key={v.id}><a href={`#/vendors/${v.id}`}>
                  <span className="nm">{v.name}</span><span className="v"><b>{money(v.paidThisYear, v.currency)}</b><span className="ink-3"> · {v.payments} payment{v.payments === 1 ? '' : 's'}</span></span>
                  <Bar part={v.paidThisYear} of={paidMost[0]!.paidThisYear} />
                </a></li>
              ))}
            </ul>
          )}
        </GlanceCard>
      </div>
    </section>
  );
}
