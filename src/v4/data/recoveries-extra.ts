// Recoveries, approvals and the approver page: the vendor thread, who acts next and the approval decision, all read
// from the live case (CaseState). Nothing here sends, approves or rejects; the host's handlers do (store.ts).
import type { ComponentProps } from 'react';
import type { CaseDetail } from '@/workspace/views/CaseDetail';
import type { RequestPackage } from '@/workspace/views/RecoveryPanels';
import { REVERSAL_REASON_LABEL, type CaseState } from '@/ledger/caseState';
import { settlementsOf, validSettlements } from '@/recovery/financials';
import { VENDOR_STATUS } from '@/recovery/vendorStatus';
import { evaluateEligibility } from '@/recovery/eligibility';
import { money } from '../format';
import { toMinor } from '@/lib/currency';
import { iso } from './live';
import { people, today, type Recovery, type Status } from './sample';

export type CaseProps = ComponentProps<typeof CaseDetail>;

/** One entry in a recovery's thread with the vendor: an email that went out, a reply or a return recorded on the case. */
export type Message = {
  at: number; date: string; time: string; dir: 'out' | 'in'; from: string; to: string; subject: string; body: string[];
  attachments?: string[];
  /** Provenance in words: how it went out, or that a person recorded it. */
  note?: string;
};

const METHOD: Record<string, string> = { refund: 'Refund', credit: 'Applied credit', offset: 'Offset' };

const paras = (text: string | null | undefined) => (text ?? '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
const stamp = (at: number) => ({ at, date: iso(at), time: new Date(at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) });

/** The thread, oldest first, from what the case recorded: the request (Gmail's receipt, or a send recorded by hand),
 *  Gmail follow-ups, vendor replies and returns. A request that has not gone out is not in it. */
export function threadOf(vendor: string, s: CaseState, currency: string): Message[] {
  const amount = (major: number) => money(toMinor(major, currency), currency);
  const out: Message[] = [];
  const sentAt = s.recoverySentEmail?.sentAt ?? s.recoveryRequestedAt;
  const sentStage = s.recoveryStage === 'requested' || s.recoveryStage === 'recovered' || s.recoveryStage === 'not_recovered';
  const subject = s.recoverySubject ?? '';
  if (sentStage && sentAt) {
    const g = s.recoverySentEmail;
    out.push({
      ...stamp(sentAt), dir: 'out', from: g?.from ?? 'You', to: g?.to ?? s.recoveryRecipientEmail ?? vendor, subject,
      body: paras(s.recoveryDraft), attachments: s.recoveryEvidenceAttachment ? ['payment-evidence.txt'] : undefined,
      note: g ? 'Sent from your Gmail · Gmail accepted it' : s.recoverySimulated ? 'Sample data · a simulated send, nothing reached the vendor' : 'Recorded as sent by hand',
    });
  }
  (s.recoveryFollowUps ?? []).forEach((g) => out.push({
    ...stamp(g.sentAt), dir: 'out', from: g.from, to: g.to, subject: subject ? `Re: ${subject}` : 'Follow-up', body: [],
    note: 'Follow-up sent from your Gmail · Gmail accepted it',
  }));
  (s.vendorUpdates ?? []).forEach((u) => {
    const info = VENDOR_STATUS[u.status];
    // Our own reminders ("I sent a follow-up", "No response yet") are notes on the case, not emails.
    // In the sample, a follow-up is part of the simulated conversation, so it reads as the email it stands for.
    if (u.status === 'followed_up' && s.recoverySimulated) {
      out.push({ ...stamp(u.at), dir: 'out', from: 'You', to: s.recoveryRecipientEmail ?? vendor, subject: subject ? `Re: ${subject}` : 'Follow-up', body: paras(u.note), note: 'Sample data · a simulated follow-up, nothing reached the vendor' });
      return;
    }
    if (!info.progress && (u.status === 'followed_up' || u.status === 'no_response')) {
      out.push({ ...stamp(u.at), dir: 'out', from: 'You', to: 'the case', subject: info.label, body: paras(u.note), note: 'Note on the case, nothing was sent' });
      return;
    }
    out.push({
      ...stamp(u.at), dir: info.progress ? 'in' : 'out', from: info.progress ? vendor : 'You', to: info.progress ? 'You' : vendor,
      subject: info.label + (u.amount ? ` · ${amount(u.amount)}` : ''), body: paras(u.note), note: 'Recorded on the case',
    });
  });
  settlementsOf(s).forEach((x) => out.push({
    ...stamp(x.settledAt), dir: 'in', from: vendor, to: 'You', subject: `${METHOD[x.method] ?? x.method} · ${amount(x.amount)}`,
    body: [`Reference ${x.reference}`, ...(x.appliedToBill ? [`Applied to ${x.appliedToBill}`] : [])],
    note: x.reversal ? `Reversed ${iso(x.reversal.at)}: ${REVERSAL_REASON_LABEL[x.reversal.reason]}. It no longer counts as returned.` : 'Return recorded on the case',
  }));
  return out.sort((a, b) => a.at - b.at);
}

/** Reasons offered by Send back; the approver may also write their own. */
export const rejectReasons = ['Needs more proof', 'Don’t contact this vendor', 'Other…'];

/** The approver by name only when the account knows a second person; otherwise the role. */
export const approverName = () => (people.approver?.email && people.approver.email !== people.preparer?.email ? people.approver.full : 'an approver');

/* ---------------------------------------------------------------- whose turn (D10) */

export type Live = {
  status: Status;
  /** The first request's approval: waiting, approved, or sent back (rejected). */
  approval?: 'waiting' | 'approved' | 'rejected';
  /** Day it was sent for approval. */
  askedOn?: string;
};

/** Who acts next, always visible. `who` groups the list; a closed recovery is no one's turn. */
export type Turn = { who: 'you' | 'approver' | 'approved' | 'vendor' | 'closed'; line: string };

export function turn(_r: Recovery, live: Live, draftOpen = false): Turn {
  switch (live.status) {
    case 'Returned': return { who: 'closed', line: 'Returned' };
    case 'Closed (nothing returned)': return { who: 'closed', line: 'Closed, nothing returned' };
    case 'Approved': return { who: 'approved', line: 'Approved · send the request' };
    case 'With vendor': return { who: 'vendor', line: 'Waiting on the vendor' };
    case 'Vendor agreed': return { who: 'vendor', line: 'Vendor agreed · record the money when it arrives' };
    case 'Partly returned': return { who: 'vendor', line: 'Partly returned' };
  }
  if (live.approval === 'waiting') {
    const days = live.askedOn ? Math.max(0, Math.round((Date.parse(today) - Date.parse(live.askedOn)) / 864e5)) : 0;
    return { who: 'approver', line: `Waiting for approval · ${days ? `${days} day${days === 1 ? '' : 's'}` : 'asked today'}` };
  }
  if (live.approval === 'rejected') return { who: 'you', line: 'Sent back · change it and ask again' };
  return { who: 'you', line: draftOpen ? 'Request drafted, not approved' : 'Prepare the request' };
}

/* ---------------------------------------------------------------- the approval decision, through the live handlers */

export type Decision = {
  /** This account may approve this request as it was sent for approval. */
  canApprove: boolean;
  /** The signed-in person prepared it. */
  mine: boolean;
  /** Why approving is not possible here, when the account could otherwise approve. */
  blocked: string | null;
  approve?: () => void;
  sendBack?: (note: string | null) => void;
  takeBack?: () => void;
};

/** What the approver can do with the request waiting on this case: approve exactly the package that was sent for approval
 *  (onApproveRecovery), send it back with a note, or (the preparer) take it back (onCancelApprovalRequest). Null when
 *  nothing is waiting or the plan locks the finding. */
export function decisionFor(p: CaseProps | null): Decision | null {
  const req = p?.state.approvalRequest;
  if (!p || !req) return null;
  const id = p.finding.id;
  const role = p.approval ?? { canApprove: true, secondApprover: false, userId: null, team: false };
  const mine = !!role.userId && req.preparedById === role.userId;
  const canApprove = role.canApprove && (!role.secondApprover || !mine);
  // The same gates the case page's request panel applies before it offers Approve, the amount cap included.
  const gate = evaluateEligibility(p.finding, p.finding.evidence, p.findings ?? []);
  const earlier = validSettlements(p.state).filter((x) => (x.requestGeneration ?? 1) !== (p.state.activeRequestGeneration ?? 1)).reduce((a, x) => a + x.amount, 0);
  const supported = Math.max(0, (gate.potentialAmountMinor ?? 0) - Math.round(earlier * 100));
  const blocked = p.state.recoveryStage !== 'confirmed' ? 'This request is no longer waiting.'
    : p.state.requiresRevalidation || !gate.eligible ? 'The evidence needs another review before it can be approved.'
      // The gate only passes USD (recovery/eligibility.ts), so these are USD cents.
      : Math.round(req.requestedAmount * 100) > supported ? `It asks for ${money(Math.round(req.requestedAmount * 100), 'USD')} but the records only support ${money(supported, 'USD')}. Send it back to change the amount.`
        : p.state.contactHold ? `Vendor contact is on hold: ${p.state.contactHold}`
          : null;
  const pkg: RequestPackage = {
    subject: req.subject, body: req.body, requestedAmount: req.requestedAmount, method: req.method,
    recipientEmail: req.recipientEmail, recipientConfirmed: true, evidenceAttachment: req.evidenceAttachment,
  };
  const cancel = p.onCancelApprovalRequest;
  return {
    canApprove, mine, blocked,
    approve: canApprove && !blocked ? () => p.onApproveRecovery(id, pkg, req.knownBeforeReclaim, req.knownBeforeNote) : undefined,
    sendBack: canApprove && !mine && cancel ? (note) => cancel(id, note) : undefined,
    takeBack: mine && cancel ? () => cancel(id, null) : undefined,
  };
}
