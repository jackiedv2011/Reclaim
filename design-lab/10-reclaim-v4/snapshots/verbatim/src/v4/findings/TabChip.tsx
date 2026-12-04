// The D2 tabs in Mercury 01's "Saved views" chip: a bookmark chip naming the current tab and its count ("To review · 8 ⌄")
// that opens a menu of the six tabs. In the menu: arrows move, Enter follows, 1–6 pick directly, Esc closes.
import { useEffect, useRef, useState } from 'react';
import type { TabDef } from '../../components/PageTitle';
import { navigate, useEscape } from '../../store';
import { MIcon } from './MIcon';

export function TabChip({ tabs, current }: { tabs: TabDef[]; current: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const cur = tabs.find((t) => t.id === current) ?? tabs[0];
  useEscape(() => setOpen(false), open);
  useEffect(() => {
    if (!open) return;
    ref.current?.querySelector<HTMLAnchorElement>('.menu a[aria-current]')?.focus();
    const away = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [open]);
  const onKey = (e: React.KeyboardEvent) => {
    if (!open) return;
    const items = [...(ref.current?.querySelectorAll<HTMLAnchorElement>('.menu a') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === 'ArrowDown') { items[(i + 1) % items.length]?.focus(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { items[(i - 1 + items.length) % items.length]?.focus(); e.preventDefault(); }
    if (e.key === 'Escape') { setOpen(false); e.preventDefault(); }
    const n = Number(e.key);
    if (n >= 1 && n <= tabs.length) { navigate(tabs[n - 1].href); setOpen(false); }
    e.stopPropagation(); // triage keys stay quiet while the menu has focus
  };
  return (
    <div className="menu-anchor" ref={ref} onKeyDown={onKey}>
      <button type="button" className="mf-chip" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <MIcon name="bm" />{cur.label}{!!cur.count && <span className="ct">· {cur.count}</span>}<MIcon name="chev" className="cv" />
      </button>
      {open && (
        <div className="menu down mf-tabmenu" role="menu" aria-label="Findings tabs">
          {tabs.map((t, i) => (
            <a role="menuitem" key={t.id} href={t.href} aria-current={t.id === cur.id ? 'page' : undefined} onClick={() => setOpen(false)}>
              <span className="tl">{t.label}</span>
              {!!t.count && <span className="ct">{t.count}</span>}
              {t.id === cur.id ? <MIcon name="check" className="ck" /> : <span className="kn">{i + 1}</span>}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
