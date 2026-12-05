// #/insights, copied from Mercury 25 (Insights: title + chip, toolbar chips, timeline brush, three figures with the
// Month select, three AI trends beside a dot-grid bar chart, disclaimer, lower cards) with Mercury 21's card content
// (figure, rows with thin bars) in the lower cards. Leak-focused only (D12).
// The toolbar's vendor and date chips and the Month select are real filters over sample.ts: they pick whose months
// the figures and chart show, which months, and month or quarter bars. The three figures sit side by side, never summed.
import { useState } from 'react';
import { SentenceText } from '../components/EvidenceChip';
import { creep, discountCapture, leakInsights, otherVendors, paidToVendors, topVendors, type LeakInsight } from '../data/insights-extra';
import { company, insights as sampleInsights, vendorById, vendors, type Vendor } from '../data/sample';
import { money, MONTH_LABELS } from '../format';
import { useStore } from '../store';
import { I } from '../v4/ai/icons';
import '../styles/insights.css';

const pct = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;
const sierra = creep.vendor;
const flagged = creep.flags.reduce((a, f) => a + f.amount, 0);
const nov = creep.months[creep.flagMonth];
const avg = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);
const janOct = avg(creep.months.slice(0, 10));
const LAST = creep.months.length - 1; // November, the last synced month

/** The date chip's ranges: first month index of 2026 to November. */
const RANGES = [
  { from: 0, label: 'Jan 1 – Nov 27' },
  { from: 5, label: 'Jun 1 – Nov 27' },
  { from: 8, label: 'Sep 1 – Nov 27' },
];
/** Mercury's figure: bold "$", the digits, cents. */
const Fig = ({ cents }: { cents: number }) => { const s = money(cents); return <><b>{s[0]}</b>{s.slice(1)}</>; };

/** A Mercury chip with a caret; a native select underneath, so it is a real, keyboard-usable filter. */
function Chip({ label, value, onChange, options, icon }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][]; icon?: string }) {
  return (
    <label className="ctl">
      {icon && <I n={icon} />}
      <span className="ctl-v">{options.find(([v]) => v === value)?.[1]}</span>
      <I n="chevd" />
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  );
}

function Trend({ i, onReview }: { i: LeakInsight; onReview?: () => void }) {
  const cut = i.sentence.lastIndexOf(' ') + 1;
  return (
    <div className={`item ${i.reviewed ? 'done' : ''}`}>
      <I n={i.kind === 'Price creep' || i.kind === 'Unusual amount' || i.kind === 'Concentration' ? 'trend' : 'star6'} />
      <div>
        <h3>
          {i.kind}
          {/* Mercury's trends end in prose; the next steps show on hover or focus only. */}
          <span className="links">
            <a href={i.action.href}>{i.action.label}</a>
            {onReview && <button type="button" onClick={onReview}>Mark reviewed</button>}
          </span>
        </h3>
        <p>
          {'chip' in i.evidence
            ? <SentenceText s={{ text: `${i.sentence}.`, chips: [i.evidence.chip] }} />
            : <>{i.sentence.slice(0, cut)}<span className="nowrap">{i.sentence.slice(cut)}. <a className="chip" href={i.evidence.href}>{i.evidence.link}</a></span></>}
        </p>
      </div>
    </div>
  );
}

type Bucket = { label: string; total: number; hasFlags: boolean };

/** Payments per bucket on Mercury 25's dot grid: indigo bars with a 1.6 top rule and the line through the tops.
 *  Sierra's November (or Q4) shows its two flagged parts in Mercury's money-out pink, each linking to its case. */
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
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Paid to ${v.name}, ${buckets.map((b) => `${b.label} ${money(b.total)}`).join(', ')}`}>
      <defs>
        <pattern id="e-dots" x={L + 0.75} y={T} width="13.32" height="14.59" patternUnits="userSpaceOnUse"><circle r="1.35" fill="#cdcdd3" /></pattern>
        <linearGradient id="e-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5467e8" stopOpacity=".22" /><stop offset="1" stopColor="#5467e8" stopOpacity=".02" /></linearGradient>
        <linearGradient id="e-out" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d288a1" stopOpacity=".35" /><stop offset="1" stopColor="#d288a1" stopOpacity=".12" /></linearGradient>
      </defs>
      <rect x={L} y={T - 1} width={R - L + 2} height={B - T + 2} fill="url(#e-dots)" />
      {[0, 1, 2, 3].map((n) => (
        <g key={n}>
          <rect x={L} y={y(n * step) - 0.4} width={R - L} height=".8" fill={n ? '#e2e2e8' : '#cfced6'} />
          <text className="ax" x="0" y={y(n * step) + 4}>{n ? `$${(n * step) / 100000}K` : '$0'}</text>
        </g>
      ))}
      {buckets.map((b, i) => {
        const base = b.hasFlags ? b.total - flagged : b.total;
        if (b.hasFlags) acc = base;
        return (
          <g key={b.label}>
            <rect x={x(i) - bw / 2} y={y(base)} width={bw} height={B - y(base)} fill="url(#e-in)" />
            <rect x={x(i) - bw / 2} y={y(base) - 0.8} width={bw} height="1.6" fill="#5165f4" />
            <text className="ax" x={x(i)} y={H - 12} textAnchor="middle">{b.label}</text>
            {b.hasFlags && creep.flags.map((f) => {
              const lo = acc; acc += f.amount;
              return (
                <a key={f.href} href={f.href} aria-label={`${money(f.amount)}, ${f.label}`}>
                  <title>{`${money(f.amount)} · ${f.label}`}</title>
                  <rect className="flag" x={x(i) - bw / 2} y={y(acc)} width={bw} height={y(lo) - y(acc)} fill="url(#e-out)" />
                  <rect x={x(i) - bw / 2} y={y(acc) - 0.8} width={bw} height="1.6" fill="#d288a1" />
                </a>
              );
            })}
          </g>
        );
      })}
      <polyline points={buckets.map((b, i) => `${x(i)},${y(b.total)}`).join(' ')} fill="none" stroke="#5467e8" strokeWidth="1.6" strokeLinejoin="round" />
      {buckets.map((b, i) => <circle key={b.label} cx={x(i)} cy={y(b.total)} r="3" fill={b.hasFlags ? '#d288a1' : '#5165f4'} />)}
    </svg>
  );
}

/** Mercury 25's timeline brush: Jan 2025 to Dec 2026, the selected months of 2026 boxed in indigo. */
function Brush({ from, label }: { from: number; label: string }) {
  const months = [...MONTH_LABELS, ...MONTH_LABELS].map((m, i) => ({ m, i: i - 12 })); // i: month index in 2026
  return (
    <div className="brush" aria-label={`Showing ${label}, 2026`}>
      {months.map(({ m, i }) => {
        const sel = i >= from && i <= LAST;
        return (
          <span key={i} className={`mo ${sel ? 'in' : ''} ${i === from ? 'first' : ''} ${i === LAST ? 'last' : ''} ${i === -12 || i > LAST ? 'faded' : ''}`}>
            {i === 0 && <em className="yr">2026</em>}
            {i === -12 && <em className="yr">2025</em>}
            {i === from && <em className="sel">{label.replace(' – ', ' - ')}</em>}
            {m}
          </span>
        );
      })}
    </div>
  );
}

export function Insights() {
  const { showToast } = useStore();
  const [reviewed, setReviewed] = useState<Record<string, boolean>>(() => Object.fromEntries(leakInsights.map((i) => [i.id, i.reviewed])));
  const [readingDone, setReadingDone] = useState(sampleInsights[0].reviewed);
  const [all, setAll] = useState(false);
  const [vid, setVid] = useState(sierra.id);
  const [rangeIx, setRangeIx] = useState(0);
  const [by, setBy] = useState<'month' | 'quarter'>('month');

  const list = leakInsights.map((i) => ({ ...i, reviewed: reviewed[i.id] }));
  const fresh = list.filter((i) => !i.reviewed);
  const done = list.filter((i) => i.reviewed);
  const review = (i: LeakInsight) => {
    setReviewed((r) => ({ ...r, [i.id]: true }));
    showToast({ message: `${i.kind} marked reviewed`, undo: () => setReviewed((r) => ({ ...r, [i.id]: false })) });
  };

  const v = vendorById(vid);
  const range = RANGES[rangeIx];
  const months = v.monthly.slice(range.from, LAST + 1);
  const withFlags = v.id === sierra.id; // only Sierra's November has flagged findings in the sample
  const buckets: Bucket[] = by === 'month'
    ? months.map((total, k) => ({ label: MONTH_LABELS[range.from + k], total, hasFlags: withFlags && range.from + k === LAST }))
    : [0, 1, 2, 3].map((q) => {
        const ix = months.map((_, k) => range.from + k).filter((m) => Math.floor(m / 3) === q);
        return { label: `Q${q + 1}`, total: ix.reduce((a, m) => a + v.monthly[m], 0), hasFlags: withFlags && ix.includes(LAST), n: ix.length };
      }).filter((b) => b.n > 0);
  const prior = v.monthly.slice(range.from, LAST);

  return (
    <div className="v4-ins">
      <div className="head">
        <h1>Insights</h1>
        <span className="feedback">{company.source.name} · synced {company.source.synced}</span>
      </div>

      <div className="toolbar">
        <Chip label="Vendor" icon="store" value={vid} onChange={setVid} options={vendors.map((x) => [x.id, x.name])} />
        <span className="vsep" />
        <Chip label="Dates" value={String(rangeIx)} onChange={(x) => setRangeIx(Number(x))} options={RANGES.map((r, i) => [String(i), r.label])} />
      </div>

      <Brush from={range.from} label={range.label} />

      <div className="figures">
        {/* Three of the vendor's figures in Mercury's Net / in / out slots: side by side, never added up. */}
        <div className="fig net"><span className="lbl">Paid to {v.short}, November</span><span className="val"><Fig cents={v.monthly[LAST]} /></span></div>
        {withFlags
          ? <div className="fig"><span className="lbl">Without the two flagged items</span><span className="val"><Fig cents={nov - flagged} /></span></div>
          : <div className="fig"><span className="lbl">Average bill</span><span className="val"><Fig cents={v.averageBill} /></span></div>}
        <div className="fig"><span className="lbl">{MONTH_LABELS[range.from]}–{MONTH_LABELS[LAST - 1]} average</span><span className="val"><Fig cents={avg(prior)} /></span></div>
        <div className="fig-ctl">
          <Chip label="Group by" value={by} onChange={(x) => setBy(x as 'month' | 'quarter')} options={[['month', 'Month'], ['quarter', 'Quarter']]} />
        </div>
      </div>

      <section className="insight">
        <div className="reading">
          {(all ? fresh : fresh.slice(0, 3)).map((i) => <Trend key={i.id} i={i} onReview={() => review(i)} />)}
          {fresh.length === 0 && <p>Nothing new. The next look runs after QuickBooks syncs at 6:00 AM tomorrow.</p>}
          {all && done.length > 0 && <p className="count">Reviewed · {done.length}</p>}
          {all && done.map((i) => <Trend key={i.id} i={i} />)}
          <p className="note">
            {list.length > 3 && (
              <button type="button" className="more" aria-expanded={all} onClick={() => setAll(!all)}>
                {all ? 'Show fewer' : `View all ${list.length}`} <I n={all ? 'chevd' : 'chevr'} />
              </button>
            )}
            Written by Reclaim from {company.source.payments.toLocaleString('en-US')} payments in {company.source.name}, {company.source.covers}. Insights link to payments and findings; they never contact a vendor or change a finding.
          </p>
        </div>
        <Chart v={v} buckets={buckets} />
      </section>

      <div className="lower">
        <section className="card">
          <h2>Price creep <a href={`#/vendors/${sierra.id}`} aria-label={`Open ${sierra.name}`}><I n="trend" /></a></h2>
          <p className="k">Average bill</p>
          <p className="big"><Fig cents={sierra.averageBill} /></p>
          <p className="d">Up 18% since June · {sierra.bills} bills</p>
          <div className={`readout ${readingDone ? 'ok' : ''}`}>
            <p><SentenceText s={{ text: 'November’s $22,790.00 includes the second $6,800.00 payment of INV-3305, already in recovery.', chips: ['Check 1031'] }} /></p>
            <p><SentenceText s={{ text: 'It also includes a $9,950.00 bill, 4.9× the average, waiting on an invoice copy.', chips: ['INV-3341'] }} /></p>
            <p>Without both, November is {money(nov - flagged)}, below the January–October average of {money(janOct)}.</p>
            <p className="by">From your QuickBooks bills{readingDone ? ' · reviewed by Dana' : ''}
              {!readingDone && <button type="button" onClick={() => {
                setReadingDone(true);
                showToast({ message: 'Reading marked reviewed', undo: () => setReadingDone(false) });
              }}>Mark reviewed</button>}
            </p>
          </div>
        </section>

        <section className="card">
          <h2>Early-payment discounts</h2>
          <p className="k">Taken on the last 10 bills with discount terms</p>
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
        </section>

        <section className="card">
          <h2>Paid to vendors</h2>
          <p className="k">This year, {company.source.vendors} vendors</p>
          <p className="big"><Fig cents={paidToVendors} /></p>
          <ul className="bars">
            {topVendors.map((tv) => (
              <li key={tv.id}>
                <a href={`#/vendors/${tv.id}`}>
                  <span className="nm">{tv.name}</span><span className="v">{money(tv.paidThisYear)}</span><span className="p">{pct(tv.paidThisYear, paidToVendors)}</span>
                  <span className="bar"><b style={{ width: pct(tv.paidThisYear, topVendors[0].paidThisYear) }} /></span>
                </a>
              </li>
            ))}
            <li className="rest">
              <span>
                <span className="nm">{otherVendors.count} other vendors</span><span className="v">{money(otherVendors.paid)}</span><span className="p">{pct(otherVendors.paid, paidToVendors)}</span>
              </span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
