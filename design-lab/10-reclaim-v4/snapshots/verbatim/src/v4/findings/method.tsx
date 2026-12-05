// The payment method shown in Mercury's Method column: the finding's latest linked payment, else the proof's Method row.
import { payments, type Finding } from '../../data/sample';
import { Masked } from './Fig';
import { MIcon } from './MIcon';

export function methodOf(f: Finding): string | undefined {
  const paid = payments.find((p) => p.findingId === f.id); // payments are newest first
  if (paid) return paid.method;
  const row = f.proof.rows.find((r) => r.label === 'Method');
  return row ? ('b' in row ? row.b : row.value) : undefined;
}

/** Mercury's method cell: send icon for ACH, card icon for a card, cheque icon for a check. */
export function Method({ f }: { f: Finding }) {
  const m = methodOf(f);
  if (!m) return null;
  const icon = m.startsWith('Card') ? 'card' : m.startsWith('Check') ? 'cheque' : 'send';
  return <><MIcon name={icon} className="mf-micon" /><span className="mf-mtext"><Masked text={m} /></span></>;
}
