// Payments ledger, copied from Mercury 03's Books table: a bordered box with column rules, 35 px header, 36 px rows,
// a row number in the first cell, the account cell with its 16 px logo (here the vendor monogram), the ledger-account
// cell with its dashed "Uncategorized" chip (here the finding that uses the payment), amount right-aligned, a chevron.
// `wide` (no panel open) adds Method, Bill and QuickBooks id columns that Mercury's split view has no room for.
import { useEffect, useRef } from 'react';
import { findingsForPayment } from '../data/vendors-extra';
import { vendorById, type Payment } from '../data/sample';
import { RI } from '../v4/records/icons';
import { Amount, Monogram } from './primitives';

type Props = { list: Payment[]; current: string | null; onOpen: (id: string) => void; showVendor?: boolean; wide?: boolean; first?: number };

/** '2026-11-13' -> '11/13/2026', Mercury's ledger date. */
const mdy = (iso: string) => `${iso.slice(5, 7)}/${iso.slice(8, 10)}/${iso.slice(0, 4)}`;

export function PaymentsTable({ list, current, onOpen, showVendor = true, wide = false, first = 1 }: Props) {
  const curRef = useRef<HTMLDivElement>(null);
  useEffect(() => curRef.current?.scrollIntoView({ block: 'nearest' }), [current]);
  return (
    <div className={`m-ledger ${wide ? 'wide' : ''} ${showVendor ? '' : 'no-vendor'}`} role="grid" aria-label="Payments">
      <div className="ml-r ml-h" role="row">
        <span className="c-n"><i className="m-check" /></span>
        <span>Date<RI name="sort" /></span>
        {showVendor && <span>Vendor<RI name="sort" /></span>}
        <span className="c-info">Finding<RI name="info" /></span>
        <span className="r">Amount<RI name="sort" /></span>
        {wide && <><span>Method</span><span>Bill</span><span>QuickBooks id</span></>}
        <span />
      </div>
      {list.map((p, i) => {
        const fs = findingsForPayment(p.id);
        const cur = p.id === current;
        const v = vendorById(p.vendorId);
        return (
          <div key={p.id} ref={cur ? curRef : undefined} role="row" tabIndex={0} aria-selected={cur}
            className={`ml-r ${cur ? 'cur' : ''}`} onClick={() => onOpen(p.id)}
            onKeyDown={(e) => { if (e.key === 'Enter') onOpen(p.id); }}>
            <span className="c-n">{first + i}</span>
            <span className="c-d">{mdy(p.date)}</span>
            {showVendor && <span className="c-v"><Monogram initials={v.initials} /><span className="ell">{v.name}</span></span>}
            <span>
              {fs[0] && <span className={`m-dash ${fs[0].risk ? 'risk-words' : ''}`}>
                <span className="ell">{fs[0].type}</span>{fs.length > 1 && <span className="muted">+{fs.length - 1}</span>}
              </span>}
            </span>
            <span className="r"><Amount cents={p.amount} /></span>
            {wide && <><span className="ink2">{p.method}</span><span className="ink2">{p.bill}</span><span className="m-txn">{p.id}</span></>}
            <span className="c-go"><RI name="chevR" /></span>
          </div>
        );
      })}
    </div>
  );
}
