// #/recoveries/:id  The recovery as a full page (D4), on Linear 19's model: 720 main + 48 + 280 rail.
// Main: who and what, the D2 status, the money step line (each figure once, returned money in --returned),
// the thread with the vendor, then the draft at the end. Rail: facts and the activity log.
import { useState } from 'react';
import { EmailDraft } from '../components/EmailDraft';
import { Icon } from '../components/Icon';
import { StatusGlyph } from '../components/StatusGlyph';
import { Timeline } from '../components/Timeline';
import { Amount, Button, Monogram } from '../components/primitives';
import { clockAt, isAfterHours, nextBusinessMorning, requestDraftFor, steps, turn, type Message } from '../data/recoveries-extra';
import { company, findingById, people, vendorById, type Draft, type Recovery } from '../data/sample';
import { day } from '../format';
import { navigate, useEscape, useStore } from '../store';
import { actions, approvalId, bodyOf, eventsOf, liveOf, openDraft, useRecoveryState } from './recoveryStore';
import '../styles/recoveries.css';

export function RecoveryPage({ id }: { id: string }) {
  const s = useRecoveryState();
  const { route, showToast, recoveries } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  useEscape(() => navigate('#/recoveries'), editing === null);

  const r = recoveries.find((x) => x.id === id);
  if (!r) return <div className="page"><p className="empty">No recovery with this link.</p></div>;
  const v = vendorById(r.vendorId);
  const f = findingById(r.findingId)!;
  const live = liveOf(s, id);
  const draft = openDraft(s, r);
  const t = turn(r, live, !!draft);
  const night = isAfterHours(route.query);
  const thread = s.thread[id] ?? [];

  return (
    <div className="page fpage">
      <div className="fp-head">
        <a className="back" href="#/recoveries"><Icon name="back" />Recoveries</a>
      </div>

      <div className="fp-cols">
        <div className="fp-main rc-main">
          <header>
            <div className="rc-title"><Monogram initials={v.initials} size="lg" /><h1>{v.name}</h1></div>
            <p className="rc-sub">{f.type} · {r.sub.split(' · ')[0]}</p>
            <p className="rc-status"><StatusGlyph status={live.status} /><span className="ink3">· {t.line}</span></p>
          </header>

          <MoneySteps r={r} />

          {thread.length > 0 && (
            <section className="rc-sec">
              <h2 className="slabel">Emails with {v.short} <span className="meta ink3">{thread.length}</span></h2>
              <Thread key={thread.length} messages={thread} allClosed={!!draft} />
            </section>
          )}

          <NextAction r={r} draft={draft} night={night} editing={editing} setEditing={setEditing}
            toast={showToast} vendorName={v.name} />
        </div>

        <aside className="fp-rail rc-rail">
          <dl className="facts-grid">
            <div className="fr"><dt className="l">Vendor</dt><dd><a href={`#/vendors/${v.id}`}>{v.name}</a></dd></div>
            <div className="fr"><dt className="l">Finding</dt><dd><a href={`#/findings/${f.id}`}>{f.type}</a></dd></div>
            <div className="fr"><dt className="l">Contact</dt><dd>{v.contact.name}</dd></div>
            <div className="fr"><dt className="l">Sends from</dt><dd>{people.dana.email}</dd></div>
            <div className="fr"><dt className="l">Approver</dt><dd>{people.marco.full}</dd></div>
            <div className="fr"><dt className="l">Sending</dt><dd>{company.businessHours}</dd></div>
          </dl>
          <h2 className="slabel rc-rail-label">Activity</h2>
          <Timeline events={eventsOf(s, id)} />
        </aside>
      </div>
    </div>
  );
}

/** The D2 path as a step line. Dates for events, a figure only where a D2 figure lives, returned money in green. */
function MoneySteps({ r }: { r: Recovery }) {
  const s = useRecoveryState();
  return (
    <ol className="rc-steps">
      {steps(r, liveOf(s, r.id)).map((st) => (
        <li key={st.label} className={`${st.state} ${st.returned ? 'returned' : ''}`}>
          <span className="lb">{st.label}</span>
          <span className={`fv ${st.cents === undefined ? 'ev' : ''}`}>{st.cents === undefined ? st.value : <Amount cents={st.cents} raised />}</span>
          {st.note && <span className="dt">{st.note}</span>}
        </li>
      ))}
    </ol>
  );
}

/** Email thread, oldest first; older messages collapse to one line, the latest is open (email-client idiom).
 *  With a draft waiting, all stay closed so the draft is in view. */
function Thread({ messages, allClosed }: { messages: Message[]; allClosed: boolean }) {
  const [open, setOpen] = useState<number>(allClosed ? -1 : messages.length - 1);
  return (
    <ul className="thread">
      {messages.map((m, i) => (
        <li key={i} className={i === open ? 'open' : ''}>
          <button type="button" className="msg-row" aria-expanded={i === open} onClick={() => setOpen(i === open ? -1 : i)}>
            <span className="who">{m.from}</span>
            <span className="peek">{i === open ? `to ${m.to}` : m.body[0]}</span>
            <time>{m.time === 'Just now' || m.time.startsWith('Sends') ? m.time : `${day(m.date)}, ${m.time}`}</time>
          </button>
          {i === open && (
            <div className="msg">
              <p className="msg-subj">{m.subject}</p>
              {m.body.map((p, j) => <p key={j}>{p}</p>)}
              {m.attachments && <p className="msg-att">Attached: {m.attachments.join(', ')}</p>}
              {(m.note || m.reading) && <p className="msg-note">{m.reading ?? m.note}</p>}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

type NextProps = {
  r: Recovery; draft?: Draft; night: boolean; editing: string | null; setEditing: (t: string | null) => void;
  toast: ReturnType<typeof useStore>['showToast']; vendorName: string;
};

/** The end of the page: the draft with Send, the request waiting on Marco, or the step that starts it. */
function NextAction({ r, draft, night, editing, setEditing, toast, vendorName }: NextProps) {
  const s = useRecoveryState();
  const id = r.id;
  const live = liveOf(s, id);

  // Waiting on Marco: the exact email he is reviewing, read-only, with Nudge (once a day, D10).
  if (live.approval === 'waiting') {
    const d = requestDraftFor(r);
    const nudged = s.nudged[id];
    return (
      <section className="rc-sec">
        <p className="rc-by">Sent to Marco for approval {live.askedOn && live.askedOn !== '2026-11-27' ? day(live.askedOn) : 'today'}</p>
        <EmailDraft draft={d} body={bodyOf(s, d)} actions={<>
          <Button disabled={nudged} onClick={() => toast({ message: 'Nudged Marco · you can nudge again tomorrow', undo: actions.nudge(id) })}>
            {nudged ? 'Nudged today' : 'Nudge Marco'}
          </Button>
          <a className="btn text" href={`#/approve/${approvalId(id)}`}>Preview Marco’s page</a>
          <span className="sp" />
          <span className="meta ink3">Sends from {people.dana.email} once Marco approves</span>
        </>} />
      </section>
    );
  }

  if (live.approval === 'rejected' && live.status === 'Ready to request') {
    return (
      <section className="rc-sec">
        <p className="rc-quiet">Marco rejected the request: “{s.rejectReason[id].replace('…', '')}”. Nothing was sent to {vendorName.replace(/\.$/, '')}.</p>
        <div className="rc-start rc-acts">
          <Button kind="primary" onClick={() => toast({ message: 'Request reopened as a draft', undo: actions.redraft(r) })}>Redraft the request</Button>
          <Button onClick={() => toast({ message: `${vendorName.replace(/\.$/, '')} closed · nothing returned`, undo: actions.close(id) })}>Close, nothing returned</Button>
        </div>
      </section>
    );
  }

  if (live.status === 'Ready to request' && !live.approval && !draft) {
    return (
      <section className="rc-sec">
        <p className="rc-quiet">Reclaim can draft the request from the proof on the finding. Marco approves it before anything reaches {vendorById(r.vendorId).short}.</p>
        <div className="rc-start"><Button kind="primary" onClick={() => actions.draftRequest(r)}>Draft the request</Button></div>
      </section>
    );
  }

  if (!draft) return null;

  // While a send is pending the draft is locked: the toast's Undo is the only way back (re-review N2).
  const pend = s.pending[r.id];
  if (pend) {
    return (
      <section className="rc-sec">
        <p className="rc-by">{draft.kind} · sending from {people.dana.email}</p>
        <EmailDraft draft={draft} body={bodyOf(s, draft)} unconfirmed={false}
          actions={<span className="meta ink3">Sending at {clockAt(pend.at)}</span>} />
      </section>
    );
  }

  const edited = !!s.edits[draft.id];
  const first = draft.kind === 'Request'; // first contact goes to the approver (D10)
  const isEditing = editing !== null;
  const save = () => { if (editing !== null && editing !== bodyOf(s, draft).join('\n\n')) actions.edit(draft, editing); setEditing(null); };
  const send = () => {
    save();
    if (first) return toast({ message: 'Sent to Marco for approval', undo: actions.askMarco(draft) });
    const undo = actions.send(draft, night);
    if (night) toast({ message: `Scheduled for ${nextBusinessMorning} from ${people.dana.email}`, undo });
    else toast({ message: `Sending to ${vendorName}`, sendIn: 30, sentMessage: `Sent from ${people.dana.email}`, undo });
  };
  const label = first ? 'Ask Marco to approve' : night ? `Schedule for ${nextBusinessMorning}` : 'Send';

  return (
    <section className="rc-sec">
      <p className="rc-by">{edited ? 'Drafted by Reclaim · edited by Dana · not sent' : `${draft.kind} drafted by Reclaim · not sent`}</p>
      <EmailDraft draft={draft} body={bodyOf(s, draft)} unconfirmed={!edited}
        editing={isEditing ? { text: editing, onChange: setEditing } : undefined}
        actions={<>
          <Button kind="primary" onClick={send}>{label}</Button>
          <Button onClick={() => (isEditing ? save() : setEditing(bodyOf(s, draft).join('\n\n')))}>{isEditing ? 'Done' : 'Edit'}</Button>
          <Button kind="text" onClick={() => { setEditing(null); toast({ message: `${draft.kind} discarded`, undo: actions.discard(draft) }); }}>Discard</Button>
          <span className="sp" />
          <span className="meta ink3">
            {first ? 'First requests go to Marco' : night ? 'After hours: waits for the next business morning' : `${company.businessHours} · 30 s to undo`}
          </span>
        </>} />
    </section>
  );
}
