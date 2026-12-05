// #/findings/:id  The drawer expanded to a full page: same content in the 720 column, facts in the 280 rail,
// the queue position carried over ("1 of 8"), the decision bar pinned to the bottom of the viewport.
import { useCallback, useMemo } from 'react';
import { DecisionBar } from '../components/DecisionBar';
import { FindingDetail } from '../components/FindingDetail';
import { Icon } from '../components/Icon';
import { StatusGlyph } from '../components/StatusGlyph';
import { Button, IconButton } from '../components/primitives';
import { findingById, vendorById } from '../data/sample';
import { day } from '../format';
import { navigate, useEscape, useStore } from '../store';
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
  const { act, move, menuOpen, setMenuOpen } = useTriage({ ids, current: id, onMove });
  useEscape(() => navigate(findingsHref(tabId, id))); // Esc steps back to the list with the drawer open

  const f = findingById(id);
  if (!f) return <div className="page"><p className="empty">No finding with this link.</p></div>;
  const v = vendorById(f.vendorId);
  const pos = ids.indexOf(id) + 1;
  const rec = recoveries.find((r) => r.findingId === id);

  return (
    <div className="page fpage">
      <div className="fp-head">
        <a className="back" href={findingsHref(tabId)}><Icon name="back" />Findings</a>
        <span className="fp-sep" />
        <IconButton icon="up" label="Previous (K)" onClick={() => move(-1)} disabled={pos <= 1} />
        <IconButton icon="down" label="Next (J)" onClick={() => move(1)} disabled={!pos || pos >= ids.length} />
        <span className="pos">{pos ? `${pos} of ${ids.length} · ${tab.label}` : 'Not in this list'}</span>
        <span className="sp" />
        <IconButton icon="collapse" label="Open as panel" onClick={() => navigate(findingsHref(tabId, id))} />
      </div>

      <div className="fp-cols">
        <div className="fp-main"><FindingDetail id={id} titleTag="h1" /></div>
        <aside className="fp-rail">
          <dl className="facts-grid">
            <div className="fr"><dt className="l">Vendor</dt><dd><a href={`#/vendors/${v.id}`}>{v.name}</a></dd></div>
            <div className="fr"><dt className="l">Track</dt><dd>{f.track}</dd></div>
            <div className="fr"><dt className="l">Status</dt><dd><StatusGlyph status={statuses[id]} /></dd></div>
            <div className="fr"><dt className="l">Found</dt><dd>{day(f.date)} · {f.importName}</dd></div>
            <div className="fr"><dt className="l">Terms</dt><dd>{v.terms}</dd></div>
            {rec && <div className="fr"><dt className="l">Recovery</dt><dd><a href={`#/recoveries/${rec.id}`}>{rec.title}</a></dd></div>}
          </dl>
          <Button kind="text" className="rail-ask" onClick={() => openAsk({ scopeVendorId: v.id })}>Ask Reclaim about {v.short}</Button>
        </aside>
      </div>

      <div className="fp-foot">
        <DecisionBar finding={f} onAct={act} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      </div>
    </div>
  );
}
