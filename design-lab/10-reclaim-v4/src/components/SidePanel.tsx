// Record side panel for payments and vendor previews, laid out as Mercury 03 (Books › Transactions): a 584 px pane
// docked right whose header row holds ↑ ↓, the title, the actions, then open, expand and close. Drawn as the system
// `.panel` (SYSTEM.md §11). `v4-sp` stays as a hook: shell.css hides the Ask button while a record panel is open.
// J / K or the arrow keys step through the list; Esc closes; Enter runs `onExpand` when there is one.
import { useEffect, type ReactNode } from 'react';
import { isTyping, useEscape } from '../store';
import type { IconName } from './Icon';
import { IconButton, Tabs } from './primitives';

export type PanelAction = { icon: IconName; label: string; onClick: () => void };

type Props = {
  label: string; itemKey: string; position: number; total: number;
  onStep: (delta: number) => void; onClose: () => void;
  onExpand?: () => void; expandLabel?: string;
  /** Icon buttons after the title (Mercury's pencil, comment, trash, link slots). */
  actions?: PanelAction[];
  /** Icon buttons before expand and close (Mercury's open-in-new slot). */
  endActions?: PanelAction[];
  children: ReactNode;
};

const Btn = ({ icon, label, onClick, disabled }: PanelAction & { disabled?: boolean }) => (
  <IconButton icon={icon} label={label} onClick={onClick} disabled={disabled} />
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

  const where = position ? `${position} of ${total}` : 'not in this list';
  return (
    <aside className="panel v4-sp rec-panel" aria-label={label}>
      <div className="panel-head">
        <Btn icon="chevU" label={`Previous (K) · ${where}`} onClick={() => onStep(-1)} disabled={position <= 1} />
        <Btn icon="chevD" label={`Next (J) · ${where}`} onClick={() => onStep(1)} disabled={position >= total} />
        <span className="panel-title">{label}</span>
        {actions.map((a) => <Btn key={a.label} {...a} />)}
        {endActions.map((a) => <Btn key={a.label} {...a} />)}
        {onExpand && <Btn icon="expand" label={expandLabel ?? 'Open as page'} onClick={onExpand} />}
        <Btn icon="x" label="Close (Esc)" onClick={onClose} />
      </div>
      <div className="panel-body" key={itemKey}>{children}</div>
    </aside>
  );
}

/** The two tabs under the amount: system pill tabs. */
export function PanelTabs<T extends string>({ tabs, current, onPick }: { tabs: { id: T; label: string; count?: number }[]; current: T; onPick: (id: T) => void }) {
  return <Tabs className="rec-ptabs" items={tabs} current={current} onSelect={(id) => onPick(id as T)} />;
}
