// Leak-focused chart (D12) with the reading beside it, not over it, in a system card. Monthly paid Jan to the newest payment's month in the
// history grey (--chart-2), the last three months in series 1 (--chart-1); only the flagged parts of a month are marked
// (--chart-flag), each linking to its finding or recovery, and the caption accounts for every one of them. The reading carries a dashed rule
// until a person marks it reviewed (amendment 10: the vendor page mixes confirmed and unconfirmed).
import { useState } from 'react';
import { vendorReadings } from '../data/insights-extra';
import { flaggedParts } from '../data/vendors-extra';
import { company, me, payments, today, type Sentence, type Vendor } from '../data/sample';
import { MONTH_LABELS, money, moneyAxis } from '../format';

const chartYear = () => (payments[0]?.date ?? today).slice(0, 4);
import { SentenceText } from './EvidenceChip';
import { Amount, Button, WithAmounts } from './primitives';

/** Round a gridline step up to a round multiple of 10^k so three lines reach past the largest month. */
function niceStep(max: number) {
  const raw = max / 3;
  const k = 10 ** Math.floor(Math.log10(raw));
  return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((m) => m * k).find((s) => s >= raw)!;
}

/** The reading for a vendor: its price trend and open findings, computed from the live data (insights-extra).
 *  The chart itself is always labelled for what it draws, paid each month (m8). */
function readingFor(v: Vendor): { lead?: string; sentences: Sentence[] } | undefined {
  const sentences = vendorReadings[v.id];
  return sentences?.length ? { sentences } : undefined;
}

export function SpendChart({ vendor }: { vendor: Vendor }) {
  const year = chartYear();
  const [hover, setHover] = useState<number | null>(null);
  const [reviewed, setReviewed] = useState(false);
  const months = vendor.monthly;
  const cur = vendor.currency; // one currency per vendor row (live.ts splits suppliers paid in two)
  const step = niceStep(Math.max(1, ...months));
  const top = step * 3;
  const flags = months.map((_, m) => flaggedParts(vendor.id, m));
  const last = months.length - 1;
  const flagMonth = [...flags.keys()].reverse().find((m) => flags[m].length);
  const reading = readingFor(vendor);
  const pct = (c: number) => `${(c / top) * 100}%`;

  return (
    <div className={`card sc ${reading ? '' : 'solo'}`}>
      <div className="sc-chart">
        <p className="sc-q t-small ink-3">Paid each month, {company.source.covers}</p>
        <div className="sc-bars" role="img"
          aria-label={`Paid each month: ${months.map((c, m) => `${MONTH_LABELS[m]} ${money(c, cur)}`).join(', ')}`}>
          {[1, 2, 3].map((g) => (
            <span key={g} className="sc-gl" style={{ bottom: pct(step * g) }}><span>{moneyAxis(step * g, cur)}</span></span>
          ))}
          {months.map((c, m) => {
            const parts = flags[m];
            const rest = c - parts.reduce((a, p) => a + p.amount, 0);
            return (
              <div key={m} className={`sc-col ${hover === m ? 'hot' : ''}`} onMouseEnter={() => setHover(m)} onMouseLeave={() => setHover(null)}>
                {parts.map((p) => (
                  <a key={p.label} className="sc-seg flag" href={p.href} style={{ height: pct(p.amount) }} title={`${money(p.amount, cur)} · ${p.label}`} />
                ))}
                {rest > 0 && <span className={`sc-seg ${m >= last - 2 ? 'recent' : ''}`} style={{ height: pct(rest) }} />}
              </div>
            );
          })}
        </div>
        <div className="sc-months">{months.map((_, m) => <span key={m} className={hover === m ? 'ink-1' : ''}>{MONTH_LABELS[m]}</span>)}</div>

        <div className="sc-cap">
          {hover !== null ? (
            <p><span className="ink-2">{MONTH_LABELS[hover]} {year}</span> <Amount cents={months[hover]} currency={cur} />
              {flags[hover].length > 0 && <span className="ink-3"> · {flags[hover].length} flagged {flags[hover].length === 1 ? 'part' : 'parts'}</span>}</p>
          ) : flagMonth !== undefined ? (
            <>
              <p><span className="ink-2">{MONTH_LABELS[flagMonth]} {year}</span> <Amount cents={months[flagMonth]} currency={cur} /> <span className="ink-3">includes</span></p>
              <ul>
                {flags[flagMonth].map((p) => (
                  <li key={p.label}><a className="risk-words" href={p.href}><Amount cents={p.amount} currency={cur} /> · {p.label}</a></li>
                ))}
              </ul>
              <p className="ink-3">
                <Amount cents={months[flagMonth] - flags[flagMonth].reduce((a, p) => a + p.amount, 0)} currency={cur} /> without {flags[flagMonth].length === 1 ? 'it' : 'them'}
              </p>
            </>
          ) : (
            <p className="ink-3">Nothing flagged in {company.source.covers}</p>
          )}
        </div>
      </div>

      {reading && (
        <div className={`sc-reading ${reviewed ? '' : 'unconfirmed'}`}>
          {reading.lead && <p><WithAmounts text={reading.lead} />.</p>}
          {reading.sentences.map((s, i) => <p key={i}><SentenceText s={s} />{s.action ? '' : '.'}</p>)}
          <p className="sc-by t-small ink-3">
            From your {company.source.short} bills, {company.source.covers}
            {reviewed
              ? <span> · reviewed by {me.name}</span>
              : <Button kind="ghost" onClick={() => setReviewed(true)}>Mark reviewed</Button>}
          </p>
        </div>
      )}
    </div>
  );
}
