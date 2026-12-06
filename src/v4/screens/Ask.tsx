// #/ask, laid out as Claude (claude.ai 01 and 05): a new question is a greeting with the mark over one
// big centred composer and a row of question chips; a thread is a 704 column (your question in a grey bubble, the
// one-line "what Reclaim read" summary, the answer, icon actions, the mark) over a reply composer pinned at the
// bottom with a one-line disclaimer. Recent chats are listed on the new-chat page (demo simplification, 2026-12-06):
// one entry per conversation, titled locally from the question (askHistory.ts). No band, no rail.
// Reclaim's states stay: plan before it runs, running, failed (Try again), needs input, done.
// `?t=<thread>` picks a thread (none = a new question), `?state=` forces a stage. Answers come from askEngine.ts over the
// live data; a question it can't answer says so. Threads are session-only (askHistory.ts).
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { SentenceText } from '../components/EvidenceChip';
import { Icon } from '../components/Icon';
import { BrandMark, Button, IconButton, MoneyText, Tag, WithAmounts, type TagTone } from '../components/primitives';
import { VerdictWord } from '../components/VerdictWord';
import { starters, type Thread } from '../data/ask-extra';
import { answer } from '../data/askEngine';
import { addAsked, useAsked } from '../data/askHistory';
import type { IconName } from '../components/Icon';
import { company, me, noAnswer } from '../data/sample';
import { isTyping, navigate, useEscape, useStore } from '../store';
import '../styles/ask-ws.css';

type Stage = 'plan' | 'running' | 'failed' | 'input' | 'done';
type DraftState = 'draft' | 'edited' | 'sent' | 'discarded';
type Live = { stage: Stage; step: number; failedOnce: boolean; accepted: boolean; choice?: number; draft: DraftState; body?: string };

const STAGES: Stage[] = ['plan', 'running', 'failed', 'input', 'done'];
const STEP_MS = 700;
const BADGE: Record<Stage, string> = { plan: 'Plan, not run', running: 'Working', failed: 'Stopped', input: 'Needs your input', done: 'Answered' };
const TONE: Record<Stage, TagTone> = { plan: 'neutral', running: 'neutral', failed: 'risk', input: 'caution', done: 'neutral' };

function init(t: Thread, forced?: string | null): Live {
  const stage = (STAGES.includes(forced as Stage) ? forced : t.initial) as Stage;
  const step = stage === 'failed' ? t.failOnce?.atStep ?? 0 : stage === 'input' ? t.steps.length - 1 : stage === 'done' ? t.steps.length : 0;
  return { stage, step, failedOnce: stage === 'failed', accepted: false, draft: 'draft' };
}

/** Claude's chips under the composer: short labels, each asking one question the engine answers (starters() order). */
const CHIPS: { label: string; icon: IconName }[] = [
  { label: 'Why was this payment flagged?', icon: 'findings' },
  { label: 'Which invoices look like duplicates?', icon: 'insights' },
  { label: 'How much is still outstanding?', icon: 'recoveries' },
];
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

const answerText = (t: Thread) => [t.lead, ...t.paragraphs.map((s) => `${s.text}.`)].join('\n');

export function Ask() {
  const { route, showToast, ask, closeAsk } = useStore();
  const tid = route.query.get('t') ?? 'new';
  const [live, setLive] = useState<Record<string, Live>>({});
  const custom = useAsked();
  const [draft, setDraft] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const entry = custom.find((c) => c.id === tid);
  const t = entry?.thread;
  const adhoc = entry && !entry.thread ? entry : undefined;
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
  useEffect(() => { setOpen(false); }, [tid]);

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
    navigate(`#/ask?t=${addAsked(text, answer(text))}`);
  };
  const copy = () => {
    if (!t) return;
    void navigator.clipboard?.writeText(answerText(t)).catch(() => {});
    showToast({ message: 'Answer copied' });
  };

  const title = adhoc?.question ?? t?.question ?? 'Question not found';
  const compose = (placeholder: string) => (
    <Composer inputRef={inputRef} value={draft} set={setDraft} submit={() => ask_(draft)} placeholder={placeholder} />
  );

  if (tid === 'new') {
    return (
      <div className="v4-ask is-new">
        <div className="hello">
          <h1 className="greet" aria-label={`${greeting()}${me.email ? `, ${me.name}` : ''}`}><BrandMark size={34} />
            <span aria-hidden="true">{`${greeting()}${me.email ? `, ${me.name}` : ''}`.split(' ').map((w, i, a) => <span key={i} className="w" style={{ '--i': i } as CSSProperties}>{w}{i < a.length - 1 ? ' ' : ''}</span>)}</span>
          </h1>
          {compose('What do you want to know about your payments?')}
          <div className="starters">
            {CHIPS.map((c, i) => <button key={c.label} type="button" className="chip" onClick={() => ask_(starters()[i])}><Icon name={c.icon} />{c.label}</button>)}
          </div>
          <p className="fine">Answers come from the current audit only ({company.source.name}, {company.source.covers}), worked out on this device, with
            the records behind each one. Reclaim prepares; you send. It never dismisses findings, marks money returned or changes bank details.</p>
          {custom.length > 0 && (
            <nav className="recents" aria-label="Recent chats">
              <h2 className="t-label ink-3">Recent chats</h2>
              <ul>
                {[...custom].reverse().map((c) => (
                  <li key={c.id}><a href={`#/ask?t=${c.id}`}><span className="rt">{c.title}</span><span className="rq ink-3">{c.question}</span></a></li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="v4-ask">
      <header className="hd">
        <h1 className="title">{title}</h1>
        {t && cur && t.verdict && <Tag tone="caution">{t.verdict}</Tag>}
        {t && cur && !t.verdict && cur.stage !== 'done' && <Tag tone={TONE[cur.stage]}>{BADGE[cur.stage]}</Tag>}
        <a className="btn secondary" href="#/ask"><Icon name="plus" />New chat</a>
      </header>
      <div className="scroll">
        <article className="prose">
          {adhoc || !t || !cur ? (
            <>
              <p className="umsg">{adhoc?.question ?? 'Question not found'}</p>
              <p className="worked">Checked {company.source.payments.toLocaleString('en-US')} payments · {company.source.vendors} vendors</p>
              <p>{noAnswer()} Ask answers a fixed set of questions from the current audit; it has no answer for this one. Try one of these:</p>
              <Related items={starters()} ask={ask_} />
            </>
          ) : (
            <ThreadView t={t} cur={cur} update={update} open={open} setOpen={setOpen} ask={ask_} copy={copy}
              editQuestion={() => { setDraft(t.question); inputRef.current?.focus(); }} showToast={showToast} />
          )}
        </article>
      </div>
      <div className="dock">
        {compose('Reply to Reclaim…')}
        <p className="fine">Reclaim reads only. It prepares; you send. Check a figure against {company.source.name} before acting on it.</p>
      </div>
    </div>
  );
}

/** Claude's composer: a white box, the question on top, tools along the bottom, the send button at the right. */
function Composer({ inputRef, value, set, submit, placeholder }: {
  inputRef: React.RefObject<HTMLTextAreaElement | null>; value: string; set: (v: string) => void; submit: () => void; placeholder: string;
}) {
  return (
    <form className="cmp" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <textarea ref={inputRef} className="cmp-in" rows={1} value={value} placeholder={placeholder} aria-label="Question"
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }} />
      <div className="cmp-tools">
        {/* Claude's model picker slot: what Reclaim reads, and that it only reads */}
        <span className="cmp-src" title="Reclaim prepares; you send. It never dismisses findings, marks money returned or changes bank details.">
          <Icon name="database" />{company.source.name}<span className="ink-4">· reads only</span>
        </span>
        <button type="submit" className="btn primary icon send" aria-label="Ask" title="Ask" disabled={!value.trim()}><Icon name="arrowU" /></button>
      </div>
    </form>
  );
}

function Related({ items, ask }: { items: string[]; ask: (q: string) => void }) {
  return (
    <div className="follow">
      {items.map((s) => <button key={s} type="button" className="chip" onClick={() => ask(s)}><Icon name="arrowR" />{s}</button>)}
    </div>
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
      <p className="umsg">{t.question}</p>

      {stage === 'plan' ? (
        <section className="card obj">
          <h3 className="card-label">Plan <span>· Reclaim only reads. Nothing is changed or sent.</span></h3>
          <Steps t={t} cur={cur} />
          <div className="acts">
            <Button kind="primary" onClick={() => update({ stage: 'running', step: 0 })}>Run</Button>
            <Button onClick={editQuestion}>Change the question</Button>
          </div>
        </section>
      ) : (
        <>
          <button type="button" className={`worked ${stage === 'running' ? 'busy' : ''}`} aria-expanded={expanded} disabled={stage !== 'done'} onClick={() => setOpen(!open)}>
            {workLine} {stage === 'done' && <Icon name={open ? 'chevD' : 'chevR'} />}
          </button>
          {expanded && <Steps t={t} cur={cur} />}
        </>
      )}

      {stage === 'running' && (
        <div className="skel" aria-label="Working">
          <span /><span /><span />
          <Button onClick={() => update({ stage: 'plan', step: 0 })}>Stop</Button>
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
  if (t.verdict) return <p><VerdictWord word={t.verdict} unconfirmed={false} /> <WithAmounts text={t.lead} /></p>;
  if (!t.returned) return <p><WithAmounts text={t.lead} /></p>;
  const [before, after] = t.lead.split(t.returned);
  return <p><WithAmounts text={before} /><span className="ink-returned"><MoneyText text={t.returned} /></span><WithAmounts text={after} /></p>;
}

// Perplexity lays an answer out as bullets that each end in their record pill; "; " splits one sentence's facts.

type PartProps = { t: Thread; cur: Live; update: (p: Partial<Live>) => void; showToast?: ViewProps['showToast']; copy?: () => void };

function Answer({ t, cur, update, copy }: PartProps) {
  const p = t.proposal;
  const [rated, setRated] = useState<'up' | 'down'>();
  const [src, setSrc] = useState(false);
  return (
    <>
      <Lead t={t} />
      {t.paragraphs.map((s, i) => {
        const facts = s.text.split('; ');
        return [
          <ul key={i}>
            {facts.map((f, j) => (
              <li key={j}><SentenceText s={{ ...s, text: `${f[0].toUpperCase()}${f.slice(1)}.`, action: j === facts.length - 1 ? s.action : undefined }} /></li>
            ))}
          </ul>,
        ];
      })}
      {t.table && (
        <table className="table dense atbl">
          <thead><tr>{t.table.heads.map((h, i) => <th key={h} className={t.table!.moneyCols.includes(i) ? 'r' : ''}>{h}</th>)}</tr></thead>
          <tbody>
            {t.table.rows.map((r) => (
              <tr key={r.join()}>{r.map((c, i) => <td key={i} className={t.table!.moneyCols.includes(i) ? 'r' : ''}><MoneyText text={c} /></td>)}</tr>
            ))}
          </tbody>
        </table>
      )}
      {p && (
        <section className="card obj">
          <h3 className="card-label">{cur.accepted ? 'Applied' : 'Proposed by Reclaim'} <span>· {cur.accepted ? `by ${me.name}` : 'not applied'}</span></h3>
          <p>{p.text}</p>
          <div className="chips">{p.chips.map((c) => <label key={c} className={`chip ${cur.accepted ? 'on' : ''}`}>{c}</label>)}</div>
          {cur.accepted ? (
            <p className="done">{p.done}{p.link && <a className="inline-act" href={p.link.href}>{p.link.label}</a>}
              <button type="button" className="inline-act" onClick={() => update({ accepted: false })}>Undo</button></p>
          ) : (
            <div className="acts"><Button kind="primary" onClick={() => { update({ accepted: true }); if (p.href) navigate(p.href); }}>{p.action}</Button></div>
          )}
        </section>
      )}
      <div className="actions">
        <IconButton icon="copy" label="Copy answer" onClick={copy} />
        <IconButton icon="thumbUp" label="Good answer" aria-pressed={rated === 'up'} onClick={() => setRated('up')} />
        <IconButton icon="thumbDown" label="Bad answer" aria-pressed={rated === 'down'} onClick={() => setRated('down')} />
        <IconButton icon="refresh" label="Run again" onClick={() => update({ stage: 'running', step: 0 })} />
        <button type="button" className="srcs" aria-expanded={src} onClick={() => setSrc(!src)}>{t.sources.length} sources<Icon name={src ? 'chevD' : 'chevR'} /></button>
      </div>
      {src && (
        <ul className="srclist">
          {t.sources.map((x) => {
            const inner = <><span className="lb">{x.label}</span><span className="mt">{x.meta}</span></>;
            return <li key={x.label}>{x.href ? <a href={x.href}>{inner}</a> : <span>{inner}</span>}</li>;
          })}
        </ul>
      )}
      <span className="endmark" aria-hidden="true"><BrandMark size={22} /></span>
    </>
  );
}

function NeedsInput({ t, cur, update }: PartProps) {
  const inp = t.input!;
  return (
    <section className="input-q">
      <Tag tone="caution">Needs your input</Tag>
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
      <div className="acts"><Button kind="primary" disabled={cur.choice === undefined} onClick={() => update({ stage: 'done', step: t.steps.length })}>{inp.action}</Button></div>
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
      <p>{sent ? `Sent to ${c.label.split(',')[0]} from your own email, with 30 seconds to undo.` : <WithAmounts text={t.lead} />}</p>
      <p className="meta">{line}</p>
      <section className="email">
        <dl className="fields">
          <div><dt>From</dt><dd>{me.email}</dd></div>
          <div><dt>To</dt><dd>{c.label} <span className="ink-3">{c.email}</span></dd></div>
          <div><dt>Subject</dt><dd>{inp.draft.subject}</dd></div>
        </dl>
        {editing ? (
          <textarea className="input email-body" autoFocus defaultValue={body} aria-label="Email body"
            onBlur={(e) => { setEditing(false); if (e.target.value !== body) update({ body: e.target.value, draft: 'edited' }); }} />
        ) : (
          <div className="email-body">{body.split('\n\n').map((para, i) => <p key={i}>{para}</p>)}</div>
        )}
        {!sent && (
          <div className="email-acts">
            <Button kind="primary" onClick={() => {
              update({ draft: 'sent' });
              showToast?.({ message: `Sending to ${c.label.split(',')[0]}`, sendIn: 30, sentMessage: `Sent from ${me.email}`, undo: () => update({ draft: cur.body ? 'edited' : 'draft' }) });
            }}>Send</Button>
            <Button onClick={() => setEditing(true)}>Edit</Button>
            <Button kind="ghost" onClick={() => update({ draft: 'discarded' })}>Discard</Button>
          </div>
        )}
      </section>
    </>
  );
}
