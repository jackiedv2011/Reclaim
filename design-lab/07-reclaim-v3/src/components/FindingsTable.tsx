// Findings table: 44 px rows, 36 px header, track group bands, full-bleed rules, "Check result" verdict column,
// D2 status as glyph + word, and a footer that counts (never sums) the list.
import { Fragment, useEffect, useRef } from 'react';
import { TRACK_ORDER, isOpen, type Statuses } from '../data/derive';
import { vendorById, type Finding } from '../data/sample';
import { day } from '../format';
import { StatusGlyph } from './StatusGlyph';
import { VerdictWord } from './VerdictWord';
import { Amount, Monogram, Tag } from './primitives';

/** riskTag: show the Risk tag on rows; off whenever a Risk group, tab or filter already says it (amendment 9). */
/** hideStatus: drop the Status column when the tab already says it (principle 3, m18). */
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
    <div className={`tbl ${hideStatus ? 'no-status' : ''}`} role="table" aria-label="Findings">
      <div className="th" role="row">
        <span role="columnheader" /><span role="columnheader">Vendor</span><span role="columnheader">Finding</span>
        <span role="columnheader" className="r">Amount</span><span role="columnheader">Reclaim’s check</span>
        {!hideStatus && <span role="columnheader">Status</span>}<span role="columnheader" className="r">Date</span>
      </div>
      {groups.map((g) => (
        <Fragment key={g.name}>
          {g.name && <GroupHeader name={g.name} count={g.rows.length} />}
          {g.rows.map((f) => {
            const v = vendorById(f.vendorId);
            const st = statuses[f.id];
            const cur = f.id === current;
            return (
              <div key={f.id} ref={cur ? curRef : undefined} role="row" aria-current={cur || undefined} tabIndex={0}
                aria-label={`${v.name}, ${f.type}`} className={`tr ${cur ? 'cur' : ''}`} onClick={() => onOpen(f.id)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onOpen(f.id); } }}>
                <span role="cell" className="c-mono"><Monogram initials={v.initials} /><span className="hover-check" aria-hidden="true" /></span>
                <span role="cell">{v.name}</span>
                <span role="cell" className="ink2">{f.type}{f.risk && riskTag && <Tag tone="risk">Risk</Tag>}</span>
                <span role="cell" className="r"><Amount cents={f.amount} /></span>
                <span role="cell"><VerdictWord word={f.verdict.word} unconfirmed={mixed && isOpen(st)} /></span>
                {!hideStatus && <span role="cell"><StatusGlyph status={st} /></span>}
                <span role="cell" className="r ink3 meta">{day(f.date)}</span>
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
