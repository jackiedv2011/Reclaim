// #/ask: the full AI investigation workspace, copied from Perplexity 05 (answer with inline citations): a 56 header
// (back, thread title, topic badge, square button, dark button), a 710 answer column of 16 / 26 prose with mono
// citation pills, an action row, a 720 composer docked at the bottom, and a 334 rail of 46 px cards on the right.
// Reclaim's states stay: plan before it runs, running, failed (Try again), needs input, done.
// `?t=<thread>` picks a thread, `?state=` forces a stage.
import { useEffect, useRef, useState } from 'react';
import { SentenceText } from '../components/EvidenceChip';
import { VerdictWord } from '../components/VerdictWord';
import { matchThread, starters, threadById, threads, type Thread } from '../data/ask-extra';
import { company, me, noAnswer } from '../data/sample';
import { isTyping, navigate, useEscape, useStore } from '../store';
import { I } from '../v4/ai/icons';
import '../styles/ask-ws.css';

type Stage = 'plan' | 'running' | 'failed' | 'input' | 'done';
type DraftState = 'draft' | 'edited' | 'sent' | 'discarded';
type Live = { stage: Stage; step: number; failedOnce: boolean; accepted: boolean; choice?: number; draft: DraftState; body?: string };

const STAGES: Stage[] = ['plan', 'running', 'failed', 'input', 'done'];
const STEP_MS = 700;
const BADGE: Record<Stage, string> = { plan: 'Plan, not run', running: 'Working', failed: 'Stopped', input: 'Needs your input', done: 'Answered' };

function init(t: Thread, forced?: string | null): Live {
  const stage = (STAGES.includes(forced as Stage) ? forced : t.initial) as Stage;
  const step = stage === 'failed' ? t.failOnce?.atStep ?? 0 : stage === 'input' ? t.steps.length - 1 : stage === 'done' ? t.steps.length : 0;
  return { stage, step, failedOnce: stage === 'failed', accepted: false, draft: 'draft' };
}

const answerText = (t: Thread) => [t.lead, ...t.paragraphs.map((s) => `${s.text}.`)].join('\n');

export function Ask() {
  const { route, showToast, ask, closeAsk } = useStore();
  const tid = route.query.get('t') ?? threads[0].id;
  const [live, setLive] = useState<Record<string, Live>>({});
  const [custom, setCustom] = useState<{ id: string; question: string }[]>([]);
  const [draft, setDraft] = useState('');
  const [open, setOpen] = useState(false);
  const [rail, setRail] = useState<Record<string, boolean>>({});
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
  const copy = () => {
    if (!t) return;
    void navigator.clipboard?.writeText(answerText(t)).catch(() => {});
    showToast({ message: 'Answer copied' });
  };

  const history = [...custom.map((c) => ({ id: c.id, question: c.question, asked: 'Just now' })).reverse(), ...threads];
  const title = tid === 'new' ? 'Ask Reclaim' : adhoc?.question ?? t?.question ?? 'Question not found';
  const answered = !!cur && (cur.stage === 'done' || cur.stage === 'input');
  const toggle = (k: string) => setRail((r) => ({ ...r, [k]: !r[k] }));

  return (
    <div className="v4-ask">
      <header className="hd">
        <button type="button" className="pback" aria-label="Back" onClick={() => window.history.back()}><I n="back" /></button>
        <h1 className="title">{title}</h1>
        {t && cur && <span className="badge"><span className="bmark" />{t.verdict ?? BADGE[cur.stage]}</span>}
        <div className="hacts">
          {t && cur?.stage === 'done' && <button type="button" className="hbtn" aria-label="Copy answer" title="Copy answer" onClick={copy}><I n="copy" /></button>}
          <a className="share" href="#/ask?t=new"><I n="add" />New question</a>
        </div>
      </header>

      <div className="ws">
        <section className="pthread">
          <div className="scroll">
            <article className="prose">
              {tid === 'new' ? (
                <>
                  <h2 className="q">Ask Reclaim</h2>
                  <p>Questions across your payments, vendors, findings and recoveries. Reclaim shows its plan before it reads anything, and every answer names the records it used.</p>
                  <p className="meta">Answers come from {company.source.name}, {company.source.covers}. Reclaim prepares; you send. It never dismisses findings, marks money returned or changes bank details.</p>
                  <Related items={starters} ask={ask_} />
                </>
              ) : adhoc || !t || !cur ? (
                <>
                  <p className="meta">Asked by {me.name} · Just now</p>
                  <h2 className="q">{adhoc?.question ?? 'Question not found'}</h2>
                  <p className="worked">Checked {company.source.payments.toLocaleString('en-US')} payments · {company.source.vendors} vendors</p>
                  <p>{noAnswer}</p>
                  <Related items={starters.slice(0, 2)} ask={ask_} />
                </>
              ) : (
                <ThreadView t={t} cur={cur} update={update} open={open} setOpen={setOpen} ask={ask_} copy={copy}
                  editQuestion={() => { setDraft(t.question); inputRef.current?.focus(); }} showToast={showToast} />
              )}
            </article>
          </div>

          <form className="dock" onSubmit={(e) => { e.preventDefault(); ask_(draft); }}>
            <div className="composer">
              <input ref={inputRef} className="input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask about your payments, vendors or recoveries..." aria-label="Question" />
              <div className="tools">
                <span className="tchip mode"><I n="db" />{company.source.name}</span>
                <span className="tchip model" title="Reclaim prepares; you send. It never dismisses findings, marks money returned or changes bank details."><I n="lock" />Reads only. You send.</span>
                <button type="submit" className={`send ${draft.trim() ? 'on' : ''}`} aria-label="Ask"><I n="send" /></button>
              </div>
            </div>
          </form>
        </section>

        <aside className="rail">
          {t && cur && (
            <div>
              <button type="button" className="card" aria-expanded={!!rail.src} onClick={() => toggle('src')}>
                Sources<span className="val">{answered ? t.sources.length : '–'}</span><I n={rail.src ? 'pchev' : 'next'} />
              </button>
              {rail.src && (answered ? (
                <ul className="list">
                  {t.sources.map((s) => {
                    const inner = <><span className="lb">{s.label}</span><span className="mt">{s.meta}</span></>;
                    return <li key={s.label}>{s.href ? <a href={s.href}>{inner}</a> : <span>{inner}</span>}</li>;
                  })}
                </ul>
              ) : <p className="rnote">Listed once Reclaim has read them.</p>)}
            </div>
          )}
          <div>
            <button type="button" className="card" aria-expanded={!!rail.q} onClick={() => toggle('q')}>
              Questions<span className="val">{history.length}</span><I n={rail.q ? 'pchev' : 'next'} />
            </button>
            {rail.q && (
              <ul className="list">
                {history.map((h) => (
                  <li key={h.id}>
                    <a href={`#/ask?t=${h.id}`} className={h.id === tid ? 'on' : ''} aria-current={h.id === tid ? 'page' : undefined}>
                      <span className="lb">{h.question}</span><span className="mt">{h.asked}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Related({ items, ask }: { items: string[]; ask: (q: string) => void }) {
  return (
    <section className="related">
      <h3>Related</h3>
      <ul>{items.map((s) => <li key={s}><button type="button" onClick={() => ask(s)}>{s}<I n="add" /></button></li>)}</ul>
    </section>
  );
}

type ViewProps = {
  t: Thread; cur: Live; update: (p: Partial<Live>) => void; open: boolean; setOpen: (o: boolean) => void;
  ask: (q: string) => void; editQuestion: () => void; copy: () => void; showToast: ReturnType<typeof useStore>['showToast'];
};

function Steps({ t, cur }: { t: Thread; cur: Live }) {
  return (
    <ol className="steps">
      {t.steps.map((s, i) => {
        const done = cur.stage === 'done' || i < cur.step;
        const here = i === cur.step && cur.stage !== 'done' && cur.stage !== 'plan';
        const state = done ? 'done' : here ? cur.stage : 'todo';
        const meta = done ? s.read : state === 'running' ? 'Reading…' : state === 'failed' ? 'Did not finish' : state === 'input' ? 'Waiting on you' : '';
        return (
          <li key={i} className={state}>
            <span className="n">{done ? '✓' : i + 1}</span>
            <span className="tx">{s.text}</span>
            <span className="mt">{cur.stage === 'plan' ? s.read : meta}</span>
          </li>
        );
      })}
    </ol>
  );
}

function ThreadView({ t, cur, update, open, setOpen, ask, editQuestion, copy, showToast }: ViewProps) {
  const { stage } = cur;
  const total = t.steps.length;
  const workLine = stage === 'done' ? t.worked : stage === 'running' ? `Working · step ${cur.step + 1} of ${total}`
    : stage === 'failed' ? `Stopped at step ${cur.step + 1} of ${total}` : `Paused for your input · step ${total} of ${total}`;
  const expanded = stage !== 'done' || open;

  return (
    <>
      <p className="meta">Asked by {me.name} · {t.asked}</p>
      <h2 className="q">{t.question}</h2>

      {stage === 'plan' ? (
        <section className="obj">
          <h3>Plan <span>· Reclaim only reads. Nothing is changed or sent.</span></h3>
          <Steps t={t} cur={cur} />
          <div className="acts">
            <button type="button" className="pbtn" onClick={() => update({ stage: 'running', step: 0 })}>Run</button>
            <button type="button" className="pbtn ghost" onClick={editQuestion}>Change the question</button>
          </div>
        </section>
      ) : (
        <>
          <button type="button" className="worked" aria-expanded={expanded} disabled={stage !== 'done'} onClick={() => setOpen(!open)}>
            {workLine} {stage === 'done' && <I n={open ? 'pchev' : 'next'} />}
          </button>
          {expanded && <Steps t={t} cur={cur} />}
        </>
      )}

      {stage === 'running' && (
        <div className="skel" aria-label="Working">
          <span /><span /><span />
          <button type="button" className="pbtn ghost" onClick={() => update({ stage: 'plan', step: 0 })}>Stop</button>
        </div>
      )}

      {stage === 'failed' && (
        <p>{t.failOnce?.message}<button type="button" className="inline-act" onClick={() => update({ stage: 'running' })}>Try again</button></p>
      )}

      {stage === 'input' && t.input && <NeedsInput t={t} cur={cur} update={update} />}

      {stage === 'done' && (
        <>
          {t.input ? <NoteDraft t={t} cur={cur} update={update} showToast={showToast} /> : <Answer t={t} cur={cur} update={update} copy={copy} />}
          {t.followUps.length > 0 && <Related items={t.followUps} ask={ask} />}
        </>
      )}
    </>
  );
}

function Lead({ t }: { t: Thread }) {
  if (t.verdict) return <p><VerdictWord word={t.verdict} unconfirmed={false} period /> {t.lead}</p>;
  if (!t.returned) return <p>{t.lead}</p>;
  const [before, after] = t.lead.split(t.returned);
  return <p>{before}<span className="ret">{t.returned}</span>{after}</p>;
}

// Perplexity lays an answer out as topics: a sub-heading, then bullets that each end in their record pill.
// The pre-written answers are flat sentences, so the topic names live here (render only) and "; " splits the facts.
const HEADS: Record<string, string[]> = {
  'q-sierra-november': ['The unusual bill', 'The repeat payment', 'November without them'],
  'q-returned': ['Credited so far', 'Still outstanding', 'Not asked for yet'],
  'q-equipment': ['What the bill says', 'Sierra’s other bills', 'What is missing'],
  'q-waiting': ['On Marco', 'On Coastline'],
  'q-duplicates': ['How the pairs match'],
};

type PartProps = { t: Thread; cur: Live; update: (p: Partial<Live>) => void; showToast?: ViewProps['showToast']; copy?: () => void };

function Answer({ t, cur, update, copy }: PartProps) {
  const p = t.proposal;
  const [rated, setRated] = useState<'up' | 'down'>();
  return (
    <>
      <Lead t={t} />
      {t.paragraphs.map((s, i) => {
        const facts = s.text.split('; ');
        const head = HEADS[t.id]?.[i];
        return [
          head && <h3 key={`h${i}`} className="sh">{head}</h3>,
          <ul key={i}>
            {facts.map((f, j) => (
              <li key={j}><SentenceText s={{ ...s, text: `${f[0].toUpperCase()}${f.slice(1)}.`, action: j === facts.length - 1 ? s.action : undefined }} /></li>
            ))}
          </ul>,
        ];
      })}
      {t.table && (
        <table className="atbl">
          <thead><tr>{t.table.heads.map((h, i) => <th key={h} className={t.table!.moneyCols.includes(i) ? 'r' : ''}>{h}</th>)}</tr></thead>
          <tbody>
            {t.table.rows.map((r) => (
              <tr key={r.join()}>{r.map((c, i) => <td key={i} className={t.table!.moneyCols.includes(i) ? 'r amt' : ''}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      )}
      {p && (
        <section className="obj">
          <h3>{cur.accepted ? 'Applied' : 'Proposed by Reclaim'} <span>· {cur.accepted ? `by ${me.name}` : 'not applied'}</span></h3>
          <p>{p.text}</p>
          <div className="chips">{p.chips.map((c) => <span key={c} className="fchip">{c}</span>)}</div>
          {cur.accepted ? (
            <p className="done">{p.done}{p.link && <a className="inline-act" href={p.link.href}>{p.link.label}</a>}
              <button type="button" className="inline-act" onClick={() => update({ accepted: false })}>Undo</button></p>
          ) : (
            <div className="acts"><button type="button" className="pbtn" onClick={() => { update({ accepted: true }); if (p.href) navigate(p.href); }}>{p.action}</button></div>
          )}
        </section>
      )}
      <div className="actions">
        <button type="button" className="act" aria-label="Copy answer" title="Copy answer" onClick={copy}><I n="task" /></button>
        <div className="act-group">
          <span className="sources"><span className="favs" aria-hidden="true"><i /><i /><i /></span>{t.sources.length} sources</span>
          <button type="button" className="act" aria-label="Good answer" aria-pressed={rated === 'up'} onClick={() => setRated('up')}><I n="thup" /></button>
          <button type="button" className="act" aria-label="Bad answer" aria-pressed={rated === 'down'} onClick={() => setRated('down')}><I n="thdn" /></button>
        </div>
      </div>
    </>
  );
}

function NeedsInput({ t, cur, update }: PartProps) {
  const inp = t.input!;
  return (
    <section className="input-q">
      <span className="badge"><span className="bmark" />Needs your input</span>
      <p>{inp.question}</p>
      <p className="meta">{inp.help}</p>
      <div className="choices" role="radiogroup" aria-label={inp.question}>
        {inp.choices.map((c, i) => (
          <label key={c.email} className={cur.choice === i ? 'on' : ''}>
            <input type="radio" name="contact" checked={cur.choice === i} onChange={() => update({ choice: i })} />
            <span className="dot" />
            <span className="tx"><span>{c.label}</span><span className="meta">{c.email} · {c.note}</span></span>
          </label>
        ))}
      </div>
      <div className="acts"><button type="button" className="pbtn" disabled={cur.choice === undefined} onClick={() => update({ stage: 'done', step: t.steps.length })}>{inp.action}</button></div>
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
    return <p>Draft discarded. Nothing was sent.<button type="button" className="inline-act" onClick={() => update({ draft: 'draft' })}>Bring it back</button></p>;
  }
  const line = sent ? `Drafted by Reclaim · ${cur.body ? 'edited and ' : ''}sent by ${me.name}` : cur.draft === 'edited' ? `Drafted by Reclaim · edited by ${me.name} · not sent` : 'Drafted by Reclaim · not sent';
  return (
    <>
      <p>{sent ? `Sent to ${c.label.split(',')[0]} from your own email, with 30 seconds to undo.` : t.lead}</p>
      <p className="meta">{line}</p>
      <section className="obj mail">
        <div className="hd2"><span>From</span><span>{me.email}</span></div>
        <div className="hd2"><span>To</span><span>{c.label} <span className="meta">{c.email}</span></span></div>
        <div className="hd2"><span>Subject</span><span>{inp.draft.subject}</span></div>
        {editing ? (
          <textarea className="body" autoFocus defaultValue={body} aria-label="Email body"
            onBlur={(e) => { setEditing(false); if (e.target.value !== body) update({ body: e.target.value, draft: 'edited' }); }} />
        ) : (
          <div className="body">{body.split('\n\n').map((para, i) => <p key={i}>{para}</p>)}</div>
        )}
        {!sent && (
          <div className="acts">
            <button type="button" className="pbtn" onClick={() => {
              update({ draft: 'sent' });
              showToast?.({ message: `Sending to ${c.label.split(',')[0]}`, sendIn: 30, sentMessage: `Sent from ${me.email}`, undo: () => update({ draft: cur.body ? 'edited' : 'draft' }) });
            }}>Send</button>
            <button type="button" className="pbtn ghost" onClick={() => setEditing(true)}>Edit</button>
            <button type="button" className="pbtn text" onClick={() => update({ draft: 'discarded' })}>Discard</button>
          </div>
        )}
      </section>
    </>
  );
}
