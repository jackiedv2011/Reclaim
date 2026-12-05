// #/insights (D12): leak-focused only. No category spend, no KPI grid. First the insights Reclaim noticed, each one
// sentence with its money figure, one piece of evidence and one next step; then three lenses that show the evidence:
// Sierra's price creep (chart with the reading beside it), discount capture by vendor, and where the money goes.
import { useState } from 'react';
import { SentenceText } from '../components/EvidenceChip';
import { PageTitle } from '../components/PageTitle';
import { IconButton } from '../components/primitives';
import { creep, discountCapture, leakInsights, otherVendors, paidToVendors, topVendors, type LeakInsight } from '../data/insights-extra';
import { company, insights as sampleInsights, vendorById } from '../data/sample';
import { money, MONTH_LABELS } from '../format';
import { useStore } from '../store';
import '../styles/insights.css';

const pct = (part: number, whole: number) => `${((part / whole) * 100).toFixed(1)}%`;

function InsightRow({ i, onReview }: { i: LeakInsight; onReview?: () => void }) {
  return (
    <li className={`in-row ${i.reviewed ? 'done' : ''}`}>
      <span className={`in-kind ${i.risk ? 'risk' : ''}`}>{i.kind}</span>
      <p className="in-sent">
        {'chip' in i.evidence
          ? <SentenceText s={{ text: `${i.sentence}.`, chips: [i.evidence.chip] }} />
          : <>{i.sentence.slice(0, i.sentence.lastIndexOf(' ') + 1)}<span className="nowrap">{i.sentence.slice(i.sentence.lastIndexOf(' ') + 1)}. <a className="in-ev" href={i.evidence.href}>{i.evidence.link} ›</a></span></>}
      </p>
      <span className="in-acts">
        <a className="btn sm" href={i.action.href}>{i.action.label}</a>
        {onReview && <IconButton icon="check" label="Mark reviewed" onClick={onReview} />}
      </span>
    </li>
  );
}

function CreepChart() {
  const max = 2400000; // gridlines at $8,000, $16,000, $24,000
  const recentFrom = creep.months.length - 3;
  return (
    <div className="in-chart" role="img" aria-label="Paid to Sierra each month, January to November 2026">
      <div className="in-grid" aria-hidden="true">
        {[3, 2, 1].map((n) => <span key={n}><i>${(n * 8).toLocaleString('en-US')},000</i></span>)}
      </div>
      <div className="in-bars">
        {creep.months.map((m, idx) => {
          const flagged = idx === creep.flagMonth;
          const base = flagged ? m - creep.flags.reduce((a, f) => a + f.amount, 0) : m;
          return (
            <div className="in-col-bar" key={idx}>
              <div className="in-plot">
                {flagged && <span className="in-val">{money(m)}</span>}
                <div className="in-stack" style={{ height: `${(m / max) * 100}%` }}>
                  {flagged && [...creep.flags].reverse().map((f) => (
                    <a key={f.href} className="in-seg flag" href={f.href} title={`${money(f.amount)} · ${f.label}`}
                      aria-label={`${money(f.amount)}, ${f.label}`} style={{ flexGrow: f.amount }} />
                  ))}
                  <span className={`in-seg ${idx >= recentFrom ? 'recent' : ''}`} title={`${MONTH_LABELS[idx]} ${money(base)}`} style={{ flexGrow: base }} />
                </div>
              </div>
              <span className="in-mon">{MONTH_LABELS[idx]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Insights() {
  const { showToast } = useStore();
  const [reviewed, setReviewed] = useState<Record<string, boolean>>(() => Object.fromEntries(leakInsights.map((i) => [i.id, i.reviewed])));
  const [readingDone, setReadingDone] = useState(sampleInsights[0].reviewed);
  const list = leakInsights.map((i) => ({ ...i, reviewed: reviewed[i.id] }));
  const fresh = list.filter((i) => !i.reviewed);
  const done = list.filter((i) => i.reviewed);

  const review = (i: LeakInsight) => {
    setReviewed((r) => ({ ...r, [i.id]: true }));
    showToast({ message: `${i.kind} marked reviewed`, undo: () => setReviewed((r) => ({ ...r, [i.id]: false })) });
  };
  const sierra = creep.vendor;

  return (
    <div className="page">
      <div className="phead">
        <PageTitle title="Insights" sub={`Leaks in ${company.source.covers} · ${company.source.name}, synced ${company.source.synced}`} />
      </div>

      <div className="in-wrap">
        <section>
          <h2 className="slabel in-h">Noticed since the November import <span className="ct">{fresh.length}</span></h2>
          {fresh.length ? (
            <ul className="in-list">{fresh.map((i) => <InsightRow key={i.id} i={i} onReview={() => review(i)} />)}</ul>
          ) : (
            <p className="in-empty">Nothing new. The next look runs after QuickBooks syncs at 6:00 AM tomorrow.</p>
          )}
          {done.length > 0 && (
            <>
              <h3 className="in-sub">Reviewed <span className="ct">{done.length}</span></h3>
              <ul className="in-list">{done.map((i) => <InsightRow key={i.id} i={i} />)}</ul>
            </>
          )}
        </section>

        <section className="in-sec">
          <h2 className="slabel in-h">Price creep · {sierra.name}</h2>
          <div className="in-lens">
            <div>
              <p className="in-cap">Paid to Sierra each month, 2026</p>
              <CreepChart />
            </div>
            <aside className={`in-reading ${readingDone ? '' : 'dash'}`}>
              {/* The average bill lives in the reading; the chart beside it draws monthly totals (m8). */}
              <p>Sierra’s average bill is {money(sierra.averageBill)}, up 18% since June.</p>
              <p><SentenceText s={{ text: 'November’s $22,790.00 includes the second $6,800.00 payment of INV-3305, already in recovery.', chips: ['Check 1031'] }} /></p>
              <p><SentenceText s={{ text: 'It also includes a $9,950.00 bill, 4.9× the average, waiting on an invoice copy.', chips: ['INV-3341'] }} /></p>
              <p>Without both, November is $6,040.00, below the January–October average of $7,255.25.</p>
              <p className="in-by">From your QuickBooks bills{readingDone ? ' · reviewed by Dana' : ''}</p>
              {!readingDone && (
                <button type="button" className="btn text sm in-rv" onClick={() => {
                  setReadingDone(true);
                  showToast({ message: 'Reading marked reviewed', undo: () => setReadingDone(false) });
                }}>Mark reviewed</button>
              )}
            </aside>
          </div>
        </section>

        <div className="in-two in-sec">
          <section>
            <h2 className="slabel in-h">Early-payment discounts</h2>
            <p className="in-cap">Taken on the last 10 bills with discount terms</p>
            <ul className="in-rank disc">
              {discountCapture.map((d) => {
                const v = vendorById(d.vendorId);
                return (
                  <li key={d.vendorId}>
                    <a href={`#/vendors/${v.id}`}>
                      <span className="nm">{v.name}</span>
                      <span className="ink3">{d.terms}</span>
                      <span className="in-bar"><b style={{ width: `${(d.taken / d.of) * 100}%` }} /></span>
                      <span className="r">{d.taken} of {d.of}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
          <section>
            <h2 className="slabel in-h">Paid to vendors</h2>
            <p className="in-cap">{money(paidToVendors)} across {company.source.vendors} vendors this year</p>
            <ul className="in-rank paid">
              {topVendors.map((v) => (
                <li key={v.id}>
                  <a href={`#/vendors/${v.id}`}>
                    <span className="nm">{v.name}</span>
                    <span className="in-bar"><b style={{ width: pct(v.paidThisYear, topVendors[0].paidThisYear) }} /></span>
                    <span className="r ink3">{pct(v.paidThisYear, paidToVendors)}</span>
                    <span className="r amt">{money(v.paidThisYear)}</span>
                  </a>
                </li>
              ))}
              <li className="rest">
                <span>
                  <span className="nm ink2">{otherVendors.count} other vendors</span>
                  <span />
                  <span className="r ink3">{pct(otherVendors.paid, paidToVendors)}</span>
                  <span className="r amt ink2">{money(otherVendors.paid)}</span>
                </span>
              </li>
            </ul>
          </section>
        </div>

        <p className="dataline in-foot">
          Written by Reclaim from {company.source.payments.toLocaleString('en-US')} payments in {company.source.name}, {company.source.covers}. Insights link to payments and findings; they never contact a vendor or change a finding.
        </p>
      </div>
    </div>
  );
}
