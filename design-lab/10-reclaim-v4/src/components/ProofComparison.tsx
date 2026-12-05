// Two-payment proof (Reclaim's own object) as a dense system .table: Fact · first payment · second payment. Where both
// values match, the second opens with "=" so the duplicate reads as a ladder down the right column. Row hover lights the
// pair. Single-record proof uses the same table with one value column.
import type { Proof } from '../data/sample';
import { MoneyText, WithAmounts } from './primitives';

export function ProofComparison({ proof }: { proof: Proof }) {
  return (
    <>
      <table className="table dense mf-proof" aria-label="Proof">
        {proof.kind === 'pair' && (
          <thead><tr><th /><th>{proof.heads[0]}</th><th>{proof.heads[1]}</th></tr></thead>
        )}
        <tbody>
          {proof.kind === 'pair'
            ? proof.rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                <td className={r.a.startsWith('Not in') ? 'muted' : ''}><MoneyText text={r.a} /></td>
                <td><span className="mf-eq">{r.a === r.b ? '=' : ''}</span><MoneyText text={r.b} /></td>
              </tr>
            ))
            : proof.rows.map((r) => <tr key={r.label}><th scope="row">{r.label}</th><td><MoneyText text={r.value} /></td></tr>)}
        </tbody>
      </table>
      <p className="mf-help t-label ink-3"><WithAmounts text={proof.sentence} /></p>
    </>
  );
}
