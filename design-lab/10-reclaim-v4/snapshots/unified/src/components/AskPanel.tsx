// Docked Ask Reclaim, laid out as Attio 27's Ask panel: 360 wide, a header with the thread title and icon buttons,
// a bottom-anchored thread (question bubble on the right, "N tools used ›" line, the answer, an object card, icon
// actions, ↳ follow-ups) and a composer card. Drawn with the system (.panel, .card, .btn, .chip, .src, .tag).
// Answers are pre-written in sample.ts. Esc closes.
import { useEffect, useRef, useState } from 'react';
import { matchThread, threadById } from '../data/ask-extra';
import { answers, company, noAnswer, vendorById, type Answer } from '../data/sample';
import { navigate, useEscape, useStore } from '../store';
import { SentenceText } from './EvidenceChip';
import { Icon } from './Icon';
import { Button, IconButton, Tag, useOtherPrimaryInView, WithAmounts } from './primitives';

const find = (q: string) => {
  const t = q.toLowerCase();
  return answers.find((a) => a.question.toLowerCase() === t) ?? answers.find((a) => a.keywords.filter((k) => t.includes(k)).length >= 2);
};

type Turn = { q: string; a?: Answer };

export function AskPanel() {
  const { ask, openAsk, closeAsk, showToast, route } = useStore();
  const [thread, setThread] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const [applied, setApplied] = useState<Record<number, boolean>>({});
  const [rated, setRated] = useState<Record<number, 'up' | 'down'>>({});
  const scroller = useRef<HTMLDivElement>(null);
  useEscape(closeAsk);
  const pageHasPrimary = useOtherPrimaryInView(); // e.g. the drawer's Confirm: then Apply steps back to secondary

  useEffect(() => {
    if (ask.question) setThread((t) => [...t, { q: ask.question!, a: find(ask.question!) }]);
  }, [ask.question]);
  // Attio keeps the thread scrolled to its end, against the composer.
  useEffect(() => { const el = scroller.current; if (el) el.scrollTop = el.scrollHeight; }, [thread]);

  const send = (q: string) => { if (q.trim()) { setThread((t) => [...t, { q: q.trim(), a: find(q) }]); setDraft(''); } };
  const scope = ask.scopeVendorId ? vendorById(ask.scopeVendorId) : undefined;
  const page = route.path[0][0].toUpperCase() + route.path[0].slice(1); // composer's context chip: the page you asked from
  // The same thread in the full workspace (#/ask): the latest question's pre-written thread, else the workspace start.
  const last = thread[thread.length - 1];
  const full = last && (threadById(last.a?.id ?? '') ?? matchThread(last.q));
  const suggestions = answers.filter((a) => !scope || !a.scopeVendorId || a.scopeVendorId === scope.id);
  const copy = (a: Answer) => {
    void navigator.clipboard?.writeText([a.lead, ...a.paragraphs.map((s) => `${s.text}.`)].join('\n')).catch(() => {});
    showToast({ message: 'Answer copied' });
  };
  // A rating stays shown in the icon button's hover look (the system has no pressed state of its own).
  const rate = (i: number, v: 'up' | 'down') => ({ 'aria-pressed': rated[i] === v, className: rated[i] === v ? 'is-hover' : '', onClick: () => setRated((r) => ({ ...r, [i]: v })) });

  return (
    <aside className="panel panel-dock v4-askp" aria-label="Ask Reclaim">
      <div className="panel-head">
        <span className="panel-title">{thread[0]?.q ?? 'Ask Reclaim'}</span>
        <IconButton icon="plus" label="New thread" onClick={() => setThread([])} />
        <IconButton icon="expand" label="Open in Ask workspace" onClick={() => navigate(full ? `#/ask?t=${full.id}` : '#/ask')} />
        <IconButton icon="x" label="Close" onClick={closeAsk} />
      </div>

      <div className="athread" ref={scroller}>
        <div className="flow">
          {thread.length === 0 && (
            <>
              <p className="anote"><b>Reclaim prepares; you send.</b> It never dismisses findings, marks money returned or changes bank details.</p>
              <div className="ups">
                {suggestions.map((a) => <button type="button" key={a.id} onClick={() => send(a.question)}><Icon name="ret" />{a.question}</button>)}
              </div>
            </>
          )}
          {thread.map((turn, i) => (
            <div className="turn" key={i}>
              <div className="bubble">{turn.q}</div>
              {turn.a ? (
                <>
                  <button type="button" className="tools" onClick={() => navigate(`#/ask?t=${threadById(turn.a!.id)?.id ?? 'new'}`)}>
                    {turn.a.worked} · <span title={turn.a.sources}>{turn.a.sources.split(', ').length} sources</span> <Icon name="chevR" />
                  </button>
                  <p><WithAmounts text={turn.a.lead} /></p>
                  {turn.a.paragraphs.map((s, j) => <p key={j}><SentenceText s={s} />.</p>)}
                  {turn.a.proposal && (
                    <>
                      <div className="card">
                        <span className="tile"><Icon name="filter" /></span>
                        <div className="txt">
                          <div className="line"><span className="ell">{turn.a.proposal.text}</span><Tag tone={applied[i] ? 'positive' : 'neutral'}>{applied[i] ? 'Applied' : 'Proposed'}</Tag></div>
                          <div className="sub ell">{turn.a.proposal.chips.join(' · ')}</div>
                        </div>
                      </div>
                      {applied[i]
                        ? <p className="after">{threadById(turn.a.id)?.proposal?.done ?? 'Done.'}</p>
                        : <Button kind={pageHasPrimary ? 'secondary' : 'primary'} register={false} className="apply"
                            onClick={() => { const h = turn.a!.proposal!.href; if (h) navigate(h); else setApplied((x) => ({ ...x, [i]: true })); }}>{turn.a.proposal.action}</Button>}
                    </>
                  )}
                  <div className="acts">
                    <IconButton icon="copy" label="Copy answer" onClick={() => copy(turn.a!)} />
                    <IconButton icon="thumbUp" label="Good answer" {...rate(i, 'up')} />
                    <IconButton icon="thumbDown" label="Bad answer" {...rate(i, 'down')} />
                    <IconButton icon="refresh" label="Ask again" onClick={() => send(turn.q)} />
                  </div>
                  <div className="ups">
                    {turn.a.followUps.map((f) => <button type="button" key={f} onClick={() => send(f)}><Icon name="ret" />{f}</button>)}
                  </div>
                </>
              ) : (
                <p>{noAnswer}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      <form className="composer" onSubmit={(e) => { e.preventDefault(); send(draft); }}>
        <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Question"
          placeholder={scope ? 'Ask about this vendor...' : 'Ask about your payments...'} />
        <div className="cbar">
          {scope ? (
            <button type="button" className="chip" onClick={() => openAsk({ scopeVendorId: undefined })} title="Ask about all vendors">
              <Icon name="store" /><span className="ell">{scope.name}</span><Icon name="x" />
            </button>
          ) : (
            <label className="chip" title="The page you are on"><Icon name="doc" /><span className="ell">{page}</span></label>
          )}
          <label className="chip" title={`Answers come from ${company.source.name}`}><Icon name="database" /><span className="ell">{company.source.name}</span></label>
          <IconButton type="submit" icon="arrowU" label="Send question" className="send" disabled={!draft.trim()} />
        </div>
      </form>
    </aside>
  );
}
