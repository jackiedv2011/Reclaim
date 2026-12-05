// ⌘K palette, copied from Mercury 41 (800 wide, 48 input row with the AI shortcut on the right, 44 rows, keycap footer):
// payments, vendors, findings and pages; the last row hands the query to Ask Reclaim.
import { useMemo, useState, type ReactNode } from 'react';
import { findings, payments, vendorById, vendors } from '../data/sample';
import { day } from '../format';
import { navigate, useEscape, useStore } from '../store';
import { Icon } from './Icon';
import { Amount } from './primitives';
import { NAV } from './Sidebar';

type Item = { group: string; label: string; meta?: ReactNode; run: () => void };

export function CommandPalette({ leaving = false }: { leaving?: boolean }) {
  const { setPalette, openAsk, recoveries } = useStore();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const close = () => setPalette(false);
  useEscape(close);

  const items = useMemo<Item[]>(() => {
    const t = q.trim().toLowerCase();
    const has = (...s: string[]) => !t || s.some((x) => x.toLowerCase().includes(t));
    const go = (h: string) => () => { navigate(h); close(); };
    const out: Item[] = [];
    const take = (group: string, list: Item[], n: number) => out.push(...list.slice(0, n).map((i) => ({ ...i, group })));
    // A finding that became a recovery is listed as the recovery (m17).
    const inRecovery = new Set(recoveries.map((r) => r.findingId));
    take('Findings', findings.filter((f) => !inRecovery.has(f.id) && has(vendorById(f.vendorId).name, f.type)).map((f) => ({
      group: '', label: `${vendorById(f.vendorId).name} · ${f.type}`, meta: <Amount cents={f.amount} />, run: go(`#/findings?open=${f.id}`),
    })), t ? 4 : 3);
    if (t) take('Recoveries', recoveries.filter((r) => has(vendorById(r.vendorId).name, r.title)).map((r) => ({
      group: '', label: `${vendorById(r.vendorId).name} · ${r.title}`, meta: <Amount cents={r.requested} />, run: go(`#/recoveries/${r.id}`),
    })), 3);
    if (t) {
      take('Vendors', vendors.filter((v) => has(v.name)).map((v) => ({ group: '', label: v.name, meta: `${v.payments} payments`, run: go(`#/vendors/${v.id}`) })), 3);
      take('Payments', payments.filter((p) => has(p.bill, vendorById(p.vendorId).name, p.method)).map((p) => ({
        group: '', label: `${vendorById(p.vendorId).name} · ${p.bill}`, meta: <>{day(p.date)} · <Amount cents={p.amount} /></>, run: go('#/payments'),
      })), 4);
    }
    take('Pages', NAV.filter((n) => has(n.label)).map((n) => ({ group: '', label: n.label, run: go(`#/${n.id}`) })), t ? 3 : 7);
    if (t) out.push({ group: 'Ask', label: `Ask Reclaim about “${q.trim()}”…`, run: () => { openAsk({ question: q.trim() }); close(); } });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, recoveries]);

  const cur = Math.min(sel, items.length - 1);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { setSel((cur + 1) % items.length); e.preventDefault(); }
    if (e.key === 'ArrowUp') { setSel((cur - 1 + items.length) % items.length); e.preventDefault(); }
    if (e.key === 'Enter') items[cur]?.run();
  };

  return (
    <div className={`palette-layer ${leaving ? 'leaving' : ''}`} onMouseDown={close}>
      <div className="palette" role="dialog" aria-label="Search" onMouseDown={(e) => e.stopPropagation()}>
        <div className="palette-in">
          <Icon name="search" />
          <input autoFocus placeholder="Search payments, vendors and findings" value={q}
            onChange={(e) => { setQ(e.target.value); setSel(0); }} onKeyDown={onKey} />
          <button type="button" className="palette-ai" onClick={() => { openAsk(q.trim() ? { question: q.trim() } : {}); close(); }}>
            Ask Reclaim <span className="palette-ai-i"><Icon name="ask" /></span>
          </button>
        </div>
        <ul className="palette-list" role="listbox">
          {items.map((it, i) => (
            <li key={i}>
              {(i === 0 || items[i - 1].group !== it.group) && <p className="palette-group">{it.group}</p>}
              <button type="button" role="option" aria-selected={i === cur} className={`palette-row ${i === cur ? 'on' : ''}`}
                onMouseEnter={() => setSel(i)} onClick={it.run}>
                <span className="lb">{it.label}</span>
                {it.meta && <span className="mt">{it.meta}</span>}
                <Icon name="chev" />
              </button>
            </li>
          ))}
        </ul>
        <p className="palette-foot">
          <span className="pk">↑</span><span className="pk">↓</span> Navigate
          <span className="pk gap">↵</span> Open page
          <span className="pk gap">esc</span> Close
        </p>
      </div>
    </div>
  );
}
