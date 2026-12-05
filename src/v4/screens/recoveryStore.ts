// Live state for Recoveries, Approvals and Marco's phone page. Module-level so it survives route changes and is
// shared by Dana's screens and Marco's page (App.tsx state is finding triage; it reads this store, never writes it).
// Every action returns an undo that restores the state from just before it.
import { useSyncExternalStore } from 'react';
import { RECOVERING, type Statuses } from '../data/derive';
import {
  clockAt, nextBusinessMorning, requestDraftFor, sessionRecovery, threads, turn, type Live, type Message,
} from '../data/recoveries-extra';
import { approvals, draftById, findings, people, recoveries, today, type Draft, type Event, type Recovery } from '../data/sample';

type DraftLive = 'draft' | 'sent' | 'discarded';
/** An email inside its 30-second undo window (D11): it leaves at `at`, when the store commits it. */
type Pending = { at: number; message: Message; event: Event; sentVerb: string; draftId: string };
type State = {
  live: Record<string, Live>;
  drafts: Record<string, DraftLive>;
  /** Text Dana changed with Edit; the dashed "not yet confirmed" border goes once edited (principle 10). */
  edits: Record<string, string>;
  /** Recoveries whose first request Reclaim has drafted (Bayview and any finding confirmed this session). */
  drafted: Record<string, boolean>;
  nudged: Record<string, boolean>;
  thread: Record<string, Message[]>;
  events: Record<string, Event[]>;
  rejectReason: Record<string, string>;
  pending: Record<string, Pending>;
};

export const SEND_DELAY_MS = 30_000; // --send-delay

let state: State = {
  live: {
  },
  drafts: {},
  edits: {}, drafted: {}, nudged: {},
  thread: { ...threads }, events: {}, rejectReason: {}, pending: {},
};
const subs = new Set<() => void>();
const set = (next: State) => { state = next; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => subs.delete(f); };

export const useRecoveryState = () => useSyncExternalStore(subscribe, () => state);
export type RecoveryState = State;

/** Live state of one recovery; a recovery confirmed this session starts at Ready to request. */
export const liveOf = (s: State, id: string): Live => s.live[id] ?? realLive(id);
/** A recovery's state as the live case records it: its status, and the approval waiting on it or given. */
function realLive(id: string): Live {
  const a = approvals.find((x) => x.recoveryId === id);
  return { status: recoveries.find((r) => r.id === id)?.status ?? 'Ready to request', approval: a?.state, askedOn: a?.requestedAt };
}
const eventsOf = (s: State, id: string): Event[] => s.events[id] ?? [{ date: today, who: people.preparer.name, verb: 'confirmed the finding' }];
export { eventsOf };

/** The one live list of recoveries (M2): the sample's recoveries plus every recoverable finding confirmed this session,
 *  each carrying its live status. Home, Recoveries, Approvals, the sidebar and the figures all read this. */
export function liveRecoveries(triage: Statuses, s: State): Recovery[] {
  const session = findings.filter((f) => f.track === 'Recoverable' && !f.recoveryId && triage[f.id] === 'Ready to request').map(sessionRecovery);
  return [...recoveries, ...session].map((r) => ({ ...r, status: s.live[r.id]?.status ?? r.status }));
}

/** Takes back one action's own edits from `cur`, leaving later actions alone: entries it added go, values it
 *  changed go back (unless changed again since), and items it added to a list are removed by identity. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function revert(cur: any, before: any, after: any): any {
  if (after === before) return cur;
  if (Array.isArray(after)) {
    const added = after.filter((x) => !(before ?? []).includes(x));
    return (cur ?? []).filter((x: unknown) => !added.includes(x));
  }
  if (after && typeof after === 'object' && cur && typeof cur === 'object') {
    const out = { ...cur };
    for (const k of new Set([...Object.keys(before ?? {}), ...Object.keys(after)])) {
      if (after[k] === before?.[k]) continue;
      if (before?.[k] === undefined && out[k] === after[k]) delete out[k];
      else out[k] = revert(out[k], before?.[k], after[k]);
    }
    return out;
  }
  return cur === after ? before : cur;
}
{ // self-check: undoing the first of two actions keeps the second
  const s0 = { live: { a: { status: 'x' } }, list: [1] as unknown[], n: false };
  const s1 = { ...s0, live: { a: { status: 'y' } }, list: [...s0.list, 2] };
  const s2 = { ...s1, live: { ...s1.live, b: { status: 'z' } }, list: [...s1.list, 3], n: true };
  const r = revert(s2, s0, s1);
  console.assert(r.live.a.status === 'x' && r.live.b.status === 'z' && r.list.join() === '1,3' && r.n === true, 'recoveryStore: revert broke');
}

/** Runs a change and returns its undo, which takes back only this change (a later action keeps its effect). */
function change(fn: (s: State) => State): () => void {
  const before = state;
  const after = fn(state);
  set(after);
  return () => set(revert(state, before, after));
}

const log = (s: State, id: string, e: Omit<Event, 'date'>) => ({ ...s.events, [id]: [{ date: today, ...e }, ...eventsOf(s, id)] });

/** The draft waiting on this recovery, if any (each recovery's draft goes to that recovery's vendor). */
export function openDraft(s: State, r: Recovery): Draft | undefined {
  const d = r.draftId ? draftById(r.draftId) : s.drafted[r.id] ? requestDraftFor(r) : undefined;
  return d && (s.drafts[d.id] ?? 'draft') === 'draft' ? d : undefined;
}

export const bodyOf = (s: State, d: Draft) => s.edits[d.id]?.split('\n\n') ?? d.body;

const asMessage = (d: Draft, body: string[], time: string, note: string): Message => ({
  date: today, time, dir: 'out', from: people.preparer.full, to: d.to.label, subject: d.subject, body, attachments: d.attachments, note,
});

/** The send leaves when its window ends, even if the page or toast that started it is gone (M3). */
function commit(id: string, at: number) {
  const p = state.pending[id];
  if (!p || p.at !== at) return; // undone, or replaced by a later send
  const l = liveOf(state, id);
  const { [id]: _, ...pending } = state.pending;
  set({
    ...state, pending,
    live: { ...state.live, [id]: { ...l, sendAt: undefined, sentToday: true, status: l.status === 'Approved' ? 'With vendor' : l.status } },
    drafts: { ...state.drafts, [p.draftId]: 'sent' },
    thread: { ...state.thread, [id]: [...(state.thread[id] ?? []), p.message] },
    events: { ...state.events, [id]: eventsOf(state, id).map((e) => (e === p.event ? { ...e, verb: p.sentVerb } : e)) },
  });
}

/** Starts a 30-second send: the change is made now in its "sending" form, and a store-level timer commits it. */
function sending(id: string, d: Draft, fn: (s: State, p: Pending) => State): () => void {
  const at = Date.now() + SEND_DELAY_MS;
  const p = { at, draftId: d.id } as Pending; // fn fills in the message, the event and the verb once sent
  const undo = change((s) => fn(s, p));
  const t = setTimeout(() => commit(id, at), SEND_DELAY_MS);
  const full = () => { clearTimeout(t); undo(); };
  undos[id] = full;
  return full;
}
const undos: Record<string, () => void> = {};
/** Takes back a send still inside its window, for a page that did not start it (Marco returning to his page, n4). */
export const cancelSend = (id: string) => { if (state.pending[id]) undos[id]?.(); };

export const actions = {
  /** Reclaim drafts the first request from the finding's proof (D8: AI drafts, a person sends it to the approver). */
  draftRequest: (r: Recovery) => change((s) => ({ ...s, drafted: { ...s.drafted, [r.id]: true }, events: log(s, r.id, { who: 'Request', verb: 'drafted by Reclaim · not sent' }) })),

  edit: (d: Draft, text: string) => change((s) => ({ ...s, edits: { ...s.edits, [d.id]: text } })),

  /** Dana sends a follow-up or note to the vendor's existing contact (D10: follow-ups need no approver by default).
   *  Daytime: it sends in 30 s (undo until then). After hours: scheduled for the next business morning (D11). */
  send: (d: Draft, night: boolean) => {
    const id = d.recoveryId;
    const how = `${state.edits[d.id] ? 'edited and ' : ''}`;
    if (night) return change((s) => ({
      ...s, drafts: { ...s.drafts, [d.id]: 'sent' },
      thread: { ...s.thread, [id]: [...(s.thread[id] ?? []), asMessage(d, bodyOf(s, d), `Sends ${nextBusinessMorning}`, `${s.edits[d.id] ? 'Edited' : 'Drafted by Reclaim'} · scheduled by Dana`)] },
      events: log(s, id, { who: d.kind, verb: `drafted by Reclaim · ${how}scheduled by Dana for ${nextBusinessMorning}` }),
    }));
    return sending(id, d, (s, p) => {
      const time = clockAt(p.at);
      p.message = asMessage(d, bodyOf(s, d), time, `${s.edits[d.id] ? 'Edited' : 'Drafted by Reclaim'} · sent by Dana`);
      p.sentVerb = `drafted by Reclaim · ${how}sent by Dana ${time}`;
      const events = log(s, id, { who: d.kind, verb: `drafted by Reclaim · ${how}sending ${time}` });
      p.event = events[id][0];
      return { ...s, events, pending: { ...s.pending, [id]: p }, live: { ...s.live, [id]: { ...liveOf(s, id), sendAt: p.at } } };
    });
  },

  discard: (d: Draft) => change((s) => ({
    ...s, drafts: { ...s.drafts, [d.id]: 'discarded' },
    events: log(s, d.recoveryId, { who: 'Dana', verb: `discarded the ${d.kind.toLowerCase()} Reclaim drafted` }),
  })),

  /** First contact goes to the approver (D10); the request joins Marco's queue. */
  askMarco: (d: Draft) => {
    const undo = change((s) => ({
      ...s, drafts: { ...s.drafts, [d.id]: 'sent' },
      live: { ...s.live, [d.recoveryId]: { ...liveOf(s, d.recoveryId), approval: 'waiting', askedOn: today } },
      events: log(s, d.recoveryId, { who: 'Request', verb: 'drafted by Reclaim · sent to Marco for approval by Dana' }),
    }));
    // Once Marco has decided, the ask can no longer be taken back (re-review: a late Undo stranded Bayview in Waiting).
    return () => { if (liveOf(state, d.recoveryId).approval === 'waiting') undo(); };
  },

  /** Marco's comment from his phone page lands in the recovery's activity, where Dana sees it (D10). */
  comment: (recoveryId: string, text: string) => change((s) => ({ ...s, events: log(s, recoveryId, { who: 'Marco', verb: 'commented', quote: `“${text}”` }) })),

  nudge: (id: string) => change((s) => ({ ...s, nudged: { ...s.nudged, [id]: true }, events: log(s, id, { who: 'Dana', verb: 'nudged Marco' }) })),

  /** Marco approves: the status is Approved at once (D2: approved, not sent). Daytime, it sends from Dana's address when
   *  the 30-second window ends and becomes With vendor; after hours it waits for the next business morning (D11). */
  approve: (recoveryId: string, d: Draft, night: boolean) => {
    const approved = (s: State): State => ({
      ...s, live: { ...s.live, [recoveryId]: { ...liveOf(s, recoveryId), status: 'Approved', approval: 'approved' } },
    });
    if (night) return change((s) => {
      const a = approved(s);
      return {
        ...a,
        thread: { ...s.thread, [recoveryId]: [...(s.thread[recoveryId] ?? []), asMessage(d, bodyOf(s, d), `Sends ${nextBusinessMorning}`, 'Approved by Marco · scheduled from dana@copperkettle.cafe')] },
        events: log(s, recoveryId, { who: 'Request', verb: `approved by Marco · sends ${nextBusinessMorning}` }),
      };
    });
    return sending(recoveryId, d, (s, p) => {
      const a = approved(s);
      const time = clockAt(p.at);
      p.message = asMessage(d, bodyOf(s, d), time, 'Approved by Marco · sent from dana@copperkettle.cafe');
      p.sentVerb = `approved by Marco · sent ${time}`;
      const events = log(s, recoveryId, { who: 'Request', verb: `approved by Marco · sending ${time}` });
      p.event = events[recoveryId][0];
      return { ...a, events, pending: { ...s.pending, [recoveryId]: p }, live: { ...a.live, [recoveryId]: { ...a.live[recoveryId], sendAt: p.at } } };
    });
  },

  reject: (recoveryId: string, reason: string) => change((s) => ({
    ...s,
    live: { ...s.live, [recoveryId]: { ...liveOf(s, recoveryId), approval: 'rejected' } },
    rejectReason: { ...s.rejectReason, [recoveryId]: reason },
    events: log(s, recoveryId, { who: 'Request', verb: 'rejected by Marco', quote: `“${reason.replace('…', '')}”` }),
  })),

  /** After a rejection Dana either reopens the request as a draft (to edit and ask again) or closes it (re-review n7). */
  redraft: (r: Recovery) => change((s) => ({
    ...s,
    live: { ...s.live, [r.id]: { ...liveOf(s, r.id), approval: undefined } },
    drafts: { ...s.drafts, [requestDraftFor(r).id]: 'draft' },
    events: log(s, r.id, { who: 'Dana', verb: 'reopened the request as a draft' }),
  })),
  close: (id: string) => change((s) => ({
    ...s,
    live: { ...s.live, [id]: { ...liveOf(s, id), status: 'Closed (nothing returned)' } },
    events: log(s, id, { who: 'Dana', verb: 'closed it · nothing returned' }),
  })),
};

/** Approvals as Dana and Marco see them: every recovery Dana has asked Marco about, with its live decision (B2). */
export type ApprovalRow = {
  id: string; recoveryId: string; rec: Recovery; draft: Draft; state: 'waiting' | 'approved' | 'rejected';
  askedOn: string; days: number; sendAt?: number; status: Live['status'];
};

export const approvalId = (recoveryId: string) => `a-${recoveryId.slice(2)}`;

export function approvalRows(s: State, recs: Recovery[]): ApprovalRow[] {
  return recs.filter((r) => liveOf(s, r.id).approval).map((r) => {
    const l = liveOf(s, r.id);
    const askedOn = l.askedOn ?? today;
    return {
      id: approvalId(r.id), recoveryId: r.id, rec: r, draft: requestDraftFor(r), state: l.approval!, askedOn,
      days: Math.round((Date.parse(today) - Date.parse(askedOn)) / 864e5), sendAt: l.sendAt, status: l.status,
    };
  });
}

/** Nav counts, each the same rows a page shows (amendment 4):
 *  Recoveries = recoveries waiting on you (Dana), across every tab; the Recoveries page says "N waiting on you".
 *  Approvals = the Waiting tab. */
export const liveCounts = (s: State, recs: Recovery[]) => ({
  recoveries: recs.filter((r) => turn(r, liveOf(s, r.id), !!openDraft(s, r)).who === 'you').length,
  approvals: approvalRows(s, recs).filter((a) => a.state === 'waiting').length,
});

/** Open = not Returned or Closed. */
export const isOpenRecovery = (r: Recovery) => r.status === 'Ready to request' || RECOVERING.includes(r.status);
