// Suggested follow-ups for the Recoveries calendar (demo simplification, 2026-12-06). Suggestions only: nothing here
// sends, schedules or writes to a case. A person opens the recovery and decides; Reclaim never follows up on its own.
//
// Rules, per recovery:
//   - Closed (returned in full, closed with nothing back, dismissed) → nothing; closing cancels any suggestion.
//   - Weak signal → a "Check evidence" task instead of a follow-up, whether or not a request went out.
//   - No approved send yet → nothing to follow up.
//   - The vendor replied since our last message → paused until a person acts on the reply.
//   - Otherwise one reminder per cycle: 7 days after the last send for a Stronger signal, 14 days for the rest. A new
//     cycle starts only when a follow-up is actually sent (recorded), so the calendar never stacks reminders.
//   - A follow-up date a person set on the case wins over the suggestion.
// The clock is passed in (`now`), so tests and the demo can move time without touching the system clock.
import type { CaseState } from '@/ledger/caseState';
import { settlementsOf } from '@/recovery/financials';
import { VENDOR_STATUS } from '@/recovery/vendorStatus';
import type { Status, VerdictWord } from './sample';

export const DAY_MS = 864e5;
export const CADENCE_DAYS: Record<VerdictWord, number | null> = { 'Stronger signal': 7, 'Needs more evidence': 14, 'Weak signal': null };

const CLOSED: Status[] = ['Returned', 'Closed (nothing returned)', 'Dismissed', 'Resolved'];

/** What the scheduler needs to know about one recovery, read from its case. Times are epoch ms. */
export type FollowUpCase = {
  recoveryId: string; vendor: string; strength: VerdictWord; status: Status;
  /** When the approved request went out (a real or simulated send); null before. */
  sentAt: number | null;
  /** Follow-ups that actually went out or were recorded as sent. */
  followUpsAt: number[];
  /** Vendor replies and returns recorded on the case. */
  repliesAt: number[];
  /** A date a person set on the case (a chosen follow-up cadence); respected over the suggestion. */
  explicitDueAt?: number | null;
};

export type FollowUp = {
  recoveryId: string; vendor: string;
  kind: 'follow-up' | 'check-evidence';
  /** due: on or past its day; upcoming: later; paused: the vendor replied and a person should read it first. */
  state: 'due' | 'upcoming' | 'paused';
  /** Day the suggestion falls on (epoch ms); for paused, the reply that paused it. */
  at: number;
  /** One line a reader understands without the rules above. */
  line: string;
};

export function suggestFollowUp(c: FollowUpCase, now: number): FollowUp | null {
  if (CLOSED.includes(c.status)) return null;
  const base = { recoveryId: c.recoveryId, vendor: c.vendor };
  const cadence = CADENCE_DAYS[c.strength];
  if (cadence === null) {
    return { ...base, kind: 'check-evidence', state: 'due', at: c.sentAt ?? now, line: 'Weak signal · check the evidence before any follow-up' };
  }
  if (c.sentAt === null) return null;
  const last = Math.max(c.sentAt, ...c.followUpsAt);
  const reply = Math.max(-Infinity, ...c.repliesAt);
  if (reply > last) return { ...base, kind: 'follow-up', state: 'paused', at: reply, line: 'Paused · the vendor replied or returned money; review it before following up' };
  if (c.explicitDueAt != null) {
    return { ...base, kind: 'follow-up', state: c.explicitDueAt <= now ? 'due' : 'upcoming', at: c.explicitDueAt, line: 'Follow-up · the date set on the case' };
  }
  const at = last + cadence * DAY_MS;
  return { ...base, kind: 'follow-up', state: at <= now ? 'due' : 'upcoming', at, line: `Suggested follow-up · ${cadence} days after the last message` };
}

/** Every suggestion, due first, then upcoming by day, then paused. */
export function suggestFollowUps(cases: FollowUpCase[], now: number): FollowUp[] {
  const rank = { due: 0, upcoming: 1, paused: 2 } as const;
  return cases.flatMap((c) => suggestFollowUp(c, now) ?? []).sort((a, b) => rank[a.state] - rank[b.state] || a.at - b.at);
}

/** The scheduler's view of a live case. A send counts once the request stage says it went out. */
export function followUpCaseOf(base: Pick<FollowUpCase, 'recoveryId' | 'vendor' | 'strength' | 'status'>, s: CaseState): FollowUpCase {
  const sentStage = s.recoveryStage === 'requested' || s.recoveryStage === 'recovered' || s.recoveryStage === 'not_recovered';
  const sentAt = sentStage ? s.recoverySentEmail?.sentAt ?? s.recoveryRequestedAt ?? null : null;
  const updates = s.vendorUpdates ?? [];
  return {
    ...base, sentAt,
    followUpsAt: [...(s.recoveryFollowUps ?? []).map((g) => g.sentAt), ...updates.filter((u) => u.status === 'followed_up').map((u) => u.at)],
    repliesAt: [...updates.filter((u) => VENDOR_STATUS[u.status].progress).map((u) => u.at), ...settlementsOf(s).map((x) => x.settledAt)],
    // Only a cadence a person chose counts as explicit; the model's own default schedule is not.
    explicitDueAt: s.followUpAfterDays != null ? s.nextFollowUpAt ?? null : null,
  };
}
