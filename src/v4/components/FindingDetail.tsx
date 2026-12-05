// One finding in Mercury's drawer body (mercury/02): the finding type, the raised-cents amount with its status tag and the
// step timeline, then Reclaim's check as field rows, the proof table and the proof checklist.
// Shared by the drawer and the full page, so expanding changes the frame, not the content.
import { findingById } from '../data/sample';
import { isOpen } from '../data/derive';
import { useStore } from '../store';
import { Checklist } from '../v4/findings/Checklist';
import { CaseNextStep } from './CaseNextStep';
import { Amount } from './primitives';
import { ProofComparison } from './ProofComparison';
import { StatusGlyph } from './StatusGlyph';
import { Timeline } from './Timeline';
import { VerdictSection } from './VerdictSection';

/** `titleTag` h1 on the full page, where the amount names the page; p inside the drawer. */
export function FindingDetail({ id, titleTag: Title = 'p' }: { id: string; titleTag?: 'h1' | 'p' }) {
  const f = findingById(id)!;
  const { statuses } = useStore();

  return (
    <div className="mf-detail">
      <div className="mf-sect">
        <p className="t-ui ink-3">{f.type}</p>
        <div className="mf-amountrow">
          <Title className="t-figure ink-1"><Amount cents={f.amount} currency={f.currency} /></Title>
          <StatusGlyph status={statuses[id]} />
        </div>
        <Timeline events={f.activity} variant="mercury" />
      </div>

      <div className="mf-sect">
        <VerdictSection finding={f} unconfirmed={isOpen(statuses[id])} />
        <section className="mf-group">
          <p className="mf-label t-label ink-3">Proof</p>
          <ProofComparison proof={f.proof} />
        </section>
        <Checklist f={f} />
        <CaseNextStep id={id} />
      </div>
    </div>
  );
}
