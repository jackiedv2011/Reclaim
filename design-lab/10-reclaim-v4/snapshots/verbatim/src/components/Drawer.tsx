// Finding drawer in Mercury's floating transaction drawer (mercury/02): 394 wide, inset 7 under the band, radius 12,
// overlays the list (the list does not reflow). Head: title left; icon-only ↑ ↓ and expand, rule, close right.
// The decision bar sits in Mercury's comment-composer slot at the bottom.
import { findingById, vendorById } from '../data/sample';
import { useEscape } from '../store';
import type { TriageKind } from '../useTriage';
import { MIcon } from '../v4/findings/MIcon';
import { DecisionBar } from './DecisionBar';
import { FindingDetail } from './FindingDetail';
import '../styles/v4-findings.css';

type Props = {
  id: string; position: number; total: number;
  onStep: (delta: number) => void; onClose: () => void; onExpand: () => void;
  onAct: (kind: TriageKind, reason?: string) => void;
  menuOpen: boolean; setMenuOpen: (o: boolean) => void;
};

export function Drawer({ id, position, total, onStep, onClose, onExpand, onAct, menuOpen, setMenuOpen }: Props) {
  useEscape(onClose);
  const f = findingById(id)!;
  const v = vendorById(f.vendorId);
  return (
    <aside className="drawer v4-drawer" aria-label="Finding">
      <div className="mf-dhead">
        <p className="mf-dtitle">{v.name} · {f.type}</p>
        <button type="button" className="mf-ib" aria-label={`Previous (K)${position ? `, ${position} of ${total}` : ''}`} title="Previous (K)" onClick={() => onStep(-1)} disabled={position <= 1}><MIcon name="up" /></button>
        <button type="button" className="mf-ib" aria-label="Next (J)" title="Next (J)" onClick={() => onStep(1)} disabled={position >= total}><MIcon name="down" /></button>
        <button type="button" className="mf-ib" aria-label="Open as page" title="Open as page" onClick={onExpand}><MIcon name="expand" /></button>
        <span className="mf-dsep" />
        <button type="button" className="mf-ib x" aria-label="Close (Esc)" title="Close (Esc)" onClick={onClose}><MIcon name="x" /></button>
      </div>
      {/* key: on advance the content cross-fades in place; the drawer itself does not move */}
      <div className="mf-dbody" key={id}>
        <FindingDetail id={id} />
      </div>
      <div className="mf-composer">
        <DecisionBar finding={f} onAct={onAct} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      </div>
    </aside>
  );
}
