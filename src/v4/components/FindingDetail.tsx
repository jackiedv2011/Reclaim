// One finding in the review panel, in the order a first-time reader needs it (demo simplification, 2026-12-06):
// vendor and invoice (the panel head carries the vendor) → why it was flagged, in one sentence → the amount → what
// supports it → what is still needed. The one primary next action sits in the panel's footer (Drawer). The history is
// last, folded away.
import { findingById, type Finding } from '../data/sample';
import { isOpen } from '../data/derive';
import { useStore } from '../store';
import { Checklist } from '../v4/findings/Checklist';
import { Amount, WithAmounts } from './primitives';
import { ProofComparison } from './ProofComparison';
import { StatusGlyph } from './StatusGlyph';
import { Timeline } from './Timeline';
import { VerdictSection } from './VerdictSection';

/** The invoice (bill) number the finding is about, from its proof rows; null when the file named none. */
export function invoiceOf(f: Finding): string | null {
  const row = f.proof.rows.find((r) => r.label === 'Bill');
  if (!row) return null;
  const v = 'a' in row ? row.a : row.value;
  return v && v !== '—' ? v : null;
}

/** `titleTag` h1 on a full page, where the amount names the page; p inside the panel. */
export function FindingDetail({ id, titleTag: Title = 'p' }: { id: string; titleTag?: 'h1' | 'p' }) {
  const f = findingById(id)!;
  const { statuses } = useStore();
  const invoice = invoiceOf(f);

  return (
    <div className="mf-detail">
      <div className="mf-sect">
        <p className="t-ui ink-3">{invoice ? `Invoice ${invoice} · ` : ''}{f.type}</p>
        <p className="mf-why1 ink-1"><WithAmounts text={f.verdict.sentence} /></p>
        <div className="mf-amountrow">
          <Title className="t-figure ink-1"><Amount cents={f.amount} currency={f.currency} /></Title>
          <StatusGlyph status={statuses[id]} />
        </div>
        <p className="t-label ink-3">{f.track === 'Prevention' ? 'A saving for next time, not money to ask back.'
          : f.track === 'Risk' ? 'Check before paying this vendor again.'
            : statuses[id] === 'Investigating' ? 'You confirmed it. Next, add the evidence, then ask the vendor for the money.'
              : statuses[id] === 'Needs review' || statuses[id] === 'Needs info' ? 'Flagged amount. It needs review before you request a refund.'
                : statuses[id] === 'Dismissed' ? 'You dismissed this finding.' : 'Confirmed. Follow it in Recoveries.'}</p>
      </div>

      <div className="mf-sect">
        <p className="mf-label t-label ink-3">What supports it</p>
        <VerdictSection finding={f} unconfirmed={isOpen(statuses[id])} hideSentence />
        <section className="mf-group">
          <ProofComparison proof={f.proof} />
        </section>
      </div>

      <div className="mf-sect">
        <p className="mf-label t-label ink-3">What is still needed</p>
        <Checklist f={f} />
      </div>

      {f.activity.length > 0 && (
        <details className="mf-sect mf-history">
          <summary className="t-label ink-3">History</summary>
          <Timeline events={f.activity} variant="mercury" />
        </details>
      )}
    </div>
  );
}
