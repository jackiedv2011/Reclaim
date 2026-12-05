// #/ask: the full AI investigation workspace, set as a document, not a chat (§8). The question is the page title,
// left-aligned. The plan is shown before anything runs; the work collapses to one line; the answer is 16 / 26 prose at
// 640 inside a 720 column, every fact ends in its record; a sources rail sits at 48 + 280 like a detail page.
// Proposals, plans and drafts carry the dashed outline until a person accepts them (§10, amendment 10).
// States: plan, running, failed (Try again), needs input, done. `?t=<thread>` picks a thread, `?state=` forces a stage.
import { useEffect, useRef, useState } from 'react';
import { SentenceText } from '../components/EvidenceChip';
import { Icon } from '../components/Icon';
import { PageTitle } from '../components/PageTitle';
import { Button, IconButton, Tag } from '../components/primitives';
import { VerdictWord } from '../components/VerdictWord';
import { matchThread, starters, threadById, threads, type Thread } from '../data/ask-extra';
import { company, me, noAnswer } from '../data/sample';
import { isTyping, navigate, useEscape, useStore } from '../store';
import '../styles/ask-ws.css';

type Stage = 'plan' | 'running' | 'failed' | 'input' | 'done';
type DraftState = 'draft' | 'edited' | 'sent' | 'discarded';
type Live = { stage: Stage; step: number; failedOnce: boolean; accepted: boolean; choice?: number; draft: DraftState; body?: string };

const STAGES: Stage[] = ['plan', 'running', 'failed', 'input', 'done'];
const STEP_MS = 700;

function init(t: Thread, forced?: string | null): Live {
  const stage = (STAGES.includes(forced as Stage) ? forced : t.initial) as Stage;
  const step = stage === 'failed' ? t.failOnce?.atStep ?? 0 : stage === 'input' ? t.steps.length - 1 : stage === 'done' ? t.steps.length : 0;
  return { stage, step, failedOnce: stage === 'failed', accepted: false, draft: 'draft' };
}

export function Ask() {
  const { route, showToast, ask, closeAsk } = useStore();
  const tid = route.query.get('t') ?? threads[0].id;
  const [live, setLive] = useState<Record<string, Live>>({});
  const [custom, setCustom] = useState<{ id: string; question: string }[]>([]);
  const [draft, setDraft] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const t = threadById(tid);
  const adhoc = custom.find((c) => c.id === tid);
  const cur = t ? live[t.id] ?? init(t, route.query.get('state')) : undefined;
  const update = (patch: Partial<Live>) => t && setLive((l) => ({ ...l, [t.id]: { ...(l[t.id] ?? init(t, route.query.get('state'))), ...patch } }));

  // The workspace replaces the docked panel; "/" focuses this composer instead of opening it.
  useEffect(() => { if (ask.open) closeAsk(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== '/' || isTyping(e) || e.metaKey || e.ctrlKey) return;
      e.preventDefault(); e.stopImmediatePropagation(); inputRef.current?.focus();
    };
    window.addEventListener('keydown', on, true);
    return () => window.removeEventListener('keydown', on, true);
  }, []);
  useEffect(() => setOpen(false), [tid]);

  // Running: one step at a time; a thread with failOnce stops at that step the first time.
  useEffect(() => {
    if (!t || !cur || cur.stage !== 'running') return;
    const id = setTimeout(() => {
      if (t.failOnce && !cur.failedOnce && cur.step === t.failOnce.atStep) return update({ stage: 'failed', failedOnce: true });
      const next = cur.step + 1;
      if (next < t.steps.length) update({ step: next });
      else update({ stage: t.input && cur.choice === undefined ? 'input' : 'done', step: t.input ? next - 1 : next });
    }, STEP_MS);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tid, cur?.stage, cur?.step]);
  useEscape(() => update({ stage: 'plan', step: 0 }), cur?.stage === 'running');

  const ask_ = (q: string) => {
    const text = q.trim();
    if (!text) return;
    setDraft('');
    const m = matchThread(text);
    if (m) return navigate(`#/ask?t=${m.id}`);
    const id = `c-${custom.length + 1}`;
    setCustom((c) => [...c, { id, question: text }]);
    navigate(`#/ask?t=${id}`);
  };

  const history = [...custom.map((c) => ({ id: c.id, question: c.question, asked: 'Just now' })).reverse(), ...threads];

  return (
    <div className="aw">
      <div className="aw-main">
        <article className="aw-doc">
          {tid === 'new' ? (
            <>
              <PageTitle title="Ask Reclaim" />
              <p className="aw-p ink2">Questions across your payments, vendors, findings and recoveries. Reclaim shows its plan before it reads anything, and every answer names the records it used.</p>
              <div className="ups aw-ups">
                {starters.map((s) => <button type="button" key={s} onClick={() => ask_(s)}><Icon name="ret" />{s}</button>)}
              </div>
            </>
          ) : adhoc || !t || !cur ? (
            <>
              <p className="aw-meta">Asked by {me.name} · Just now</p>
              <h1 className="aw-q">{adhoc?.question ?? 'Question not found'}</h1>
              <p className="aw-worked ink3">Checked {company.source.payments.toLocaleString('en-US')} payments · {company.source.vendors} vendors</p>
              <p className="aw-p ink2">{noAnswer}</p>
              <div className="ups aw-ups">
                {starters.slice(0, 2).map((s) => <button type="button" key={s} onClick={() => ask_(s)}><Icon name="ret" />{s}</button>)}
              </div>
            </>
          ) : (
            <ThreadView t={t} cur={cur} update={update} open={open} setOpen={setOpen} ask={ask_}
              editQuestion={() => { setDraft(t.question); inputRef.current?.focus(); }} showToast={showToast} />
          )}
        </article>

        <form className="aw-composer" onSubmit={(e) => { e.preventDefault(); ask_(draft); }}>
          <div className="aw-box">
            <input ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask about your payments, vendors or recoveries" aria-label="Question" />
            <IconButton icon="send" label="Ask" type="submit" className="ink" />
          </div>
          <p className="aw-fixed">Answers come from {company.source.name}, {company.source.covers}. Reclaim prepares; you send. It never dismisses findings, marks money returned or changes bank details.</p>
        </form>
      </div>

      <aside className="aw-rail">
        <Button size="sm" onClick={() => navigate('#/ask?t=new')}><Icon name="plus" />New question</Button>
        {t && cur && (
          <section>
            <h2 className="aw-rh">Sources {(cur.stage === 'done' || cur.stage === 'input') && <span className="ct">{t.sources.length}</span>}</h2>
            {cur.stage === 'done' || cur.stage === 'input' ? (
              <ul className="aw-src">
                {t.sources.map((s) => {
                  const inner = <><span className="lb">{s.label}</span><span className="mt">{s.meta}</span>{s.href && <Icon name="chev" />}</>;
                  return <li key={s.label}>{s.href ? <a href={s.href}>{inner}</a> : <span>{inner}</span>}</li>;
                })}
              </ul>
            ) : (
              <p className="aw-rnote">Listed once Reclaim has read them.</p>
            )}
          </section>
        )}
        <section>
          <h2 className="aw-rh">Questions</h2>
          <ul className="aw-hist">
            {history.map((h) => (
              <li key={h.id}>
                <a href={`#/ask?t=${h.id}`} className={h.id === tid ? 'on' : ''} aria-current={h.id === tid ? 'page' : undefined}>
                  <span className="lb">{h.question}</span>
                  <span className="mt">{h.asked}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}

type ViewProps = {
  t: Thread; cur: Live; update: (p: Partial<Live>) => void; open: boolean; setOpen: (o: boolean) => void;
  ask: (q: string) => void; editQuestion: () => void; showToast: ReturnType<typeof useStore>['showToast'];
};

function Steps({ t, cur }: { t: Thread; cur: Live }) {
  return (
    <ol className="aw-steps">
      {t.steps.map((s, i) => {
        const done = cur.stage === 'done' || i < cur.step;
        const here = i === cur.step && cur.stage !== 'done' && cur.stage !== 'plan';
        const state = done ? 'done' : here ? cur.stage : 'todo';
        const meta = done ? s.read : state === 'running' ? 'Reading…' : state === 'failed' ? 'Did not finish' : state === 'input' ? 'Waiting on you' : '';
        return (
          <li key={i} className={state}>
            <span className="n">{done ? <Icon name="check" /> : i + 1}</span>
            <span className="tx">{s.text}</span>
            <span className="mt">{cur.stage === 'plan' ? s.read : meta}</span>
          </li>
        );
      })}
    </ol>
  );
}

function ThreadView({ t, cur, update, open, setOpen, ask, editQuestion, showToast }: ViewProps) {
  const { stage } = cur;
  const total = t.steps.length;
  const workLine = stage === 'done' ? t.worked : stage === 'running' ? `Working · step ${cur.step + 1} of ${total}`
    : stage === 'failed' ? `Stopped at step ${cur.step + 1} of ${total}` : `Paused for your input · step ${total} of ${total}`;
  const expanded = stage !== 'done' || open;

  return (
    <>
      <p className="aw-meta">Asked by {me.name} · {t.asked}</p>
      <h1 className="aw-q">{t.question}</h1>

      {stage === 'plan' ? (
        <section className="aw-obj dash">
          <p className="aw-oh">Plan <span className="ink3">· Reclaim only reads. Nothing is changed or sent.</span></p>
          <Steps t={t} cur={cur} />
          <div className="aw-acts">
            <Button kind="primary" onClick={() => update({ stage: 'running', step: 0 })}>Run</Button>
            <Button kind="text" onClick={editQuestion}>Change the question</Button>
          </div>
        </section>
      ) : (
        <>
          <button type="button" className="aw-worked" aria-expanded={expanded} disabled={stage !== 'done'} onClick={() => setOpen(!open)}>
            {workLine} {stage === 'done' && <Icon name={open ? 'down' : 'chev'} />}
          </button>
          {expanded && <Steps t={t} cur={cur} />}
        </>
      )}

      {stage === 'running' && (
        <div className="aw-skel" aria-label="Working">
          <span /><span /><span />
          <Button kind="text" size="sm" onClick={() => update({ stage: 'plan', step: 0 })}>Stop</Button>
        </div>
      )}

      {stage === 'failed' && (
        <p className="aw-fail">
          {t.failOnce?.message}
          <button type="button" className="inline-act" onClick={() => update({ stage: 'running' })}>Try again</button>
        </p>
      )}

      {stage === 'input' && t.input && <NeedsInput t={t} cur={cur} update={update} />}

      {stage === 'done' && (
        <div className="aw-ans">
          {t.input ? <NoteDraft t={t} cur={cur} update={update} showToast={showToast} /> : <Answer t={t} cur={cur} update={update} showToast={showToast} />}
          {t.followUps.length > 0 && (
            <div className="ups aw-ups">
              {t.followUps.map((f) => <button type="button" key={f} onClick={() => ask(f)}><Icon name="ret" />{f}</button>)}
            </div>
          )}
        </div>
      )}
    </>
  );
}

function Lead({ t }: { t: Thread }) {
  if (t.verdict) return <p className="aw-lead"><VerdictWord word={t.verdict} unconfirmed={false} period /> {t.lead}</p>;
  if (!t.returned) return <p className="aw-lead">{t.lead}</p>;
  const [before, after] = t.lead.split(t.returned);
  return <p className="aw-lead">{before}<span className="ret">{t.returned}</span>{after}</p>;
}

type PartProps = { t: Thread; cur: Live; update: (p: Partial<Live>) => void; showToast?: ViewProps['showToast'] };

function Answer({ t, cur, update, showToast }: PartProps) {
  const p = t.proposal;
  return (
    <>
      <Lead t={t} />
      {t.paragraphs.map((s, i) => <p className="aw-p" key={i}><SentenceText s={{ ...s, text: `${s.text}.` }} /></p>)}
      {t.table && (
        <table className="aw-tbl">
          <thead><tr>{t.table.heads.map((h, i) => <th key={h} className={t.table!.moneyCols.includes(i) ? 'r' : ''}>{h}</th>)}</tr></thead>
          <tbody>
            {t.table.rows.map((r) => (
              <tr key={r.join()}>{r.map((c, i) => <td key={i} className={t.table!.moneyCols.includes(i) ? 'r amt' : i === 0 ? '' : 'ink2'}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      )}
      {p && (
        <section className={`aw-obj ${cur.accepted ? '' : 'dash'}`}>
          <p className="aw-oh">{cur.accepted ? 'Applied' : 'Proposed by Reclaim'} <span className="ink3">· {cur.accepted ? `by ${me.name}` : 'not applied'}</span></p>
          <p>{p.text}</p>
          <div className="aw-chips">{p.chips.map((c) => <span key={c} className={`fchip ${cur.accepted ? '' : 'dash'}`}>{c}</span>)}</div>
          {cur.accepted ? (
            <p className="ink2">{p.done}{p.link && <a className="inline-act" href={p.link.href}>{p.link.label}</a>}
              <button type="button" className="inline-act" onClick={() => update({ accepted: false })}>Undo</button></p>
          ) : (
            <div className="aw-acts"><Button kind="primary" onClick={() => { update({ accepted: true }); if (p.href) navigate(p.href); }}>{p.action}</Button></div>
          )}
        </section>
      )}
      <div className="aw-foot">
        <span>Sources: {t.sources.length} records, listed at the right</span>
        <Button kind="text" size="sm" onClick={() => {
          void navigator.clipboard?.writeText([t.lead, ...t.paragraphs.map((s) => `${s.text}.`)].join('\n')).catch(() => {});
          showToast?.({ message: 'Answer copied' });
        }}>Copy</Button>
      </div>
    </>
  );
}

function NeedsInput({ t, cur, update }: PartProps) {
  const inp = t.input!;
  return (
    <section className="aw-input">
      <Tag tone="caution">Needs your input</Tag>
      <p className="aw-lead">{inp.question}</p>
      <p className="ink3">{inp.help}</p>
      <div className="aw-choices" role="radiogroup" aria-label={inp.question}>
        {inp.choices.map((c, i) => (
          <label key={c.email} className={cur.choice === i ? 'on' : ''}>
            <input type="radio" name="contact" checked={cur.choice === i} onChange={() => update({ choice: i })} />
            <span className="dot" />
            <span className="tx"><span>{c.label}</span><span className="ink3 meta">{c.email} · {c.note}</span></span>
          </label>
        ))}
      </div>
      <div className="aw-acts"><Button kind="primary" disabled={cur.choice === undefined} onClick={() => update({ stage: 'done', step: t.steps.length })}>{inp.action}</Button></div>
    </section>
  );
}

function NoteDraft({ t, cur, update, showToast }: PartProps) {
  const inp = t.input!;
  const c = inp.choices[cur.choice ?? 0];
  const body = cur.body ?? inp.draft.body(c.name).join('\n\n');
  const [editing, setEditing] = useState(false);
  const sent = cur.draft === 'sent';
  if (cur.draft === 'discarded') {
    return <p className="aw-p ink2">Draft discarded. Nothing was sent.<button type="button" className="inline-act" onClick={() => update({ draft: 'draft' })}>Bring it back</button></p>;
  }
  const line = sent ? `Drafted by Reclaim · ${cur.body ? 'edited and ' : ''}sent by ${me.name}` : cur.draft === 'edited' ? `Drafted by Reclaim · edited by ${me.name} · not sent` : 'Drafted by Reclaim · not sent';
  return (
    <>
      <p className="aw-lead">{sent ? `Sent to ${c.label.split(',')[0]} from your own email, with 30 seconds to undo.` : t.lead}</p>
      <p className="aw-dline">{line}</p>
      <section className={`aw-obj aw-mail ${cur.draft === 'draft' ? 'dash' : ''}`}>
        <div className="hd"><span>From</span><span>{me.email}</span></div>
        <div className="hd"><span>To</span><span>{c.label} <span className="ink3">{c.email}</span></span></div>
        <div className="hd"><span>Subject</span><span>{inp.draft.subject}</span></div>
        {editing ? (
          <textarea className="aw-body" autoFocus defaultValue={body} aria-label="Email body"
            onBlur={(e) => { setEditing(false); if (e.target.value !== body) update({ body: e.target.value, draft: 'edited' }); }} />
        ) : (
          <div className="aw-body">{body.split('\n\n').map((para, i) => <p key={i}>{para}</p>)}</div>
        )}
        {!sent && (
          <div className="aw-acts">
            <Button kind="primary" onClick={() => {
              update({ draft: 'sent' });
              showToast?.({ message: `Sending to ${c.label.split(',')[0]}`, sendIn: 30, sentMessage: `Sent from ${me.email}`, undo: () => update({ draft: cur.body ? 'edited' : 'draft' }) });
            }}>Send</Button>
            <Button onClick={() => setEditing(true)}>Edit</Button>
            <Button kind="text" onClick={() => update({ draft: 'discarded' })}>Discard</Button>
          </div>
        )}
      </section>
    </>
  );
}
