// #/insights, laid out as Mercury 25 (Insights: title + chip, toolbar chips, timeline brush, three figures with the
// Month select, three AI trends beside a dot-grid bar chart, disclaimer, lower cards) with Mercury 21's card content
// (figure, rows with thin bars) in the lower cards. Leak-focused only (D12).
// Drawn with the system (.chip pickers, ghost buttons, .card, chart tokens).
// The toolbar's vendor and date chips and the Month select are real filters over the live data: they pick whose months
// the figures and chart show, which months, and month or quarter bars. The three figures sit side by side, never summed.
// Months run Jan to the newest payment's month, in that payment's year.
import { useState } from 'react';
import { SentenceText, isRecordId } from '../components/EvidenceChip';
import { Icon, type IconName } from '../components/Icon';
import { Amount, Button, WithAmounts, LEAK_HUE } from '../components/primitives';
import { creep, discountCapture, leakInsights, otherCurrencyVendors, otherVendors, paidCurrency, paidToVendors, topVendors, type LeakInsight } from '../data/insights-extra';
import { flaggedParts, type FlagPart } from '../data/vendors-extra';
import { company, findings, me, payments, vendorById, vendors, type Finding, type Status, type Vendor } from '../data/sample';
import { checkGroupOf, countByCheck } from '../data/checks';
import { day, money, moneyAxis, MONTH_LABELS } from '../format';
import { useStore } from '../store';
import '../styles/insights.css';

const pct = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;
const avg = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);
const total = (fs: FlagPart[]) => fs.reduce((a, f) => a + f.amount, 0);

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

function Trend({ i, onReview }: { i: LeakInsight; onReview?: () => void }) {
  const cut = i.sentence.lastIndexOf(' ') + 1;
  return (
    <div className={`item hue-${LEAK_HUE[i.kind] ?? 'slate'} ${i.reviewed ? 'done' : ''}`}>
      <Icon name={i.kind === 'Price creep' || i.kind === 'Unusual amount' || i.kind === 'Concentration' ? 'arrowUR' : 'info'} />
      <div>
        <h3>
          {i.kind}
          {/* Mercury's trends end in prose; the next steps show on hover or focus only. */}
          <span className="links">
            <a className="btn ghost" href={i.action.href}>{i.action.label}</a>
            {onReview && <Button kind="ghost" onClick={onReview}>Mark reviewed</Button>}
          </span>
        </h3>
        <p>
          {'chip' in i.evidence
            ? <SentenceText s={{ text: `${i.sentence}.`, chips: [i.evidence.chip] }} />
            : <><WithAmounts text={i.sentence.slice(0, cut)} /><span className="nowrap"><WithAmounts text={i.sentence.slice(cut)} />. <a className={`src ${isRecordId(i.evidence.link) ? 'mono' : ''}`} href={i.evidence.href}>{i.evidence.link}</a></span></>}
        </p>
      </div>
    </div>
  );
}

type Bucket = { label: string; total: number; flags: FlagPart[] };

/** Payments per bucket on Mercury 25's dot grid, in the chart tokens: earlier buckets are history (--chart-2), the
 *  latest is the series (--chart-1) with the line through the tops. Any bucket's flagged parts (open findings and
 *  recoveries in its payments) show in --chart-flag, each linking to its case. */
function Chart({ v, buckets }: { v: Vendor; buckets: Bucket[] }) {
  const W = 820, H = 462, L = 58, R = 816, T = 29.5, B = 381; // plot box, from Mercury 25's chart
  const step = [100000, 200000, 250000, 500000, 800000, 1000000, 1500000, 2000000, 2500000, 4000000, 5000000, 8000000, 10000000, 20000000]
    .find((s) => s * 3 >= Math.max(...buckets.map((b) => b.total))) ?? 40000000;
  const max = step * 3;
  const y = (c: number) => B - (c / max) * (B - T);
  const pitch = (R - L) / buckets.length;
  const x = (i: number) => L + pitch * (i + 0.5);
  const bw = Math.min(45, pitch * 0.62);
  let acc = 0;
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Paid to ${v.name}, ${buckets.map((b) => `${b.label} ${money(b.total, v.currency)}`).join(', ')}`}>
      <defs>
        <pattern id="e-dots" x={L + 0.75} y={T} width="13.32" height="14.59" patternUnits="userSpaceOnUse"><circle r="1.35" className="dot" /></pattern>
      </defs>
      <rect x={L} y={T - 1} width={R - L + 2} height={B - T + 2} fill="url(#e-dots)" />
      {[0, 1, 2, 3].map((n) => (
        <g key={n}>
          <rect className={n ? 'grid' : 'base'} x={L} y={y(n * step) - 0.5} width={R - L} height="1" />
          <text className="ax" x="0" y={y(n * step) + 4}>{v.currency === 'USD' ? (n ? `$${(n * step) / 100000}K` : '$0') : moneyAxis(n * step, v.currency)}</text>
        </g>
      ))}
      {buckets.map((b, i) => {
        const base = b.total - total(b.flags);
        acc = base;
        return (
          <g key={b.label} className={i === buckets.length - 1 ? 'series' : 'hist'}>
            <rect className="bar" x={x(i) - bw / 2} y={y(base)} width={bw} height={B - y(base)} />
            <text className="ax" x={x(i)} y={H - 12} textAnchor="middle">{b.label}</text>
            {b.flags.map((f) => {
              const lo = acc; acc += f.amount;
              return (
                <a key={f.href} href={f.href} aria-label={`${money(f.amount, v.currency)}, ${f.label}`}>
                  <title>{`${money(f.amount, v.currency)} · ${f.label}`}</title>
                  <rect className="flag" x={x(i) - bw / 2} y={y(acc)} width={bw} height={y(lo) - y(acc)} />
                </a>
              );
            })}
          </g>
        );
      })}
      <polyline className="line" points={buckets.map((b, i) => `${x(i)},${y(b.total)}`).join(' ')} />
      {buckets.map((b, i) => <circle key={b.label} className={b.flags.length ? 'pt flag' : 'pt'} cx={x(i)} cy={y(b.total)} r="3" />)}
    </svg>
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
  // "Reviewed" is session-only.
  const [reviewed, setReviewed] = useState<Record<string, boolean>>(() => Object.fromEntries(leakInsights.map((i) => [i.id, i.reviewed])));
  const [readingDone, setReadingDone] = useState(false);
  const [all, setAll] = useState(false);
  const [vid, setVid] = useState(lead.id);
  const [rangeIx, setRangeIx] = useState(0);
  const [by, setBy] = useState<'month' | 'quarter'>('month');

  const list = leakInsights.map((i) => ({ ...i, reviewed: !!reviewed[i.id] }));
  const fresh = list.filter((i) => !i.reviewed);
  const done = list.filter((i) => i.reviewed);
  const review = (i: LeakInsight) => {
    setReviewed((r) => ({ ...r, [i.id]: true }));
    showToast({ message: `${i.kind} marked reviewed`, undo: () => setReviewed((r) => ({ ...r, [i.id]: false })) });
  };

  const v = vendorById(vid) ?? lead;
  const range = ranges[rangeIx] ?? ranges[0];
  const months = v.monthly.slice(range.from, LAST + 1);
  const flagsOf = (m: number) => flaggedParts(v.id, m);
  const buckets: Bucket[] = by === 'month'
    ? months.map((t, k) => ({ label: MONTH_LABELS[range.from + k], total: t, flags: flagsOf(range.from + k) }))
    : [0, 1, 2, 3].map((q) => {
        const ix = months.map((_, k) => range.from + k).filter((m) => Math.floor(m / 3) === q);
        return { label: `Q${q + 1}`, total: ix.reduce((a, m) => a + (v.monthly[m] ?? 0), 0), flags: ix.flatMap(flagsOf), n: ix.length };
      }).filter((b) => b.n > 0);
  // The figures read the vendor's latest month with payments in the range (else the range's last month).
  const lastPaid = v.monthly.findLastIndex((c, m) => c > 0 && m >= range.from && m <= LAST);
  const focus = lastPaid >= 0 ? lastPaid : LAST;
  const focusFlags = flagsOf(focus);
  const prior = v.monthly.slice(range.from, focus);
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
        <Chip label="Vendor" icon="store" value={vid} onChange={setVid} options={vendors.map((x) => [x.id, x.name])} />
        <span className="vsep" />
        <Chip label="Dates" value={String(rangeIx)} onChange={(x) => setRangeIx(Number(x))} options={ranges.map((r, i) => [String(i), r.label])} />
      </div>

      <Brush from={range.from} label={range.label} year={year} LAST={LAST} />

      <PaymentPatterns from={range.from} year={year} latest={payments[0]?.date ?? ''} />

      <div className="figures">
        {/* Three of the vendor's figures in Mercury's Net / in / out slots: side by side, never added up. */}
        <div className="fig net"><span className="lbl">Paid to {v.short}, {MONTH_LABELS[focus]} {year}</span><Amount className="t-figure" cents={v.monthly[focus] ?? 0} currency={v.currency} /></div>
        {focusFlags.length
          ? <div className="fig"><span className="lbl">Without the {focusFlags.length === 1 ? 'flagged item' : `${focusFlags.length} flagged items`}</span><Amount className="t-title" cents={(v.monthly[focus] ?? 0) - total(focusFlags)} currency={v.currency} /></div>
          : <div className="fig"><span className="lbl">Average bill</span><Amount className="t-title" cents={v.averageBill} currency={v.currency} /></div>}
        {prior.length > 0 && <div className="fig"><span className="lbl">{MONTH_LABELS[range.from]}{prior.length > 1 ? `–${MONTH_LABELS[focus - 1]}` : ''} average</span><Amount className="t-title" cents={avg(prior)} currency={v.currency} /></div>}
        <div className="fig-ctl">
          <Chip label="Group by" value={by} onChange={(x) => setBy(x as 'month' | 'quarter')} options={[['month', 'Month'], ['quarter', 'Quarter']]} />
        </div>
      </div>

      <section className="insight">
        <div className="reading">
          {(all ? fresh : fresh.slice(0, 3)).map((i) => <Trend key={i.id} i={i} onReview={() => review(i)} />)}
          {fresh.length === 0 && <p>{list.length ? 'Nothing new. Insights are recomputed after each import or sync.' : 'Nothing to report from these payments yet. Insights are recomputed after each import or sync.'}</p>}
          {all && done.length > 0 && <p className="count">Reviewed · {done.length}</p>}
          {all && done.map((i) => <Trend key={i.id} i={i} />)}
          <p className="note">
            {list.length > 3 && (
              <Button kind="ghost" className="more" aria-expanded={all} onClick={() => setAll(!all)}>
                {all ? 'Show fewer' : `View all ${list.length}`} <Icon name={all ? 'chevD' : 'chevR'} />
              </Button>
            )}
            Written by Reclaim from {company.source.payments.toLocaleString('en-US')} payments in {company.source.name}, {company.source.covers}. Insights link to payments and findings; they never contact a vendor or change a finding.
          </p>
        </div>
        <Chart v={v} buckets={buckets} />
      </section>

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
