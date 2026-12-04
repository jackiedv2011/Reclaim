// Two-payment proof (Reclaim's own object) built from Mercury's pieces: a bordered field box (mercury/02 fields) holding
// a small label/value grid with Mercury's 12 px column header and full-width rules (mercury/01 table, mercury/34 rows).
// Where both values match, the second opens with "=" so the duplicate reads as a ladder down the right column.
// Hovering a row lights its pair. Single-record proof uses the same box with one value column.
import { useState } from 'react';
import type { Proof } from '../data/sample';
import { Masked } from '../v4/findings/Fig';

export function ProofComparison({ proof }: { proof: Proof }) {
  const [hot, setHot] = useState<number | null>(null);
  if (proof.kind === 'facts') {
    return (
      <>
        <div className="mf-proof one">
          {proof.rows.map((r) => (
            <div className="pr" key={r.label}><span className="l">{r.label}</span><span className={`v ${r.money ? 'amt' : ''}`}><Masked text={r.value} /></span></div>
          ))}
        </div>
        <p className="mf-help">{proof.sentence}</p>
      </>
    );
  }
  return (
    <>
      <div className="mf-proof" role="table" aria-label="Proof">
        <div className="ph" role="row"><span /><span role="columnheader">{proof.heads[0]}</span><span role="columnheader" className="eq">{proof.heads[1]}</span></div>
        {proof.rows.map((r, i) => {
          const match = r.a === r.b;
          return (
            <div className={`pr ${hot === i ? 'hot' : ''}`} role="row" key={r.label} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)}>
              <span className="l" role="rowheader">{r.label}</span>
              <span role="cell" className={`v ${r.money ? 'amt' : ''} ${r.a.startsWith('Not in') ? 'off' : ''}`}><Masked text={r.a} /></span>
              <span role="cell" className={`v eq ${match ? 'm' : ''} ${r.money ? 'amt' : ''}`}><span><Masked text={r.b} /></span></span>
            </div>
          );
        })}
      </div>
      <p className="mf-help">{proof.sentence}</p>
    </>
  );
}
