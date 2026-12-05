// Two-payment proof (Reclaim's own object): label 96 + two value columns, pitch 28, no rules.
// Where both values match, the second opens with "=" so the duplicate reads as a ladder down the right column.
// Hovering a value lights its pair. Single-record proof uses the same grid with one value column.
import { useState } from 'react';
import type { Proof } from '../data/sample';

export function ProofComparison({ proof }: { proof: Proof }) {
  const [hot, setHot] = useState<number | null>(null);
  if (proof.kind === 'facts') {
    return (
      <>
        <div className="facts-grid">
          {proof.rows.map((r) => (
            <div className="fr" key={r.label}><span className="l">{r.label}</span><span className={r.money ? 'amt' : ''}>{r.value}</span></div>
          ))}
        </div>
        <p className="psent">{proof.sentence}</p>
      </>
    );
  }
  return (
    <>
      <div className="proof">
        <span className="h" /><span className="h">{proof.heads[0]}</span><span className="h eq">{proof.heads[1]}</span>
        {proof.rows.map((r, i) => {
          const match = r.a === r.b;
          const cls = (extra: string) => `${extra} ${r.money ? 'amt' : ''} ${hot === i ? 'hot' : ''}`;
          return (
            <div className="pr" key={r.label} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)}>
              <span className="l">{r.label}</span>
              <span className={cls(r.a.startsWith('Not in') ? 'v ink3' : 'v')}>{r.a}</span>
              <span className={cls(`v eq ${match ? 'm' : ''}`)}>{r.b}</span>
            </div>
          );
        })}
      </div>
      <p className="psent">{proof.sentence}</p>
    </>
  );
}
