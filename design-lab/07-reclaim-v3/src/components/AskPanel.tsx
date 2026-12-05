// Docked Ask Reclaim (360, header on the band line, page reflows). Answers are pre-written in sample.ts.
// The AI-layer builder owns the full thread design; this slot already answers, proposes and closes with Esc.
import { useEffect, useState } from 'react';
import { matchThread, threadById } from '../data/ask-extra';
import { answers, noAnswer, vendorById, type Answer } from '../data/sample';
import { navigate, useEscape, useStore } from '../store';
import { SentenceText } from './EvidenceChip';
import { Icon } from './Icon';
import { Button, IconButton, useOtherPrimaryInView } from './primitives';

const find = (q: string) => {
  const t = q.toLowerCase();
  return answers.find((a) => a.question.toLowerCase() === t) ?? answers.find((a) => a.keywords.filter((k) => t.includes(k)).length >= 2);
};

type Turn = { q: string; a?: Answer };

export function AskPanel() {
  const { ask, openAsk, closeAsk } = useStore();
  const [thread, setThread] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const [applied, setApplied] = useState<Record<number, boolean>>({});
  useEscape(closeAsk);
  const pageHasPrimary = useOtherPrimaryInView(); // e.g. the drawer's Confirm: then Apply is secondary

  useEffect(() => {
    if (ask.question) setThread((t) => [...t, { q: ask.question!, a: find(ask.question!) }]);
  }, [ask.question]);

  const send = (q: string) => { if (q.trim()) { setThread((t) => [...t, { q: q.trim(), a: find(q) }]); setDraft(''); } };
  const scope = ask.scopeVendorId ? vendorById(ask.scopeVendorId) : undefined;
  // The same thread in the full workspace (#/ask): the latest question's pre-written thread, else the workspace start.
  const last = thread[thread.length - 1];
  const full = last && (threadById(last.a?.id ?? '') ?? matchThread(last.q));
  const suggestions = answers.filter((a) => !scope || !a.scopeVendorId || a.scopeVendorId === scope.id);

  return (
    <aside className="panel" aria-label="Ask Reclaim">
      <div className="ph">
        <span className="t">Ask Reclaim</span>
        <IconButton icon="plus" label="New thread" onClick={() => setThread([])} />
        <IconButton icon="expand" label="Open in Ask workspace" onClick={() => navigate(full ? `#/ask?t=${full.id}` : '#/ask')} />
        <IconButton icon="x" label="Close" onClick={closeAsk} />
      </div>
      <div className="pt">
        {thread.length === 0 && (
          <div className="ups">
            <p className="ink3 meta">Try</p>
            {suggestions.map((a) => (
              <button type="button" key={a.id} onClick={() => send(a.question)}><Icon name="ret" />{a.question}</button>
            ))}
          </div>
        )}
        {thread.map((turn, i) => (
          <div className="turn" key={i}>
            <p className="ask-q">{turn.q}</p>
            {turn.a ? (
              <>
                <p className="worked">{turn.a.worked} <Icon name="chev" /></p>
                <div className="ans">
                  <p className="lead">{turn.a.lead}</p>
                  {turn.a.paragraphs.map((s, j) => <p key={j}><SentenceText s={s} />.</p>)}
                </div>
                {turn.a.proposal && (
                  <div className="proposal">
                    <p className="ink2">{turn.a.proposal.text}</p>
                    <div className="chips">{turn.a.proposal.chips.map((c) => <span key={c} className="fchip dash">{c}</span>)}</div>
                    {applied[i]
                      ? <p className="ink2">{threadById(turn.a.id)?.proposal?.done ?? 'Done.'}</p>
                      : <div><Button kind={pageHasPrimary ? 'outline' : 'primary'} register={false} size="sm"
                          onClick={() => { const h = turn.a!.proposal!.href; if (h) navigate(h); else setApplied((x) => ({ ...x, [i]: true })); }}>{turn.a.proposal.action}</Button></div>}
                  </div>
                )}
                <p className="srcs">{turn.a.sources} ›</p>
                <div className="ups">
                  {turn.a.followUps.map((f) => <button type="button" key={f} onClick={() => send(f)}><Icon name="ret" />{f}</button>)}
                </div>
              </>
            ) : (
              <p className="ink2">{noAnswer}</p>
            )}
          </div>
        ))}
      </div>
      <form className="pc" onSubmit={(e) => { e.preventDefault(); send(draft); }}>
        {scope && (
          <button type="button" className="chip scope" onClick={() => openAsk({ scopeVendorId: undefined })}>About: {scope.name} ×</button>
        )}
        <div className="pin">
          <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={scope ? 'Ask about this vendor' : 'Ask about your payments'} />
          <IconButton icon="send" label="Send question" type="submit" className="ink" />
        </div>
        <p className="fixed">Reclaim prepares; you send. It never dismisses findings, marks money returned or changes bank details.</p>
      </form>
    </aside>
  );
}
