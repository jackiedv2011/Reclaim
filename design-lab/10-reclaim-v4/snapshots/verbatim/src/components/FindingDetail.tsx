// One finding in Mercury's drawer body (mercury/02): the raised-cents amount with the status chip and the step timeline,
// then one field section (label 12 · field · help line): Reclaim's check, Proof, the proof checklist.
// Shared by the drawer and the full page, so expanding changes the frame, not the content.
import { findingById } from '../data/sample';
import { isOpen } from '../data/derive';
import { useStore } from '../store';
import { useDecisionEvents } from '../useTriage';
import { Fig } from '../v4/findings/Fig';
import { Checklist } from '../v4/findings/Checklist';
import { ProofComparison } from './ProofComparison';
import { Timeline } from './Timeline';
import { VerdictSection } from './VerdictSection';


/** `titleTag` h1 on the full page, where the amount names the page; p inside the drawer. */
export function FindingDetail({ id, titleTag: Title = 'p' }: { id: string; titleTag?: 'h1' | 'p' }) {
  const f = findingById(id)!;
  const { statuses } = useStore();
  const live = useDecisionEvents(id);

  return (
    <div className="mf-detail">
      <div className="mf-sect">
        <div className="mf-amountrow">
          <Title className="mf-amount"><Fig cents={f.amount} /></Title>
          {/* D2 status as mercury/03's grey chip beside the amount ("Money out" beside "$1.00") */}
          <span className="mf-schip">{statuses[id]}</span>
        </div>
        <Timeline events={[...live, ...f.activity]} variant="mercury" />
      </div>

      {/* mercury/02's one field section: label 12 · field · help line, 26 apart */}
      <div className="mf-sect">
        <VerdictSection finding={f} unconfirmed={isOpen(statuses[id])} />
        <div className="mf-fgroup">
          <p className="mf-flabel">Proof</p>
          <ProofComparison proof={f.proof} />
        </div>
        <Checklist f={f} />
      </div>
    </div>
  );
}
