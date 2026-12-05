// Recoveries and approvals as the live cases record them. No state of its own: every change goes through the host
// (store.ts useHost), which writes the case, and comes back as new live data (data/live.ts).
// The `_s` parameters stay so App, Sidebar and Home keep their calls; they carry nothing.
import type { CaseState } from '@/ledger/caseState';
import { RECOVERING, type Statuses } from '../data/derive';
import { turn, type Live } from '../data/recoveries-extra';
import { iso } from '../data/live';
import { approvals, draftById, recoveries, type Draft, type Recovery, type Status } from '../data/sample';

export type RecoveryState = Record<string, never>;
const NONE: RecoveryState = {};
export const useRecoveryState = (): RecoveryState => NONE;

/** A recovery's state as its case records it: its status, and the approval waiting on it, given, or sent back. */
export function liveOf(_s: RecoveryState, id: string, state?: CaseState | null): Live {
  const a = approvals.find((x) => x.recoveryId === id);
  const status = recoveries.find((r) => r.id === id)?.status ?? 'Ready to request';
  const sentBack = !a && status === 'Ready to request' && !!state?.approvalReturned;
  return { status, approval: a?.state ?? (sentBack ? 'rejected' : undefined), askedOn: a?.requestedAt };
}

/** The one live recovery list: every recoverable finding in recovery on its live case. */
export const liveRecoveries = (_triage: Statuses, _s: RecoveryState): Recovery[] => recoveries;

/** The request draft on this recovery that has not gone out yet, if the case has one. */
export function openDraft(_s: RecoveryState, r: Recovery): Draft | undefined {
  const d = r.draftId ? draftById(r.draftId) : undefined;
  return d?.state === 'draft' ? d : undefined;
}

/** One request in the approvals queue: waiting, approved, or sent back (rejected) with the approver's note. */
export type ApprovalRow = {
  id: string; recoveryId: string; findingId: string; rec: Recovery; draft?: Draft; state: 'waiting' | 'approved' | 'rejected';
  /** Who sent it for approval (as the case records actors), and the day. */
  by: string; askedOn: string; days: number; status: Status;
  decidedOn?: string; decidedBy?: string | null; note?: string | null;
};

export const approvalId = (findingId: string) => `a-${findingId}`;

/** Requests waiting on approval or approved (live.ts), plus, when `stateOf` can read the case, ones sent back. */
export function approvalRows(_s: RecoveryState, recs: Recovery[], stateOf?: (findingId: string) => CaseState | null | undefined): ApprovalRow[] {
  return recs.flatMap((rec): ApprovalRow[] => {
    const a = approvals.find((x) => x.recoveryId === rec.id);
    const s = stateOf?.(rec.findingId);
    const base = { id: approvalId(rec.findingId), recoveryId: rec.id, findingId: rec.findingId, rec, draft: rec.draftId ? draftById(rec.draftId) : undefined, status: rec.status };
    if (a?.state === 'waiting') return [{ ...base, state: 'waiting', by: a.requestedBy, askedOn: a.requestedAt, days: a.waitingDays }];
    if (a?.state === 'approved') {
      const on = a.decidedAt ?? a.requestedAt;
      return [{ ...base, state: 'approved', by: '', askedOn: on, days: 0, decidedOn: on, decidedBy: s?.approvedBy ?? a.requestedBy }];
    }
    const back = s?.approvalReturned;
    if (back && rec.status === 'Ready to request') {
      return [{ ...base, state: 'rejected', by: '', askedOn: iso(back.at), days: 0, decidedOn: iso(back.at), decidedBy: back.by, note: back.note }];
    }
    return [];
  });
}

/** Nav counts, each the same rows a page shows: recoveries whose next step is yours (including approved requests
 *  still to send), and requests waiting for approval. */
export const liveCounts = (s: RecoveryState, recs: Recovery[]) => ({
  recoveries: recs.filter((r) => ['you', 'approved'].includes(turn(r, liveOf(s, r.id), !!openDraft(s, r)).who)).length,
  approvals: approvalRows(s, recs).filter((a) => a.state === 'waiting').length,
});

/** Open = not Returned or Closed. */
export const isOpenRecovery = (r: Recovery) => r.status === 'Ready to request' || RECOVERING.includes(r.status);
