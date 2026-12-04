// A toolbar filter chip (system .chip) that opens a level-2 menu of options. Set: the chip turns on and names the value;
// its × clears it. The set chip is a label holding two buttons, since a button can't hold the × button.
import { useEffect, useRef, useState } from 'react';
import { useEscape } from '../store';
import { Icon } from './Icon';
import { Chip } from './primitives';

type Props = { label: string; value?: string; options: { id: string; label: string }[]; onPick: (id: string | undefined) => void };

export function ChipMenu({ label, value, options, onPick }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEscape(() => setOpen(false), open);
  useEffect(() => {
    if (!open) return;
    ref.current?.querySelector<HTMLButtonElement>('.menu button')?.focus();
    const away = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [open]);
  const pick = (id: string | undefined) => { onPick(id); setOpen(false); };
  const onKey = (e: React.KeyboardEvent) => {
    const items = [...(ref.current?.querySelectorAll<HTMLButtonElement>('.menu button') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') { items[(i + 1) % items.length]?.focus(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { items[(i - 1 + items.length) % items.length]?.focus(); e.preventDefault(); }
    if (e.key === 'Escape') { setOpen(false); e.preventDefault(); }
    e.stopPropagation(); // triage keys stay quiet while the menu has focus
  };
  const toggle = { 'aria-haspopup': 'menu' as const, 'aria-expanded': open, onClick: () => setOpen(!open) };

  return (
    <div className="menu-anchor" ref={ref} onKeyDown={onKey}>
      {value ? (
        <label className="chip on chip-set">
          <button type="button" className="chip-main" {...toggle}>{label}: {value}</button>
          <button type="button" className="chip-x" aria-label={`Clear ${label}`} onClick={() => pick(undefined)}><Icon name="x" /></button>
        </label>
      ) : <Chip {...toggle}>{label}</Chip>}
      {open && (
        <div className="menu down" role="menu">
          {options.map((o) => (
            <button type="button" role="menuitem" key={o.id} onClick={() => pick(o.id)}>
              {o.label}
              {o.label === value && <Icon name="check" className="kn" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
