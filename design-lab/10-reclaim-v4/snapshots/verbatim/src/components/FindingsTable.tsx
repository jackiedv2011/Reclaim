// Findings table in Mercury's transactions grid (mercury/01): checkbox · Date · logo + To/From · Amount · Account ·
// Method · Category · Attachment, 50 px rows, 41 px header. Reclaim's words sit in Mercury's slots: vendor in To/From
// (Risk and the D2 status in the "Failed" badge slot), finding type in Account, the payment method in Method, and the
// verdict word in the AI category chip.
// Track groups are Mercury's grouped rows (mercury/05). The footer counts (never sums) the list.
// GroupHeader, ListFooter and EmptyState stay as they were: Recoveries, Payments and Vendors import them.
import { Fragment, useEffect, useRef } from 'react';
import { TRACK_ORDER, isOpen, type Statuses } from '../data/derive';
import { vendorById, type Finding } from '../data/sample';
import { day } from '../format';
import { Fig } from '../v4/findings/Fig';
import { MIcon } from '../v4/findings/MIcon';
import { Method } from '../v4/findings/method';
import { VerdictWord } from './VerdictWord';

/** riskTag: show the Risk badge on rows; off whenever a Risk group, tab or filter already says it (amendment 9). */
/** hideStatus: no status badge when the tab already says it (principle 3, m18). */
type Props = { list: Finding[]; statuses: Statuses; current: string | null; onOpen: (id: string) => void; grouped?: boolean; riskTag?: boolean; hideStatus?: boolean };

export function FindingsTable({ list, statuses, current, onOpen, grouped = true, riskTag = !grouped, hideStatus = false }: Props) {
  // The dashed "not yet confirmed" mark only appears where confirmed and unconfirmed rows mix (amendment 10).
  const mixed = list.some((f) => isOpen(statuses[f.id])) && list.some((f) => !isOpen(statuses[f.id]));
  const curRef = useRef<HTMLDivElement>(null);
  useEffect(() => curRef.current?.scrollIntoView({ block: 'nearest' }), [current]);

  const groups = grouped
    ? TRACK_ORDER.map((t) => ({ name: t, rows: list.filter((f) => f.track === t) })).filter((g) => g.rows.length)
    : [{ name: '', rows: list }];

  return (
    // A table of focusable rows (M5): Tab reaches each row, Enter opens it; J/K still move the selection.
    <div className="mf-tbl" role="table" aria-label="Findings">
      <div className="mf-thead" role="row">
        <span className="mf-cb" aria-hidden="true" />
        <span role="columnheader" className="c-date">Date<MIcon name="down" className="sort" /></span>
        <span role="columnheader" className="c-who">Vendor</span>
        <span role="columnheader" className="c-amt">Amount</span>
        <span role="columnheader" className="c-acct">Finding</span>
        <span role="columnheader" className="c-meth">Method</span>
        <span role="columnheader" className="c-cat">Reclaim’s check</span>
        <span role="columnheader" className="c-att">Details</span>
      </div>
      {groups.map((g) => (
        <Fragment key={g.name}>
          {g.name && (
            <div className="mf-grp" role="row">
              <span role="rowheader" className="c-who">{g.name}</span>
              <span role="cell" className="c-amt">{g.rows.length} {g.rows.length === 1 ? 'finding' : 'findings'}</span>
            </div>
          )}
          {g.rows.map((f) => {
            const v = vendorById(f.vendorId);
            const st = statuses[f.id];
            const cur = f.id === current;
            return (
              <div key={f.id} ref={cur ? curRef : undefined} role="row" aria-current={cur || undefined} tabIndex={0}
                aria-label={`${v.name}, ${f.type}`} className={`mf-row ${cur ? 'sel' : ''}`} onClick={() => onOpen(f.id)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onOpen(f.id); } }}>
                <span className="mf-cb" aria-hidden="true" />
                <span role="cell" className="c-date">{day(f.date)}</span>
                <span role="cell" className="c-logo"><span className="mf-logo" aria-hidden="true">{v.initials}</span></span>
                <span role="cell" className="c-who"><span className="nm">{v.name}</span>{f.risk && riskTag && <span className="mf-badge">Risk</span>}
                  {!hideStatus && <span className="mf-badge st">{st}</span>}</span>
                <span role="cell" className="c-amt"><Fig cents={f.amount} /></span>
                <span role="cell" className="c-acct">{f.type}</span>
                <span role="cell" className="c-meth"><Method f={f} /></span>
                <span role="cell" className="c-cat">
                  <span className="mf-ai"><MIcon name="spark" /><VerdictWord word={f.verdict.word} unconfirmed={mixed && isOpen(st)} /><MIcon name="chev" className="cv" /></span>
                </span>
                <span role="cell" className="c-att">
                  <button type="button" className="mf-plus" tabIndex={-1} aria-label={`Open ${v.name}`}
                    onClick={(e) => { e.stopPropagation(); onOpen(f.id); }}><MIcon name="chevR" /></button>
                </span>
              </div>
            );
          })}
        </Fragment>
      ))}
    </div>
  );
}

/** A group band labels the rows below it. It does not collapse, so it carries no chevron (m15). */
export const GroupHeader = ({ name, count }: { name: string; count: number }) => (
  <div className="grp" role="row">
    <span role="rowheader">{name} <span className="ct">{count}</span></span>
  </div>
);

export const ListFooter = ({ children }: { children: React.ReactNode }) => <div className="lfoot">{children}</div>;

export const EmptyState = ({ children }: { children: React.ReactNode }) => <div className="empty">{children}</div>;
