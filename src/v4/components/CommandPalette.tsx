// ⌘K palette, copied from Mercury 41 (800 wide, 48 input row with the AI shortcut on the right, 44 rows, keycap footer):
// the live findings, recoveries, vendors, payments and pages; the last row hands the query to Ask Reclaim.
import { useMemo, useState } from 'react';
import { findings, payments, vendors, type Cents, type Recovery } from '../data/sample';
import { day } from '../format';
import { navigate, useEscape, useStore } from '../store';
import { Icon } from './Icon';
import { Amount } from './primitives';
import { PAGES } from './Sidebar';

export type Result = { group: string; label: string; href?: string; cents?: Cents; currency?: string; date?: string; meta?: string };

/** What the palette lists for a query, from the live bindings: findings (a finding in recovery is listed as its
 *  recovery), then recoveries, vendors and payments while typing, then pages. Empty query: a few findings and every page. */
export function paletteResults(query: string, recoveries: Recovery[]): Result[] {
  const t = query.trim().toLowerCase();
  const has = (...s: (string | undefined)[]) => !t || s.some((x) => x?.toLowerCase().includes(t));
  const vendorName = (id: string) => vendors.find((v) => v.id === id)?.name ?? '';
  const out: Result[] = [];
  const take = (group: string, list: Omit<Result, 'group'>[], n: number) => out.push(...list.slice(0, n).map((i) => ({ ...i, group })));
  const inRecovery = new Set(recoveries.map((r) => r.findingId));
  take('Findings', findings.filter((f) => !inRecovery.has(f.id) && has(vendorName(f.vendorId), f.type, f.id)).map((f) => ({
    label: `${vendorName(f.vendorId)} · ${f.type}`, cents: f.amount, currency: f.currency, href: `#/findings?open=${f.id}`,
  })), t ? 4 : 3);
  if (t) {
    take('Recoveries', recoveries.filter((r) => has(vendorName(r.vendorId), r.title)).map((r) => ({
      label: `${vendorName(r.vendorId)} · ${r.title}`, cents: r.requested, currency: r.currency, href: `#/recoveries/${r.id}`,
    })), 3);
    take('Vendors', vendors.filter((v) => has(v.name)).map((v) => ({
      label: v.name, meta: `${v.payments} ${v.payments === 1 ? 'payment' : 'payments'}`, href: `#/vendors/${v.id}`,
    })), 3);
    take('Payments', payments.filter((p) => has(p.bill, p.id, vendorName(p.vendorId), p.method)).map((p) => ({
      label: `${vendorName(p.vendorId)} · ${p.bill}`, date: p.date, cents: p.amount, currency: p.currency, href: `#/payments?open=${encodeURIComponent(p.id)}`,
    })), 4);
  }
  take('Pages', PAGES.filter((n) => has(n.label)).map((n) => ({ label: n.label, href: `#/${n.id}` })), t ? 3 : PAGES.length);
  if (t) out.push({ group: 'Ask', label: `Ask Reclaim about “${query.trim()}”…` });
  return out;
}

export function CommandPalette({ leaving = false }: { leaving?: boolean }) {
  const { setPalette, openAsk, recoveries } = useStore();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const close = () => setPalette(false);
  useEscape(close);

  const items = useMemo(() => paletteResults(q, recoveries), [q, recoveries]);
  const run = (it: Result) => {
    if (it.href) navigate(it.href);
    else openAsk({ question: q.trim() });
    close();
  };

  const cur = Math.min(sel, items.length - 1);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { setSel((cur + 1) % items.length); e.preventDefault(); }
    if (e.key === 'ArrowUp') { setSel((cur - 1 + items.length) % items.length); e.preventDefault(); }
    if (e.key === 'Enter' && items[cur]) run(items[cur]);
  };

  return (
    <div className={`palette-layer ${leaving ? 'leaving' : ''}`} onMouseDown={close}>
      <div className="palette" role="dialog" aria-label="Search" onMouseDown={(e) => e.stopPropagation()}>
        <div className="palette-in">
          <Icon name="search" />
          <input autoFocus placeholder="Search payments, vendors, findings and pages" value={q}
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
                onMouseEnter={() => setSel(i)} onClick={() => run(it)}>
                <span className="lb">{it.label}</span>
                {(it.meta || it.date || it.cents !== undefined) && (
                  <span className="mt">{it.meta}{it.date && `${day(it.date)} · `}{it.cents !== undefined && it.currency && <Amount cents={it.cents} currency={it.currency} />}</span>
                )}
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
