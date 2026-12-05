// #/approve/:id  The approver's phone page (D10), V4: Ramp's approver page (ramp/39) at 390 wide, no app shell. The
// decision is Ramp's sticky footer, drawn with the system: Send back (danger, a reason required) and Approve (the
// primary), both full-width --control-phone buttons, both written straight to the live case (decisionFor). Approving
// records the go-ahead; it sends nothing. Already decided, by anyone, on any visit: one sentence and no buttons.
import type { ReactNode } from 'react';
import { ApprovalSummary } from '../components/ApprovalSummary';
import { decisionFor } from '../data/recoveries-extra';
import { useHost, useStore } from '../store';
import { DecidedDetail } from './Approvals';
import { DecideActions } from './recoveries/DecideActions';
import { approvalRows, useRecoveryState } from './recoveryStore';
import '../styles/v4-recoveries.css';

export function ApprovePage({ id }: { id: string }) {
  const s = useRecoveryState();
  const host = useHost();
  const { recoveries } = useStore();
  const row = approvalRows(s, recoveries, (fid) => host.caseProps(fid)?.state).find((a) => a.id === id);

  const shell = (body: ReactNode, foot?: ReactNode) => (
    <div className="v4-ap rp-phone">
      <div className="ap-body">{body}</div>
      {foot && <footer className="rp-foot">{foot}</footer>}
    </div>
  );

  // Unknown, locked or no longer waiting with no decision on record: nothing about the request is shown.
  if (!row) return shell(<p className="card ap-said">This approval link is no longer valid. Ask for it to be sent again.</p>);
  if (row.state !== 'waiting') return shell(<DecidedDetail d={row} />);

  const d = decisionFor(host.caseProps(row.findingId));
  return shell(
    <>
      <ApprovalSummary row={row} />
      <p className="ap-note">Approving records your go-ahead. It sends nothing: the request goes to the vendor from the recovery page.</p>
    </>,
    <DecideActions d={d} size="lg" />,
  );
}
