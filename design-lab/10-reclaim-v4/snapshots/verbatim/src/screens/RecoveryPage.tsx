// #/recoveries/:id  V4: a verbatim copy of Linear's project overview (linear/19). Header crumbs, view-tab pills, then
// the document column (tile, title, description, Properties, Resources, the "Latest update" card) beside a 389 px rail
// of cards (Details, Progress, Activity). Reclaim's pieces in Linear's language: the D2 money steps are the update
// card's milestone diff and the rail's Progress card (its three counters carry the money figures, each once), the
// vendor thread is a card of message rows, and the draft is a Linear card with its own buttons.
import { useState } from 'react';
import { EmailDraft } from '../components/EmailDraft';
import { Amount, Button } from '../components/primitives';
import { clockAt, isAfterHours, nextBusinessMorning, requestDraftFor, steps, turn, type Message, type Turn } from '../data/recoveries-extra';
import { company, findingById, people, vendorById, type Draft, type Event, type Recovery } from '../data/sample';
import { day } from '../format';
import { navigate, useEscape, useStore } from '../store';
import { LI } from '../v4/recoveries/icons';
import { Av, billOf, LinearStatus } from '../v4/recoveries/linear';
import { actions, approvalId, bodyOf, eventsOf, liveOf, openDraft, useRecoveryState } from './recoveryStore';
import '../styles/recoveries.css';

/** Linear's project health (On track / At risk) carries whose turn it is. */
const HEALTH: Record<Turn['who'], string> = { you: 'risk', marco: 'track', approved: 'track', vendor: 'track', closed: 'off' };

export function RecoveryPage({ id }: { id: string }) {
  const s = useRecoveryState();
  const { route, showToast, recoveries } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  useEscape(() => navigate('#/recoveries'), editing === null);

  const r = recoveries.find((x) => x.id === id);
  if (!r) return <div className="ln-frame fill"><div className="v4-rcp ln"><p className="ln-empty">No recovery with this link.</p></div></div>;
  const v = vendorById(r.vendorId);
  const f = findingById(r.findingId)!;
  const live = liveOf(s, id);
  const draft = openDraft(s, r);
  const t = turn(r, live, !!draft);
  const night = isAfterHours(route.query);
  const thread = s.thread[id] ?? [];
  const events = eventsOf(s, id);
  const latest = events[0];
  const jump = (sec: string) => document.getElementById(sec)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="ln-frame fill">
    <div className="v4-rcp ln">
      <header className="ln-head">
        <span className="ln-team" aria-hidden="true" />
        <a className="crumb" href="#/recoveries">Recoveries</a>
        <LI n="chevR" className="sep" />
        <span className="ln-tile sm" aria-hidden="true">{v.initials}</span>
        <h1>{v.name}</h1>
        <span className="ln-ib" aria-hidden="true"><LI n="star" /></span>
        <span className="ln-ib" aria-hidden="true"><LI n="dots" /></span>
        <span className="ln-right"><a className="ln-ib" href={`#/findings/${f.id}`} title="Open the finding" aria-label="Open the finding"><LI n="link" /></a></span>
      </header>

      <div className="ln-tabrow">
        <nav className="ln-tabs" aria-label="Sections">
          <button type="button" className="ln-tab sel" onClick={() => jump('rc-top')}>Overview</button>
          {thread.length > 0 && <button type="button" className="ln-tab" onClick={() => jump('rc-emails')}>Emails<span className="ct">{thread.length}</span></button>}
          <button type="button" className="ln-tab" onClick={() => jump('rc-activity')}>Activity<span className="ct">{events.length}</span></button>
        </nav>
      </div>

      <div className="ln-body">
        <div className="ln-doc">
          <div className="ln-docin">
            <span className="ln-tile" id="rc-top" aria-hidden="true">{v.initials}</span>
            <h2 className="ln-title-xl">{r.title}</h2>
            <p className="ln-prose ln-desc">{f.verdict.sentence}</p>

            <div className="ln-props">
              <span className="k">Properties</span>
              <div className="v">
                <div className="line">
                  <span className="ln-pchip"><LinearStatus status={live.status} />{live.status}</span>
                  <span className="ln-pchip">{t.who === 'marco' || t.who === 'approved' ? <><Av initials={people.marco.initials} tone="m" />{people.marco.email}</>
                    : t.who === 'vendor' ? <><Av initials={v.initials} tone="v" />{v.contact.email}</> : <><Av initials={people.dana.initials} />{people.dana.email}</>}</span>
                  <span className="ln-pchip"><LI n="mail" />{day(events[events.length - 1].date)}<LI n="arrowR" className="ar" />{day(latest.date)}</span>
                </div>
                <div className="line">
                  <a className="ln-pchip" href={`#/vendors/${v.id}`}><span className="ln-tile xs" aria-hidden="true">{v.initials}</span>{v.name}</a>
                  <a className="ln-pchip" href={`#/findings/${f.id}`}><LI n="doc" />{f.type}</a>
                </div>
              </div>
              <span className="k res">Resources</span>
              <div className="v res"><div className="line">
                {(thread[0]?.attachments ?? requestDraftFor(r).attachments).map((a) => <span key={a} className="ln-pchip"><LI n="doc" />{a}</span>)}
              </div></div>
            </div>

            <section className="ln-card" aria-label="Latest update">
              <div className="ln-card-head"><span>Latest update</span><LI n="caret" className="cr" /></div>
              <div className="ln-meta">
                <span className={`ln-health ${HEALTH[t.who]}`}><i><LI n="pulse" /></i>{t.line}</span>
                {latest.who === 'Marco' ? <Av initials={people.marco.initials} tone="m" />
                  : latest.who === 'Dana' ? <Av initials={people.dana.initials} /> : <Av initials={latest.who.slice(0, 1)} tone="r" />}
                <span>{latest.who}</span>
                <span className="t">{day(latest.date)}</span>
              </div>
              <div className="ln-prose ln-update">
                <p>{latest.who} {latest.verb}.</p>
                {latest.quote && <p>{latest.quote}</p>}
              </div>
              <MoneySteps r={r} />
            </section>

            {thread.length > 0 && (
              <section className="ln-sec" id="rc-emails">
                <div className="ln-card-head"><span>Emails with {v.short}</span><span className="ct">{thread.length}</span></div>
                <Thread key={thread.length} messages={thread} allClosed={!!draft} />
              </section>
            )}

            <NextAction r={r} draft={draft} night={night} editing={editing} setEditing={setEditing}
              toast={showToast} vendorName={v.name} />
          </div>
        </div>

        <aside className="ln-rail">
          <section className="ln-rcard">
            <div className="ln-rhead"><span>Details</span><LI n="caret" className="cr" /></div>
            <dl className="ln-facts">
              <div><dt>Vendor</dt><dd><a href={`#/vendors/${v.id}`}>{v.name}</a></dd></div>
              <div><dt>Finding</dt><dd><a href={`#/findings/${f.id}`}>{f.type}</a></dd></div>
              <div><dt>Contact</dt><dd>{v.contact.name}</dd></div>
              <div><dt>Sends from</dt><dd>{people.dana.email}</dd></div>
              <div><dt>Approver</dt><dd>{people.marco.full}</dd></div>
              <div><dt>Sending</dt><dd>{company.businessHours}</dd></div>
            </dl>
          </section>
          <Progress r={r} events={events} thread={thread} turnWho={t.who} />
          <section className="ln-rcard" id="rc-activity">
            <div className="ln-rhead"><span>Activity</span><LI n="caret" className="cr" /></div>
            <ul className="ln-acts-list">
              {events.map((e, i) => (
                <li key={i}><ActIcon e={e} now={i === 0} /><span><b>{e.who}</b> {e.verb} · {day(e.date)}{e.quote && <span className="q">{e.quote}</span>}</span></li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
    </div>
  );
}

/** The D2 path as Linear's milestone diff: a diamond per step, its date and note. The figures are the Progress
 *  card's counters, so each appears once on the page. */
function MoneySteps({ r }: { r: Recovery }) {
  const s = useRecoveryState();
  return (
    <div className="ln-diff">
      <p className="head">Recovery steps for {billOf(r) || r.title}</p>
      <ol>
        {steps(r, liveOf(s, r.id)).map((st) => (
          <li key={st.label} className={`ms ${st.state} ${st.returned ? 'returned' : ''}`}>
            <LI n="diamond" className="diam" />
            <span className="n">{st.label}</span>
            {st.value && <span className="fv">{st.value}</span>}
            {st.note && <span className="d">{st.note}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

const DAY = 864e5;
const ms = (iso: string) => Date.parse(iso);

/** The events' own icon at 16, as Linear's activity list draws one per event. */
function ActIcon({ e, now }: { e: Event; now: boolean }) {
  if (now) return <span className="ai pulse"><LI n="pulse" /></span>;
  if (/rejected/.test(e.verb)) return <span className="ai urg">!</span>;
  if (/replied/.test(e.verb)) return <span className="ai"><LI n="comment" /></span>;
  if (/matched/.test(e.verb)) return <span className="ai"><LI n="doc" /></span>;
  if (e.who === 'Dana' || e.who === 'Marco') return <span className="ai"><LI n="user" /></span>;
  return <span className="ai"><LI n="mail" /></span>;
}

/** Linear 19's Progress card with Reclaim's money: three counters (Requested, Returned, Outstanding, each shown once,
 *  never summed), Linear's step chart over the recovery's dates (grey = requested, indigo = returned, a diamond on the
 *  axis per event), and the segmented toggle over People / Emails rows. */
function Progress({ r, events, thread, turnWho }: { r: Recovery; events: Event[]; thread: Message[]; turnWho: Turn['who'] }) {
  const s = useRecoveryState();
  const [seg, setSeg] = useState<'people' | 'emails'>('people');
  const out = steps(r, liveOf(s, r.id)).find((st) => st.label === 'Outstanding')?.cents;
  const dates = [...new Set(events.map((e) => e.date))].sort();
  const t1 = ms('2026-11-27');
  // Start the axis before the request so the scope step reads as a step, not the card's edge (Linear 19 starts before scope rises).
  const t0 = ms(dates[0]) - Math.max(3 * DAY, Math.round((t1 - ms(dates[0])) * 0.3));
  const W = 359, H = 148, top = 12;
  const x = (iso: string) => Math.round(((ms(iso) - t0) / (t1 - t0)) * (W - 8)) + 4;
  const askedAt = x(dates[0]);
  const back = events.find((e) => /matched/.test(e.verb));
  const backY = H - Math.round(((H - top) * r.returned) / r.requested);
  const v = vendorById(r.vendorId);
  const people_ = [
    { key: 'you', av: <Av initials={people.dana.initials} />, name: people.dana.full, role: 'Prepares' },
    { key: 'marco', av: <Av initials={people.marco.initials} tone="m" />, name: people.marco.full, role: 'Approves' },
    { key: 'vendor', av: <Av initials={v.initials} tone="v" />, name: v.contact.name, role: 'Pays back' },
  ];
  const senders = [...new Set(thread.map((m) => m.from))];
  return (
    <section className="ln-rcard ln-prog">
      <div className="ln-rhead"><span>Progress</span><LI n="caret" className="cr" /></div>
      <div className="legend">
        <span style={{ ['--c' as string]: '#9a9a9a' }}>Requested<b><Amount cents={r.requested} /></b></span>
        <span style={{ ['--c' as string]: '#5e6ad2' }}>Returned<b className={r.returned ? 'ret' : ''}>{r.returned ? <Amount cents={r.returned} /> : '—'}</b></span>
        <span style={{ ['--c' as string]: '#ddb92b' }}>Outstanding<b>{out ? `${Math.round((100 * out) / r.requested)}%` : '—'}</b></span>
      </div>
      <div className="chart">
        <svg viewBox={`0 0 ${W} ${H + 10}`} aria-hidden="true">
          <defs><linearGradient id="lnret" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5e6ad2" stopOpacity=".28" /><stop offset="1" stopColor="#5e6ad2" stopOpacity=".04" /></linearGradient></defs>
          {dates.map((d) => <line key={d} x1={x(d)} x2={x(d)} y1={top} y2={H} className="grid" />)}
          <path d={`M4 ${H} C ${askedAt * 0.4 + 2} ${H} ${askedAt * 0.7} ${top} ${askedAt} ${top} H ${W - 4}`} className="scope" />
          {back && <path d={`M${x(back.date)} ${H} V ${backY} H ${W - 4} V ${H} Z`} fill="url(#lnret)" />}
          {back && <path d={`M4 ${H} H ${x(back.date)} V ${backY} H ${W - 4}`} className="done" />}
          {dates.map((d) => <path key={d} d={`M${x(d)} ${H + 1} l3 3 -3 3 -3 -3z`} className="dm" />)}
        </svg>
        <div className="axis"><span style={{ marginLeft: `calc(${(100 * askedAt) / W}% - 20px)` }}>{day(dates[0])}</span><span>{day('2026-11-27')}</span></div>
      </div>
      <div className="seg" role="tablist">
        <button type="button" role="tab" aria-selected={seg === 'people'} className={seg === 'people' ? 'sel' : ''} onClick={() => setSeg('people')}>People</button>
        <button type="button" role="tab" aria-selected={seg === 'emails'} className={seg === 'emails' ? 'sel' : ''} onClick={() => setSeg('emails')}>Emails</button>
      </div>
      <ul className="who">
        {seg === 'people' ? people_.map((p) => (
          <li key={p.key}>{p.av}<span className="nm">{p.name}</span>
            <span className="pct"><svg className={`ring ${p.key === turnWho || (p.key === 'marco' && turnWho === 'approved') ? 'on' : ''}`} viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" /></svg>
              {p.key === turnWho || (p.key === 'marco' && turnWho === 'approved') ? 'Next' : p.role}</span></li>
        )) : senders.length ? senders.map((n) => (
          <li key={n}><Av initials={n.split(' ').map((w) => w[0]).join('').slice(0, 2)} tone={n === people.dana.full ? 'p' : 'v'} /><span className="nm">{n}</span>
            <span className="pct">{thread.filter((m) => m.from === n).length} sent</span></li>
        )) : <li className="none">No emails yet</li>}
      </ul>
    </section>
  );
}

/** Email thread, oldest first; older messages collapse to one row, the latest is open (email-client idiom).
 *  With a draft waiting, all stay closed so the draft is in view. */
function Thread({ messages, allClosed }: { messages: Message[]; allClosed: boolean }) {
  const [open, setOpen] = useState<number>(allClosed ? -1 : messages.length - 1);
  return (
    <ul className="ln-thread">
      {messages.map((m, i) => (
        <li key={i} className={i === open ? 'open' : ''}>
          <button type="button" className="msg-row" aria-expanded={i === open} onClick={() => setOpen(i === open ? -1 : i)}>
            <Av initials={m.from.split(' ').map((w) => w[0]).join('').slice(0, 2)} tone={m.dir === 'in' ? 'v' : 'p'} />
            <span className="who">{m.from}</span>
            <span className="peek">{i === open ? `to ${m.to}` : m.body[0]}</span>
            <time>{m.time === 'Just now' || m.time.startsWith('Sends') ? m.time : `${day(m.date)}, ${m.time}`}</time>
          </button>
          {i === open && (
            <div className="msg ln-prose">
              <p className="msg-subj">{m.subject}</p>
              {m.body.map((p, j) => <p key={j}>{p}</p>)}
              {m.attachments && <p className="msg-att">{m.attachments.map((a) => <span key={a} className="ln-pchip"><LI n="doc" />{a}</span>)}</p>}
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
      <section className="ln-sec">
        <div className="ln-card-head"><span>Sent to Marco for approval {live.askedOn && live.askedOn !== '2026-11-27' ? day(live.askedOn) : 'today'}</span></div>
        <EmailDraft draft={d} body={bodyOf(s, d)} actions={<>
          <Button disabled={nudged} onClick={() => toast({ message: 'Nudged Marco · you can nudge again tomorrow', undo: actions.nudge(id) })}>
            {nudged ? 'Nudged today' : 'Nudge Marco'}
          </Button>
          <a className="btn text" href={`#/approve/${approvalId(id)}`}>Preview Marco’s page</a>
          <span className="sp" />
          <span className="ln-hint">Sends from {people.dana.email} once Marco approves</span>
        </>} />
      </section>
    );
  }

  if (live.approval === 'rejected' && live.status === 'Ready to request') {
    return (
      <section className="ln-sec">
        <p className="ln-prose ln-quiet">Marco rejected the request: “{s.rejectReason[id].replace('…', '')}”. Nothing was sent to {vendorName.replace(/\.$/, '')}.</p>
        <div className="ln-acts">
          <Button kind="primary" onClick={() => toast({ message: 'Request reopened as a draft', undo: actions.redraft(r) })}>Redraft the request</Button>
          <Button onClick={() => toast({ message: `${vendorName.replace(/\.$/, '')} closed · nothing returned`, undo: actions.close(id) })}>Close, nothing returned</Button>
        </div>
      </section>
    );
  }

  if (live.status === 'Ready to request' && !live.approval && !draft) {
    return (
      <section className="ln-sec">
        <p className="ln-prose ln-quiet">Reclaim can draft the request from the proof on the finding. Marco approves it before anything reaches {vendorById(r.vendorId).short}.</p>
        <div className="ln-acts"><Button kind="primary" onClick={() => actions.draftRequest(r)}>Draft the request</Button></div>
      </section>
    );
  }

  if (!draft) return null;

  // While a send is pending the draft is locked: the toast's Undo is the only way back (re-review N2).
  const pend = s.pending[r.id];
  if (pend) {
    return (
      <section className="ln-sec">
        <div className="ln-card-head"><span>{draft.kind} · sending from {people.dana.email}</span></div>
        <EmailDraft draft={draft} body={bodyOf(s, draft)} unconfirmed={false}
          actions={<span className="ln-hint">Sending at {clockAt(pend.at)}</span>} />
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
    <section className="ln-sec">
      <div className="ln-card-head"><span>{edited ? 'Drafted by Reclaim · edited by Dana · not sent' : `${draft.kind} drafted by Reclaim · not sent`}</span></div>
      <EmailDraft draft={draft} body={bodyOf(s, draft)} unconfirmed={!edited}
        editing={isEditing ? { text: editing, onChange: setEditing } : undefined}
        actions={<>
          <Button kind="primary" onClick={send}>{label}</Button>
          <Button onClick={() => (isEditing ? save() : setEditing(bodyOf(s, draft).join('\n\n')))}>{isEditing ? 'Done' : 'Edit'}</Button>
          <Button kind="text" onClick={() => { setEditing(null); toast({ message: `${draft.kind} discarded`, undo: actions.discard(draft) }); }}>Discard</Button>
          <span className="sp" />
          <span className="ln-hint">
            {first ? 'First requests go to Marco' : night ? 'After hours: waits for the next business morning' : `${company.businessHours} · 30 s to undo`}
          </span>
        </>} />
    </section>
  );
}
