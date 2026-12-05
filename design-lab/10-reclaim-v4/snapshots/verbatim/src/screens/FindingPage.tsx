// #/findings/:id  The finding as Mercury's full-page payment review (mercury/34): a review column on the left (title,
// the amount card with its status chip, the verdict as the help paragraph, ruled label/value groups, the proof checklist,
// a footer with "‹ Back" and the decision buttons) and the proof as a document on the lavender pane on the right, with
// the pill toolbar under it. The queue position is carried over; J/K/C/I/D, Undo and the proof gate work as in the drawer.
import { useCallback, useMemo } from 'react';
import { DecisionBar } from '../components/DecisionBar';
import { SentenceText } from '../components/EvidenceChip';
import { Timeline } from '../components/Timeline';
import { VerdictWord } from '../components/VerdictWord';
import { isOpen } from '../data/derive';
import { useDecisionEvents } from '../useTriage';
import { Checklist } from '../v4/findings/Checklist';
import { Fig, Masked } from '../v4/findings/Fig';
import { MIcon } from '../v4/findings/MIcon';
import { methodOf } from '../v4/findings/method';
import '../styles/v4-findings.css';
import { findingById, vendorById, type Finding } from '../data/sample';
import { day } from '../format';
import { navigate, useEscape, useStore } from '../store';
import { useTriage } from '../useTriage';
import { findingsHref, tabOf, useFindingsList } from './Findings';

export function FindingPage({ id }: { id: string }) {
  const { route, statuses, openAsk, recoveries } = useStore();
  const live = useDecisionEvents(id);
  // A direct link with no tab opens in the tab the finding's status puts it in (m13).
  const found = findingById(id);
  const tabId = route.query.get('tab') ?? (found ? tabOf(statuses[id], found) : 'review');
  const { list, tab } = useFindingsList(tabId);
  const ids = useMemo(() => list.map((f) => f.id), [list]);
  const pageHref = (fid: string) => `#/findings/${fid}${tabId !== 'review' ? `?tab=${tabId}` : ''}`;
  const onMove = useCallback((fid: string | null) => navigate(fid ? pageHref(fid) : findingsHref(tabId), true),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tabId]);
  const { act, move, menuOpen, setMenuOpen } = useTriage({ ids, current: id, onMove });
  useEscape(() => navigate(findingsHref(tabId, id))); // Esc steps back to the list with the drawer open

  const f = findingById(id);
  if (!f) return <div className="page"><p className="empty">No finding with this link.</p></div>;
  const v = vendorById(f.vendorId);
  const pos = ids.indexOf(id) + 1;
  const rec = recoveries.find((r) => r.findingId === id);

  return (
    <div className="page v4-fpage">
      <div className="mf-review">
        <div className="mf-rvscroll">
          <div className="mf-rvtop">
            <a className="mf-crumb" href={findingsHref(tabId)}>Findings<span className="dotsep">·</span>{pos ? `${pos} of ${ids.length} · ${tab.label}` : 'Not in this list'}</a>
            <button type="button" className="mf-ib" aria-label="Open as panel" title="Open as panel" onClick={() => navigate(findingsHref(tabId, id))}><MIcon name="collapse" /></button>
            <button type="button" className="mf-ib x" aria-label="Close (Esc)" title="Close (Esc)" onClick={() => navigate(findingsHref(tabId))}><MIcon name="x" /></button>
          </div>
          <h1 className="mf-rvtitle">Review</h1>

          <div className="mf-rvcard">
            <div className="mf-rvcard-top">
              <p className="mf-eyebrow">{f.type} at <b>{v.name}</b></p>
              <span className="mf-schip"><MIcon name="cal" />{statuses[id]}</span>
              <p className="mf-rvamount"><Fig cents={f.amount} /></p>
            </div>
            <p className="mf-rvcard-foot"><VerdictWord word={f.verdict.word} unconfirmed={isOpen(statuses[id])} period /> {f.verdict.sentence}</p>
          </div>
          <ul className="mf-rvhelp">
            {f.verdict.reasons.map((r, i) => <li key={i}><SentenceText s={r} /></li>)}
            {f.risk && <li className="risk">{f.risk.headline}</li>}
            {f.risk?.lines.map((r, i) => <li key={`r${i}`}><SentenceText s={r} /></li>)}
          </ul>

          <dl className="mf-kv">
            <div><dt>Vendor</dt><dd><a href={`#/vendors/${v.id}`}>{v.name}</a></dd></div>
            <div><dt>Track</dt><dd>{f.track}</dd></div>
            <div><dt>Found</dt><dd>{day(f.date)} · {f.importName}</dd></div>
            <div><dt>Terms</dt><dd>{v.terms}</dd></div>
          </dl>
          <dl className="mf-kv">
            <div><dt>Method</dt><dd><Masked text={methodOf(f) ?? '—'} /></dd></div>
            <div><dt>Reclaim checked</dt><dd>{f.verdict.checksPassed} of {f.verdict.checks.length} checks passed</dd></div>
            {rec && <div><dt>Recovery</dt><dd><a href={`#/recoveries/${rec.id}`}>{rec.title}</a></dd></div>}
          </dl>
          <div className="mf-rvgroup"><Checklist f={f} /></div>
          <div className="mf-rvgroup">
            <p className="mf-flabel">Activity</p>
            <Timeline events={[...live, ...f.activity]} variant="mercury" />
          </div>
        </div>

        <div className="mf-rvfoot">
          <DecisionBar finding={f} onAct={act} menuOpen={menuOpen} setMenuOpen={setMenuOpen}
            lead={<a className="mf-backpill" href={findingsHref(tabId)}><MIcon name="chevL" />Back</a>} />
          <button type="button" className="mf-help-fab" aria-label={`Ask Reclaim about ${v.short}`} title={`Ask Reclaim about ${v.short}`}
            onClick={() => openAsk({ scopeVendorId: v.id })}><MIcon name="ask" /></button>
        </div>
      </div>

      {/* the proof as a document on Mercury's lavender preview pane */}
      <div className="mf-pane">
        <button type="button" className="mf-pane-next" aria-label="Next finding (J)" title="Next finding (J)" onClick={() => move(1)} disabled={!pos || pos >= ids.length}><MIcon name="chevR" /></button>
        <ProofDoc f={f} />
        <div className="mf-pane-bar">
          <MIcon name="doc" />
          <span className="nm">Proof · {v.short}</span>
          <span className="sep" />
          <button type="button" className="mf-ib" aria-label="Previous (K)" title="Previous (K)" onClick={() => move(-1)} disabled={pos <= 1}><MIcon name="up" /></button>
          <button type="button" className="mf-ib" aria-label="Next (J)" title="Next (J)" onClick={() => move(1)} disabled={!pos || pos >= ids.length}><MIcon name="down" /></button>
        </div>
      </div>
    </div>
  );
}

/** The proof laid out as mercury/34's invoice: big title, meta pairs top right, "Paid to / Paid from", a bold summary line,
 *  the comparison as the line-items table (bold header over a dark rule), and the sentence in the totals slot. */
function ProofDoc({ f }: { f: Finding }) {
  const v = vendorById(f.vendorId);
  const p = f.proof;
  const bill = p.kind === 'pair' ? p.rows.find((r) => r.label === 'Bill')?.a : p.rows.find((r) => r.label === 'Bill')?.value;
  const account = p.kind === 'pair' ? p.rows.find((r) => r.label === 'Account')?.a : p.rows.find((r) => r.label === 'Account')?.value;
  return (
    <article className="mf-doc" aria-label="Proof">
      <header className="mf-doc-head">
        <h2>Proof</h2>
        <dl>
          {bill && <div><dt>Bill</dt><dd>{bill}</dd></div>}
          <div><dt>Found</dt><dd>{day(f.date)}</dd></div>
        </dl>
      </header>
      <div className="mf-doc-parties">
        <div><b>Paid to</b><span>{v.name}</span><span>{v.contact.name}, {v.contact.role}</span></div>
        <div><b>Paid from</b><span>{account ? <Masked text={account} /> : 'Operating account'}</span><span>{f.importName}</span></div>
      </div>
      <p className="mf-doc-due"><Fig cents={f.amount} flat /> · {f.type.toLowerCase()}</p>
      <table className="mf-doc-table">
        <thead>
          <tr><th>Fact</th>{p.kind === 'pair' ? <><th>{p.heads[0]}</th><th>{p.heads[1]}</th></> : <th>Record</th>}</tr>
        </thead>
        <tbody>
          {p.kind === 'pair'
            ? p.rows.map((r) => (
              <tr key={r.label} className={r.a === r.b ? 'same' : ''}>
                <td>{r.label}</td><td><Masked text={r.a} /></td><td>{r.a === r.b && <span className="eq">=</span>}<Masked text={r.b} /></td>
              </tr>
            ))
            : p.rows.map((r) => <tr key={r.label}><td>{r.label}</td><td><Masked text={r.value} /></td></tr>)}
        </tbody>
      </table>
      <div className="mf-doc-total">
        <span>What the proof shows</span><b>{p.sentence}</b>
      </div>
    </article>
  );
}
