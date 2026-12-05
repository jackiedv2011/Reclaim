// Record side panel for payments and vendor previews, copied from Mercury 03 (Books › Transactions): a 584 px
// pane on a soft gradient, a row of 32 px round buttons (↑ ↓ | actions … open, expand, close), then one white card.
// J / K or the arrow keys step through the list; Esc closes; Enter runs `onExpand` when there is one.
import { useEffect, type ReactNode } from 'react';
import { isTyping, useEscape } from '../store';
import { RI, type RIcon } from '../v4/records/icons';

export type PanelAction = { icon: RIcon; label: string; onClick: () => void };

type Props = {
  label: string; itemKey: string; position: number; total: number;
  onStep: (delta: number) => void; onClose: () => void;
  onExpand?: () => void; expandLabel?: string;
  /** Round buttons after the separator (Mercury's pencil, comment, trash, link slots). */
  actions?: PanelAction[];
  /** Round buttons before expand and close (Mercury's open-in-new slot). */
  endActions?: PanelAction[];
  children: ReactNode;
};

const Round = ({ icon, label, onClick, disabled }: PanelAction & { disabled?: boolean }) => (
  <button type="button" className="sp-btn" aria-label={label} title={label} onClick={onClick} disabled={disabled}><RI name={icon} /></button>
);

export function SidePanel({ label, itemKey, position, total, onStep, onClose, onExpand, expandLabel, actions = [], endActions = [], children }: Props) {
  useEscape(onClose);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'j' || k === 'arrowdown') { e.preventDefault(); onStep(1); }
      else if (k === 'k' || k === 'arrowup') { e.preventDefault(); onStep(-1); }
      else if (k === 'enter' && onExpand && !(e.target as HTMLElement).closest('button, a, [role="row"]')) { e.preventDefault(); onExpand(); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [onStep, onExpand]);

  return (
    <aside className="v4-sp" aria-label={label}>
      <div className="sp-tools">
        <Round icon="up" label={`Previous (K) · ${position ? `${position} of ${total}` : 'not in this list'}`} onClick={() => onStep(-1)} disabled={position <= 1} />
        <Round icon="down" label={`Next (J) · ${position ? `${position} of ${total}` : 'not in this list'}`} onClick={() => onStep(1)} disabled={position >= total} />
        {actions.length > 0 && <span className="sp-sep" />}
        {actions.map((a) => <Round key={a.label} {...a} />)}
        <span className="sp-fill" />
        {endActions.map((a) => <Round key={a.label} {...a} />)}
        {onExpand && <Round icon="expand" label={expandLabel ?? 'Open as page'} onClick={onExpand} />}
        <Round icon="x" label="Close (Esc)" onClick={onClose} />
      </div>
      <div className="sp-card" key={itemKey}>{children}</div>
    </aside>
  );
}

/** Mercury's two tabs under the amount. */
export function PanelTabs<T extends string>({ tabs, current, onPick }: { tabs: { id: T; label: string }[]; current: T; onPick: (id: T) => void }) {
  return (
    <div className="sp-tabs" role="tablist">
      {tabs.map((t) => (
        <button type="button" role="tab" key={t.id} aria-selected={t.id === current} className={t.id === current ? 'on' : ''} onClick={() => onPick(t.id)}>{t.label}</button>
      ))}
    </div>
  );
}
