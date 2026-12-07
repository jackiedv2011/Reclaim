// #/findings/:id  The finding as Mercury's full-page payment review (mercury/34): a review column on the left (title,
// the amount card with its status tag, the verdict as the help paragraph, field-row groups, the proof checklist, a footer
// with "‹ Back" and the decision buttons) and the proof as a document card on the sunken pane on the right, with the pill
// toolbar under it. The queue position is carried over; J/K/C/I/D, Undo and the proof gate work as in the drawer.
import { useCallback, useMemo } from 'react';
import { DecisionBar } from '../components/DecisionBar';
import { SentenceText } from '../components/EvidenceChip';
import { Icon } from '../components/Icon';
import { Amount, Fields, IconButton, MoneyText, WithAmounts } from '../components/primitives';
import { StatusGlyph } from '../components/StatusGlyph';
import { Timeline } from '../components/Timeline';
import { VerdictWord } from '../components/VerdictWord';
import { isOpen } from '../data/derive';
import { Checklist } from '../v4/findings/Checklist';
import { methodOf } from '../v4/findings/method';
import '../styles/v4-findings.css';
import { findingById, vendorById, type Finding } from '../data/sample';
import { day } from '../format';
import { recoveryCurrencyNote } from '@/lib/currency';
import { navigate, useEscape, useStore } from '../store';
import { useCaseNextStep } from '../components/CaseNextStep';
import { useTriage } from '../useTriage';
import { findingsHref, tabOf, useFindingsList } from './Findings';

export function FindingPage({ id }: { id: string }) {
  const { route, statuses, openAsk, recoveries } = useStore();
  // A direct link with no tab opens in the tab the finding's status puts it in (m13).
  const found = findingById(id);
  const tabId = route.query.get('tab') ?? (found ? tabOf(statuses[id], found) : 'review');
  const { list, tab } = useFindingsList(tabId);
  const ids = useMemo(() => list.map((f) => f.id), [list]);
  const pageHref = (fid: string) => `#/findings/${fid}${tabId !== 'review' ? `?tab=${tabId}` : ''}`;
  const onMove = useCallback((fid: string | null) => navigate(fid ? pageHref(fid) : findingsHref(tabId), true),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tabId]);
  // Confirming keeps the finding on its page, now in the Confirmed — needs evidence list, with its next step in view.
  const onConfirmed = useCallback((fid: string) => navigate(`#/findings/${fid}?tab=confirmed`, true), []);
  const { act, move, menuOpen, setMenuOpen } = useTriage({ ids, current: id, onMove, onConfirmed });
  const next = useCaseNextStep(id);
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
            <a className="mf-crumb t-ui ink-3" href={findingsHref(tabId)}>Findings · {pos ? `${pos} of ${ids.length} · ${tab.label}` : 'Not in this list'}</a>
            <IconButton icon="collapse" label="Open as panel" onClick={() => navigate(findingsHref(tabId, id))} />
            <IconButton icon="x" label="Close (Esc)" onClick={() => navigate(findingsHref(tabId))} />
          </div>
          <h1 className="mf-rvtitle t-title ink-1">Review</h1>

          <div className="card mf-rvcard">
            <div className="mf-rvcard-top">
              <p className="t-ui ink-3">{f.type} at <span className="ink-1">{v.name}</span></p>
              <StatusGlyph status={statuses[id]} />
              <p className="mf-rvamount t-figure ink-1"><Amount cents={f.amount} currency={f.currency} /></p>
            </div>
            <p className="mf-rvcard-foot t-ui ink-2"><VerdictWord word={f.verdict.word} unconfirmed={isOpen(statuses[id])} /> <WithAmounts text={f.verdict.sentence} /></p>
          </div>
          <ul className="mf-rvhelp t-ui ink-2">
            {f.verdict.reasons.map((r, i) => <li key={i}><SentenceText s={r} /></li>)}
            {f.risk && <li className="ink-risk w-medium"><WithAmounts text={f.risk.headline} /></li>}
            {f.risk?.lines.map((r, i) => <li key={`r${i}`}><SentenceText s={r} /></li>)}
          </ul>
          {/* Recovery is USD-only (QA Q8): say so where a request would otherwise be the next step. */}
          {f.track === 'Recoverable' && recoveryCurrencyNote(f.currency) && <p className="mf-rvnote t-ui ink-2" role="note">{recoveryCurrencyNote(f.currency)}</p>}

          <Fields className="mf-rvgroup" rows={[
            ['Vendor', <a href={`#/vendors/${v.id}`}>{v.name}</a>],
            ['Track', f.track],
            ['Found', `${day(f.date)} · ${f.importName}`],
            ['Terms', v.terms],
          ]} />
          <Fields className="mf-rvgroup" rows={[
            ['Method', methodOf(f) ?? '—'],
            ['Reclaim checked', `${f.verdict.checksPassed} of ${f.verdict.checks.length} checks passed`],
            ...(rec ? [['Recovery', <a href={`#/recoveries/${rec.id}`}>{rec.title}</a>] as [React.ReactNode, React.ReactNode]] : []),
            ...(next ? [['Next step', <a href={next.href}>{next.label}</a>] as [React.ReactNode, React.ReactNode]] : []),
          ]} />
          <div className="mf-rvgroup"><Checklist f={f} /></div>
          <div className="mf-rvgroup">
            <p className="mf-label t-label ink-3">Activity</p>
            <Timeline events={f.activity} variant="mercury" />
          </div>
        </div>

        <div className="mf-rvfoot">
          <DecisionBar finding={f} onAct={act} menuOpen={menuOpen} setMenuOpen={setMenuOpen}
            lead={<a className="btn secondary" href={findingsHref(tabId)}><Icon name="chevL" />Back</a>} />
          <IconButton icon="help" label={`Ask Reclaim about ${v.short}`} onClick={() => openAsk({ scopeVendorId: v.id })} />
        </div>
      </div>

      {/* the proof as a document card on Mercury's preview pane */}
      <div className="mf-pane">
        <IconButton icon="chevR" label="Next finding (J)" className="mf-pane-next" onClick={() => move(1)} disabled={!pos || pos >= ids.length} />
        <ProofDoc f={f} />
        <div className="mf-pane-bar t-ui ink-2">
          <Icon name="doc" className="ink-3" />
          <span>Proof · {v.short}</span>
          <span className="mf-vsep" />
          <IconButton icon="arrowU" label="Previous (K)" onClick={() => move(-1)} disabled={pos <= 1} />
          <IconButton icon="arrowD" label="Next (J)" onClick={() => move(1)} disabled={!pos || pos >= ids.length} />
        </div>
      </div>
    </div>
  );
}

/** The proof laid out as mercury/34's invoice: title, meta pairs top right, "Paid to / Paid from", a summary line, the
 *  comparison as the line-items table, and the sentence in the totals slot. */
function ProofDoc({ f }: { f: Finding }) {
  const v = vendorById(f.vendorId);
  const p = f.proof;
  const bill = p.kind === 'pair' ? p.rows.find((r) => r.label === 'Bill')?.a : p.rows.find((r) => r.label === 'Bill')?.value;
  const account = p.kind === 'pair' ? p.rows.find((r) => r.label === 'Account')?.a : p.rows.find((r) => r.label === 'Account')?.value;
  return (
    <article className="card mf-doc" aria-label="Proof">
      <header className="mf-doc-head">
        <h2 className="t-title ink-1">Proof</h2>
        <dl className="t-label">
          {bill && <div><dt className="ink-3">Bill</dt><dd className="ink-1">{bill}</dd></div>}
          <div><dt className="ink-3">Found</dt><dd className="ink-1">{day(f.date)}</dd></div>
        </dl>
      </header>
      <div className="mf-doc-parties t-ui ink-2">
        <div><span className="t-label ink-3">Paid to</span><span>{v.name}</span>{v.contact.name && <span>{[v.contact.name, v.contact.role].filter(Boolean).join(', ')}</span>}</div>
        {/* Only the account the file names: never a made-up one (Q19). */}
        <div><span className="t-label ink-3">Paid from</span><span className={account ? undefined : 'ink-3'}>{account ?? 'Account not in the file'}</span><span>{f.importName}</span></div>
      </div>
      <p className="mf-doc-due t-ui w-medium ink-1"><Amount cents={f.amount} currency={f.currency} /> · {f.type.toLowerCase()}</p>
      <table className="table dense mf-doc-table">
        <thead>
          <tr><th>Fact</th>{p.kind === 'pair' ? <><th>{p.heads[0]}</th><th>{p.heads[1]}</th></> : <th>Record</th>}</tr>
        </thead>
        <tbody>
          {p.kind === 'pair'
            ? p.rows.map((r) => (
              <tr key={r.label}>
                <td className="muted">{r.label}</td><td><MoneyText text={r.a} /></td><td><span className="mf-eq">{r.a === r.b ? '=' : ''}</span><MoneyText text={r.b} /></td>
              </tr>
            ))
            : p.rows.map((r) => <tr key={r.label}><td className="muted">{r.label}</td><td><MoneyText text={r.value} /></td></tr>)}
        </tbody>
      </table>
      <div className="mf-doc-total">
        <span className="t-label ink-3">What the proof shows</span><span className="t-ui w-medium ink-1"><WithAmounts text={p.sentence} /></span>
      </div>
    </article>
  );
}
