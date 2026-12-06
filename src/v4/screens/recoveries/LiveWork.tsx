// The recovery page's working area: the live case page's own panels for the stage the case is in, embedded as they are
// (CaseDetail's workPanel), so the request package, evidence gate, approval, Gmail send, follow-ups, vendor replies,
// returns, reversals, close and reconcile run exactly as on the case page. V4 adds only Reopen and a link to the full case.
import { GmailFollowUp } from '@/components/gmail/Gmail';
import { useEntitlements } from '@/lib/auth/AuthContext';
import { activeReturned } from '@/recovery/financials';
import { evaluateEligibility } from '@/recovery/eligibility';
import { recommendRecoveryMethod } from '@/recovery/model';
import { RecoveryAccountingPanel, RecoveryProgressPanel } from '@/workspace/views/RecoveryJourney';
import { RecoveryRequestPanel } from '@/workspace/views/RecoveryPanels';
import { Button } from '../../components/primitives';
import type { CaseProps } from '../../data/recoveries-extra';

export function LiveWork({ p }: { p: CaseProps }) {
  const { finding, findings = [], state, sender, projectId } = p;
  const { limits } = useEntitlements();
  const id = finding.id;
  const stage = state.recoveryStage;
  // Money received is recorded by the owner or an admin; the server refuses anyone else (server/caseCommands.ts).
  const canRecordMoney = !p.approval || p.approval.canApprove;
  const gate = evaluateEligibility(finding, finding.evidence, findings);
  const closed = stage === 'recovered' || stage === 'not_recovered';
  const canReopen = !state.requiresRevalidation && closed;
  const closedRemainder = !state.requiresRevalidation && stage === 'recovered' && activeReturned(state) > 0
    && Math.round((state.requestedAmount ?? 0) * 100) > Math.round(activeReturned(state) * 100);

  // As CaseDetail: the supplier's contact from the evidence, or the one contact every finding for this supplier agrees on.
  const supplier = finding.evidence?.supplier;
  const entityId = finding.evidence?.entity?.entityId;
  const matches = supplier && entityId ? findings.flatMap((c) => {
    const contact = c.evidence?.supplier?.contact;
    return c.evidence?.entity?.entityId === entityId && c.evidence.supplier?.supplierId === supplier.supplierId && contact?.source === 'supplier_record' ? [contact] : [];
  }) : [];
  const suggestedContact = supplier?.contact ?? (new Set(matches.map((c) => c.email.toLowerCase())).size === 1 ? matches[0] : undefined);

  const panel = stage === 'confirmed' && gate.eligible && !state.requiresRevalidation ? (
    <RecoveryRequestPanel
      key={`${id}-${state.activeRequestGeneration ?? 1}`}
      projectId={projectId} sample={p.sample} finding={finding} suggestedContact={suggestedContact} state={state} sender={sender} limits={limits}
      onMarkRequested={(pkg) => p.onMarkRequested(id, pkg)}
      onApprove={(pkg, known, note) => p.onApproveRecovery(id, pkg, known, note)}
      onApproveAndSend={p.onApproveAndSend ? (pkg, known, note) => p.onApproveAndSend!(id, pkg, known, note) : undefined}
      approval={p.approval}
      onSubmitForApproval={p.onSubmitForApproval ? (pkg, known, note) => p.onSubmitForApproval!(id, pkg, known, note) : undefined}
      onCancelApprovalRequest={p.onCancelApprovalRequest ? (note) => p.onCancelApprovalRequest!(id, note) : undefined}
      onEmailSent={p.onEmailSent ? (pkg, receipt) => p.onEmailSent!(id, pkg, receipt) : undefined}
      onContactHold={(reason) => p.onContactHold(id, reason)}
      recommendation={recommendRecoveryMethod(finding, p.records)}
    />
  ) : stage === 'requested' ? (
    <>
      {!state.requiresRevalidation && p.onFollowUpSent && p.onFollowUpDays ? (
        <GmailFollowUp key={`follow-up-${id}`} finding={finding} state={state} projectId={projectId} sender={sender}
          onSent={(receipt) => p.onFollowUpSent!(id, receipt)} onChangeDays={(days) => p.onFollowUpDays!(id, days)} />
      ) : null}
      <RecoveryProgressPanel key={id} finding={finding} state={state} canRecordMoney={canRecordMoney} onVendorUpdate={p.onVendorUpdate} onFollowUp={p.onFollowUp}
        onVerify={p.onVerifyRecovery} onReverse={canRecordMoney ? p.onReverseSettlement : undefined} onClose={p.onCloseRecovery} />
    </>
  ) : null;

  return (
    <section className="rc-sec">
      {stage === 'confirmed' && !panel && (
        <p className="rc-prose rc-quiet">The evidence has to pass review before a request can go to the vendor. Review it on the full case.</p>
      )}
      {(!!state.archivedRequests?.length || !!state.requiresRevalidation) && (
        <p className="rc-prose rc-quiet">This case has earlier or historical requests. Record their returns, or start a new request review, on the full case.</p>
      )}
      <div className="wk v4-live">
        {panel}
        <RecoveryAccountingPanel finding={finding} state={state} onReconcile={p.onReconcileRecovery} onReverse={canRecordMoney ? p.onReverseSettlement : undefined} />
      </div>
      <div className="rc-acts">
        {closedRemainder && <Button onClick={() => p.onReopenBalance(id)}>Reopen remaining balance</Button>}
        {canReopen && <Button kind="ghost" onClick={() => p.onReopen(id)}>{stage === 'recovered' ? 'Correct returned value' : 'Reopen case'}</Button>}
        <a className="btn ghost" href={`#/case/${id}`}>Open the full case</a>
      </div>
    </section>
  );
}
