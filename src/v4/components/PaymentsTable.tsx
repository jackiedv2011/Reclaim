// Payments ledger, laid out as Mercury 03's Books table: a bordered box with column rules, a row number in the first
// cell, the account cell with its logo (here the vendor avatar), the ledger-account cell with its chip (here the
// finding that uses the payment, as a tag), amount right-aligned, a chevron. Drawn as the system `.table` at the
// ledger's --row-dense. `wide` (no panel open) adds Method, Bill and QuickBooks id columns.
import { useEffect, useRef } from 'react';
import { findingsForPayment } from '../data/vendors-extra';
import { vendorById, type Payment } from '../data/sample';
import { Icon } from './Icon';
import { Amount, Avatar, Tag, vendorHue } from './primitives';

type Props = { list: Payment[]; current: string | null; onOpen: (id: string) => void; showVendor?: boolean; wide?: boolean; first?: number };

/** '2026-11-13' -> '11/13/2026', Mercury's ledger date. */
const mdy = (iso: string) => `${iso.slice(5, 7)}/${iso.slice(8, 10)}/${iso.slice(0, 4)}`;

export function PaymentsTable({ list, current, onOpen, showVendor = true, wide = false, first = 1 }: Props) {
  const curRef = useRef<HTMLDivElement>(null);
  useEffect(() => { curRef.current?.scrollIntoView({ block: 'nearest' }); }, [current]);
  return (
    <div className={`table dense rec-ledger ${wide ? 'wide' : ''} ${showVendor ? '' : 'no-vendor'}`} role="grid" aria-label="Payments">
      <div className="rec-lr" role="row">
        <span role="columnheader" className="c-n"><i className="rec-check" /></span>
        <span role="columnheader">Date<Icon name="sort" /></span>
        {showVendor && <span role="columnheader">Vendor<Icon name="sort" /></span>}
        <span role="columnheader" className="c-info">Finding<Icon name="info" /></span>
        <span role="columnheader" className="r">Amount<Icon name="sort" /></span>
        {wide && <><span role="columnheader">Method</span><span role="columnheader">Bill</span><span role="columnheader">QuickBooks id</span></>}
        <span role="columnheader" />
      </div>
      {list.map((p, i) => {
        const fs = findingsForPayment(p.id);
        const cur = p.id === current;
        const v = vendorById(p.vendorId);
        return (
          <div key={p.id} ref={cur ? curRef : undefined} role="row" tabIndex={0} aria-selected={cur}
            className="rec-lr" onClick={() => onOpen(p.id)}
            onKeyDown={(e) => { if (e.key === 'Enter') onOpen(p.id); }}>
            <span role="cell" className="c-n t-label ink-3">{first + i}</span>
            <span role="cell" className="num">{mdy(p.date)}</span>
            {showVendor && <span role="cell"><Avatar initials={v.initials} hue={vendorHue(v.id)} /><span className="ell">{v.name}</span></span>}
            <span role="cell">
              {fs[0] && <Tag tone={fs[0].risk ? 'risk' : 'neutral'}>{fs[0].type}{fs.length > 1 && <>&nbsp;+{fs.length - 1}</>}</Tag>}
            </span>
            <span role="cell" className="r"><Amount cents={p.amount} currency={p.currency} /></span>
            {wide && <><span role="cell">{p.method}</span><span role="cell" className="t-mono">{p.bill}</span><span role="cell" className="t-mono">{p.id}</span></>}
            <span role="cell" className="c-go ink-3"><Icon name="chevR" /></span>
          </div>
        );
      })}
    </div>
  );
}
