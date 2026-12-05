// #/recoveries/:id  V4: Linear's project overview (linear/19) drawn with the system. Header crumbs, view tabs (system
// pills), then the document column (vendor avatar, title, description, Properties and Resources as `.fields`, the
// "Latest update" card) beside a 389 px rail of cards (Details, Progress, Activity). Reclaim's pieces in Linear's layout:
// the D2 money steps are the update card's milestone list and the rail's Progress card (its three counters carry the
// money figures, each once), the vendor thread is a card of message rows, and the draft is the system `.email`.
import { useState } from 'react';
import { EmailDraft } from '../components/EmailDraft';
import { Icon, type IconName } from '../components/Icon';
import { StatusGlyph } from '../components/StatusGlyph';
import { Amount, Avatar, Button, Fields, Tabs, Tag, WithAmounts, vendorHue } from '../components/primitives';
import { clockAt, isAfterHours, nextBusinessMorning, requestDraftFor, steps, turn, type Message, type Turn } from '../data/recoveries-extra';
import { company, findingById, people, vendorById, type Draft, type Event, type Recovery } from '../data/sample';
import { day } from '../format';
import { navigate, useEscape, useStore } from '../store';
import { billOf } from '../v4/recoveries/linear';
import { actions, approvalId, bodyOf, eventsOf, liveOf, openDraft, useRecoveryState } from './recoveryStore';
import '../styles/recoveries.css';

const initialsOf = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2);

export function RecoveryPage({ id }: { id: string }) {
  const s = useRecoveryState();
  const { route, showToast, recoveries } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  useEscape(() => navigate('#/recoveries'), editing === null);

  const r = recoveries.find((x) => x.id === id);
  if (!r) return <div className="v4-rcp"><p className="rc-empty">No recovery with this link.</p></div>;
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
  const person = t.who === 'marco' || t.who === 'approved' ? { initials: people.approver.initials, email: people.approver.email }
    : t.who === 'vendor' ? { initials: v.initials, email: v.contact.email } : { initials: people.preparer.initials, email: people.preparer.email };

  return (
    <div className="v4-rcp">
      <header className="rc-head">
        <a className="crumb" href="#/recoveries">Recoveries</a>
        <Icon name="chevR" className="sep" />
        <Avatar initials={v.initials} hue={vendorHue(v.id)} />
        <h1>{v.name}</h1>
        <span className="rc-right"><a className="btn icon" href={`#/findings/${f.id}`} title="Open the finding" aria-label="Open the finding"><Icon name="link" /></a></span>
      </header>

      <div className="rc-tabrow">
        <Tabs label="Sections" current="overview" onSelect={(sec) => jump(`rc-${sec === 'overview' ? 'top' : sec}`)} items={[
          { id: 'overview', label: 'Overview' },
          ...(thread.length > 0 ? [{ id: 'emails', label: 'Emails', count: thread.length }] : []),
          { id: 'activity', label: 'Activity', count: events.length },
        ]} />
      </div>

      <div className="rc-body">
        <div className="rc-doc">
          <div className="rc-docin">
            <span id="rc-top"><Avatar initials={v.initials} size="lg" hue={vendorHue(v.id)} /></span>
            <h2 className="rc-title-xl">{r.title}</h2>
            <p className="rc-desc"><WithAmounts text={f.verdict.sentence} /></p>

            <Fields className="rc-props" rows={[
              ['Properties', <span className="rc-lines">
                <span className="rc-line">
                  <span className="rc-pchip"><StatusGlyph status={live.status} /></span>
                  <span className="rc-pchip"><Avatar initials={person.initials} />{person.email}</span>
                  <span className="rc-pchip"><Icon name="mail" />{day(events[events.length - 1].date)}<Icon name="arrowR" />{day(latest.date)}</span>
                </span>
                <span className="rc-line">
                  <a className="rc-pchip" href={`#/vendors/${v.id}`}><Avatar initials={v.initials} hue={vendorHue(v.id)} />{v.name}</a>
                  <a className="rc-pchip" href={`#/findings/${f.id}`}><Icon name="doc" />{f.type}</a>
                </span>
              </span>],
              ['Resources', <span className="rc-line">
                {(thread[0]?.attachments ?? requestDraftFor(r).attachments).map((a) => <span key={a} className="rc-pchip"><Icon name="doc" />{a}</span>)}
              </span>],
            ]} />

            <section className="card rc-update" aria-label="Latest update">
              <h3 className="card-label">Latest update</h3>
              <div className="rc-meta">
                <StatusGlyph status={live.status} />
                <span className="ink-3">{t.line}</span>
                <span className="rc-by">
                  {latest.who === 'Marco' ? <Avatar initials={people.approver.initials} /> : latest.who === 'Dana' ? <Avatar initials={people.preparer.initials} />
                    : v.contact.name.startsWith(latest.who) ? <Avatar initials={initialsOf(v.contact.name)} /> : <Icon name="doc" className="ink-3" />}
                  {latest.who}<span className="ink-3">{day(latest.date)}</span>
                </span>
              </div>
              <div className="rc-prose">
                <p>{latest.who} {latest.verb}.</p>
                {latest.quote && <p>{latest.quote}</p>}
              </div>
              <MoneySteps r={r} />
            </section>

            {thread.length > 0 && (
              <section className="rc-sec" id="rc-emails">
                <h3 className="card-label rc-sechead">Emails with {v.short}<span className="ink-3">{thread.length}</span></h3>
                <Thread key={thread.length} messages={thread} allClosed={!!draft} />
              </section>
            )}

            <NextAction r={r} draft={draft} night={night} editing={editing} setEditing={setEditing}
              toast={showToast} vendorName={v.name} />
          </div>
        </div>

        <aside className="rc-rail">
          <section className="card">
            <h3 className="card-label">Details</h3>
            <Fields rows={[
              ['Vendor', <a href={`#/vendors/${v.id}`}>{v.name}</a>],
              ['Finding', <a href={`#/findings/${f.id}`}>{f.type}</a>],
              ['Contact', v.contact.name],
              ['Sends from', people.preparer.email],
              ['Approver', people.approver.full],
              ['Sending', company.businessHours],
            ]} />
          </section>
          <Progress r={r} events={events} thread={thread} turnWho={t.who} />
          <section className="card" id="rc-activity">
            <h3 className="card-label">Activity</h3>
            <ul className="rc-acts-list">
              {events.map((e, i) => (
                <li key={i}><Icon name={actIcon(e, i === 0)} />
                  <span><b>{e.who}</b> {e.verb} <span className="ink-3">· {day(e.date)}</span>{e.quote && <span className="q">{e.quote}</span>}</span></li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

/** The D2 path as Linear's milestone list: a status tag per step that has happened or is happening, its date and note.
 *  The figures are the Progress card's counters, so each appears once on the page. */
function MoneySteps({ r }: { r: Recovery }) {
  const s = useRecoveryState();
  return (
    <div className="rc-steps">
      <p className="ink-3">Recovery steps for {billOf(r) || r.title}</p>
      <ol>
        {steps(r, liveOf(s, r.id)).map((st) => (
          <li key={st.label} className={st.state}>
            <span>{st.state === 'done' ? <Tag>Done</Tag> : st.state === 'now' ? <Tag tone="caution">Now</Tag> : null}</span>
            <span className="n">{st.label}</span>
            {st.value && <span className={`num ${st.returned ? 'returned' : ''}`}>{st.value}</span>}
            {st.note && <span className="ink-3"><WithAmounts text={st.note} /></span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

const DAY = 864e5;
const ms = (iso: string) => Date.parse(iso);

/** The events' own icon, as Linear's activity list draws one per event. */
const actIcon = (e: Event, now: boolean): IconName =>
  now ? 'pulse' : /rejected/.test(e.verb) ? 'ban' : /replied/.test(e.verb) ? 'chat' : /matched/.test(e.verb) ? 'doc'
    : e.who === 'Dana' || e.who === 'Marco' ? 'person' : 'mail';

/** Linear 19's Progress card with Reclaim's money: three counters (Requested, Returned, Outstanding, each shown once,
 *  never summed), Linear's step chart over the recovery's dates in the system chart colours (--chart-2 = requested,
 *  --chart-1 = returned, a marker on the axis per event), and pill tabs over People / Emails rows. */
function Progress({ r, events, thread, turnWho }: { r: Recovery; events: Event[]; thread: Message[]; turnWho: Turn['who'] }) {
  const s = useRecoveryState();
  const [seg, setSeg] = useState<'people' | 'emails'>('people');
  const out = steps(r, liveOf(s, r.id)).find((st) => st.label === 'Outstanding')?.cents;
  const dates = [...new Set(events.map((e) => e.date))].sort();
  const t1 = ms('2026-11-27');
  // Start the axis before the request so the scope step reads as a step, not the card's edge (Linear 19 starts before scope rises).
  const t0 = ms(dates[0]) - Math.max(3 * DAY, Math.round((t1 - ms(dates[0])) * 0.3));
  const W = 341, H = 148, top = 12;
  const x = (iso: string) => Math.round(((ms(iso) - t0) / (t1 - t0)) * (W - 8)) + 4;
  const askedAt = x(dates[0]);
  const zero = dates[0] === '2026-11-27'; // asked today: no span to draw
  const back = events.find((e) => /matched/.test(e.verb));
  const backY = H - Math.round(((H - top) * r.returned) / r.requested);
  const v = vendorById(r.vendorId);
  const next = (key: string) => key === turnWho || (key === 'marco' && turnWho === 'approved');
  const people_ = [
    { key: 'you', initials: people.preparer.initials, name: people.preparer.full, role: 'Prepares' },
    { key: 'marco', initials: people.approver.initials, name: people.approver.full, role: 'Approves' },
    { key: 'vendor', initials: v.initials, name: v.contact.name, role: 'Pays back' },
  ];
  const senders = [...new Set(thread.map((m) => m.from))];
  return (
    <section className="card rc-prog">
      <h3 className="card-label">Progress</h3>
      <div className="legend">
        <span className="k2">Requested<b><Amount cents={r.requested} /></b></span>
        <span className="k1">Returned<b className={r.returned ? 'returned' : ''}>{r.returned ? <Amount cents={r.returned} /> : '—'}</b></span>
        <span>Outstanding<b>{out ? `${Math.round((100 * out) / r.requested)}%` : '—'}</b></span>
      </div>
      <div className="chart">
        <svg viewBox={`0 0 ${W} ${H + 10}`} aria-hidden="true">
          <defs><linearGradient id="rcret" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--returned)" stopOpacity=".16" /><stop offset="1" stopColor="var(--returned)" stopOpacity=".02" /></linearGradient></defs>
          {dates.map((d) => <line key={d} x1={x(d)} x2={x(d)} y1={top} y2={H} className="grid" />)}
          {zero ? <circle cx={askedAt} cy={top} r="3" className="scope-pt" />
            : <path d={`M4 ${H} C ${askedAt * 0.4 + 2} ${H} ${askedAt * 0.7} ${top} ${askedAt} ${top} H ${W - 4}`} className="scope" />}
          {back && <path d={`M${x(back.date)} ${H} V ${backY} H ${W - 4} V ${H} Z`} fill="url(#rcret)" />}
          {back && <path d={`M4 ${H} H ${x(back.date)} V ${backY} H ${W - 4}`} className="done" />}
          {dates.map((d) => <circle key={d} cx={x(d)} cy={H + 4} r="2" className="dm" />)}
        </svg>
        <div className="axis">{!zero && askedAt / W <= 0.85 && <span style={{ marginLeft: `calc(${(100 * askedAt) / W}% - 20px)` }}>{day(dates[0])}</span>}<span className="end">{day('2026-11-27')}</span></div>
      </div>
      <Tabs className="seg" label="Progress by" current={seg} onSelect={(id) => setSeg(id as typeof seg)}
        items={[{ id: 'people', label: 'People' }, { id: 'emails', label: 'Emails' }]} />
      <ul className="who">
        {seg === 'people' ? people_.map((p) => (
          <li key={p.key}><Avatar initials={p.initials} /><span className="nm">{p.name}</span>
            <span className="pct">{next(p.key) ? <Tag>Next</Tag> : p.role}</span></li>
        )) : senders.length ? senders.map((n) => (
          <li key={n}><Avatar initials={initialsOf(n)} /><span className="nm">{n}</span>
            <span className="pct">{thread.filter((m) => m.from === n).length} sent</span></li>
        )) : <li className="ink-3">No emails yet</li>}
      </ul>
    </section>
  );
}

/** Email thread, oldest first; older messages collapse to one row, the latest is open (email-client idiom).
 *  With a draft waiting, all stay closed so the draft is in view. */
function Thread({ messages, allClosed }: { messages: Message[]; allClosed: boolean }) {
  const [open, setOpen] = useState<number>(allClosed ? -1 : messages.length - 1);
  return (
    <ul className="card rc-thread">
      {messages.map((m, i) => (
        <li key={i}>
          <button type="button" className="msg-row" aria-expanded={i === open} onClick={() => setOpen(i === open ? -1 : i)}>
            <Avatar initials={initialsOf(m.from)} />
            <span className="who">{m.from}</span>
            <span className="peek">{i === open ? `to ${m.to}` : m.body[0]}</span>
            <time>{m.time === 'Just now' || m.time.startsWith('Sends') ? m.time : `${day(m.date)}, ${m.time}`}</time>
          </button>
          {i === open && (
            <div className="msg">
              <p className="ink-3">{m.subject}</p>
              {m.body.map((p, j) => <p key={j}>{p}</p>)}
              {m.attachments && <p className="rc-line">{m.attachments.map((a) => <span key={a} className="rc-pchip"><Icon name="doc" />{a}</span>)}</p>}
              {(m.note || m.reading) && <p className="msg-note"><WithAmounts text={m.reading ?? m.note ?? ''} /></p>}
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
        <h3 className="card-label rc-sechead">Sent to Marco for approval {live.askedOn && live.askedOn !== '2026-11-27' ? day(live.askedOn) : 'today'}</h3>
        <EmailDraft draft={d} body={bodyOf(s, d)} actions={<>
          <Button kind="primary" disabled={nudged} onClick={() => toast({ message: 'Nudged Marco · you can nudge again tomorrow', undo: actions.nudge(id) })}>
            {nudged ? 'Nudged today' : 'Nudge Marco'}
          </Button>
          <a className="btn" href={`#/approve/${approvalId(id)}`}><Icon name="eye" />Preview Marco’s page</a>
          <span className="sp" />
          <span className="ink-3">Sends from {people.preparer.email} once Marco approves</span>
        </>} />
      </section>
    );
  }

  if (live.approval === 'rejected' && live.status === 'Ready to request') {
    return (
      <section className="rc-sec">
        <p className="rc-prose rc-quiet">Marco rejected the request: “{s.rejectReason[id].replace('…', '')}”. Nothing was sent to {vendorName.replace(/\.$/, '')}.</p>
        <div className="rc-acts">
          <Button kind="primary" onClick={() => toast({ message: 'Request reopened as a draft', undo: actions.redraft(r) })}>Redraft the request</Button>
          <Button onClick={() => toast({ message: `${vendorName.replace(/\.$/, '')} closed · nothing returned`, undo: actions.close(id) })}>Close, nothing returned</Button>
        </div>
      </section>
    );
  }

  if (live.status === 'Ready to request' && !live.approval && !draft) {
    return (
      <section className="rc-sec">
        <p className="rc-prose rc-quiet">Reclaim can draft the request from the proof on the finding. Marco approves it before anything reaches {vendorById(r.vendorId).short}.</p>
        <div className="rc-acts"><Button kind="primary" onClick={() => actions.draftRequest(r)}>Draft the request</Button></div>
      </section>
    );
  }

  if (!draft) return null;

  // While a send is pending the draft is locked: the toast's Undo is the only way back (re-review N2).
  const pend = s.pending[r.id];
  if (pend) {
    return (
      <section className="rc-sec">
        <h3 className="card-label rc-sechead">{draft.kind} · sending from {people.preparer.email}</h3>
        <EmailDraft draft={draft} body={bodyOf(s, draft)} actions={<span className="ink-3">Sending at {clockAt(pend.at)}</span>} />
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
    if (night) toast({ message: `Scheduled for ${nextBusinessMorning} from ${people.preparer.email}`, undo });
    else toast({ message: `Sending to ${vendorName}`, sendIn: 30, sentMessage: `Sent from ${people.preparer.email}`, undo });
  };
  const label = first ? 'Ask Marco to approve' : night ? `Schedule for ${nextBusinessMorning}` : 'Send';

  return (
    <section className="rc-sec">
      <h3 className="card-label rc-sechead">{edited ? 'Drafted by Reclaim · edited by Dana · not sent' : `${draft.kind} drafted by Reclaim · not sent`}</h3>
      <EmailDraft draft={draft} body={bodyOf(s, draft)}
        editing={isEditing ? { text: editing, onChange: setEditing } : undefined}
        actions={<>
          <Button kind="primary" onClick={send}>{label}</Button>
          <Button onClick={() => (isEditing ? save() : setEditing(bodyOf(s, draft).join('\n\n')))}>{isEditing ? 'Done' : 'Edit'}</Button>
          <Button kind="ghost" onClick={() => { setEditing(null); toast({ message: `${draft.kind} discarded`, undo: actions.discard(draft) }); }}>Discard</Button>
          <span className="sp" />
          <span className="ink-3">
            {first ? 'First requests go to Marco' : night ? 'After hours: waits for the next business morning' : `${company.businessHours} · 30 s to undo`}
          </span>
        </>} />
    </section>
  );
}
