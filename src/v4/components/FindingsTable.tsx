// Findings table in Mercury's transactions grid (mercury/01), drawn as the system .table: checkbox · Date · avatar +
// Vendor · Amount · Finding · Method · Reclaim's check · Details, rows at --row-table. Reclaim's words sit in Mercury's
// slots: vendor in To/From (the Risk and status tags in the "Failed" badge slot), finding type in Account, the payment
// method in Method, and the verdict tag in the Category slot.
// Track groups are Mercury's grouped rows (mercury/05). The footer counts (never sums) the list.
// GroupHeader, ListFooter and EmptyState stay as they were: Payments and Vendors import them.
import { Fragment, useEffect, useRef } from 'react';
import { TRACK_ORDER, isOpen, type Statuses } from '../data/derive';
import { TRACK_LABEL } from '../data/checks';
import { vendorById, type Finding } from '../data/sample';
import { day } from '../format';
import { Method } from '../v4/findings/method';
import { Icon } from './Icon';
import { Amount, Avatar, IconButton, Tag, vendorHue, trackHue } from './primitives';
import { StatusGlyph } from './StatusGlyph';
import { VerdictWord } from './VerdictWord';

/** riskTag: show the Risk tag on rows; off whenever a Risk group, tab or filter already says it (amendment 9). */
/** hideStatus: no status tag when the tab already says it (principle 3, m18). */
type Props = { list: Finding[]; statuses: Statuses; current: string | null; onOpen: (id: string) => void; grouped?: boolean; riskTag?: boolean; hideStatus?: boolean };

export function FindingsTable({ list, statuses, current, onOpen, grouped = true, riskTag = !grouped, hideStatus = false }: Props) {
  // The dashed "not yet confirmed" mark only appears where confirmed and unconfirmed rows mix (amendment 10).
  const mixed = list.some((f) => isOpen(statuses[f.id])) && list.some((f) => !isOpen(statuses[f.id]));
  const curRef = useRef<HTMLDivElement>(null);
  useEffect(() => { curRef.current?.scrollIntoView({ block: 'nearest' }); }, [current]);

  const groups = grouped
    ? TRACK_ORDER.map((t) => ({ name: t, rows: list.filter((f) => f.track === t) })).filter((g) => g.rows.length)
    : [{ name: '', rows: list }];

  return (
    // A table of focusable rows (M5): Tab reaches each row, Enter opens it; J/K still move the selection.
    <div className="table mf-tbl" role="table" aria-label="Findings">
      <div className="mf-tr" role="row">
        <span role="columnheader" className="c-cb" aria-label="Select"><input type="checkbox" className="check" disabled tabIndex={-1} aria-hidden="true" /></span>
        <span role="columnheader">Date<Icon name="arrowD" /></span>
        <span role="columnheader">Vendor</span>
        <span role="columnheader" className="c-amt">Amount</span>
        <span role="columnheader">Finding</span>
        <span role="columnheader">Method</span>
        <span role="columnheader">Confidence</span>
        <span role="columnheader" className="c-end">Details</span>
      </div>
      {groups.map((g) => (
        <Fragment key={g.name}>
          {g.name && (
            <div className="mf-tr mf-grp" role="row">
              <span role="rowheader" className="c-name w-medium ink-1">{TRACK_LABEL[g.name as keyof typeof TRACK_LABEL] ?? g.name}</span>
              <span role="cell" className="c-amt ink-3">{g.rows.length} {g.rows.length === 1 ? 'finding' : 'findings'}</span>
              <span role="cell" className="c-rest" />
            </div>
          )}
          {g.rows.map((f) => {
            const v = vendorById(f.vendorId);
            const st = statuses[f.id];
            const cur = f.id === current;
            return (
              <div key={f.id} ref={cur ? curRef : undefined} role="row" aria-current={cur || undefined} tabIndex={0}
                aria-label={`${v.name}, ${f.type}`} className={`mf-tr ${cur ? 'on' : ''}`} onClick={() => onOpen(f.id)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onOpen(f.id); } }}>
                <span role="cell" className="c-cb"><input type="checkbox" className="check" disabled tabIndex={-1} aria-hidden="true" /></span>
                <span role="cell">{day(f.date)}</span>
                <span role="cell" className="c-who"><Avatar initials={v.initials} hue={vendorHue(v.id)} /><span className="nm ink-1">{v.name}</span>
                  {f.risk && riskTag && <Tag tone="risk">Risk</Tag>}
                  {!hideStatus && <StatusGlyph status={st} />}</span>
                <span role="cell" className="c-amt ink-1"><Amount cents={f.amount} currency={f.currency} /></span>
                <span role="cell"><span className={`nm hue-${trackHue(f)}`}><span className="dot" />{f.type}</span></span>
                <span role="cell"><Method f={f} /></span>
                <span role="cell"><VerdictWord word={f.verdict.word} unconfirmed={mixed && isOpen(st)} /></span>
                <span role="cell" className="c-end">
                  <IconButton icon="chevR" label={`Open ${v.name}`} tabIndex={-1}
                    onClick={(e) => { e.stopPropagation(); onOpen(f.id); }} />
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
