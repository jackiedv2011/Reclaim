// Dense payments ledger (36 px rows): date · vendor · amount (beside the vendor, tabular, full cents) · method · bill ·
// finding · QuickBooks id in Geist Mono. Ordinary payments carry nothing in the Finding column (principle 3);
// a payment a finding uses names the finding in words, risk ink only for a changed bank account.
import { useEffect, useRef } from 'react';
import { findingsForPayment } from '../data/vendors-extra';
import { vendorById, type Payment } from '../data/sample';
import { day } from '../format';
import { Amount } from './primitives';

type Props = { list: Payment[]; current: string | null; onOpen: (id: string) => void; showVendor?: boolean };

export function PaymentsTable({ list, current, onOpen, showVendor = true }: Props) {
  const curRef = useRef<HTMLDivElement>(null);
  useEffect(() => curRef.current?.scrollIntoView({ block: 'nearest' }), [current]);
  return (
    <div className={`tbl ledger ${showVendor ? '' : 'no-vendor'}`} role="grid" aria-label="Payments">
      <div className="th" role="row">
        <span>Date</span>{showVendor && <span>Vendor</span>}<span className="r">Amount</span><span className="c-method">Method</span><span>Bill</span>
        <span>Finding</span><span className="r">QuickBooks id</span>
      </div>
      {list.map((p) => {
        const fs = findingsForPayment(p.id);
        const cur = p.id === current;
        return (
          <div key={p.id} ref={cur ? curRef : undefined} role="row" tabIndex={0} aria-selected={cur}
            className={`tr ${cur ? 'cur' : ''}`} onClick={() => onOpen(p.id)}
            onKeyDown={(e) => { if (e.key === 'Enter') onOpen(p.id); }}>
            <span className="ink2">{day(p.date)}</span>
            {showVendor && <span>{vendorById(p.vendorId).name}</span>}
            <span className="r"><Amount cents={p.amount} /></span>
            <span className="ink2 c-method">{p.method}</span>
            <span className="ink2">{p.bill}</span>
            <span className={fs[0]?.risk ? 'risk-words' : 'ink2'}>
              {fs[0]?.type}{fs.length > 1 && <span className="ink3">&nbsp;· {fs.length - 1} more</span>}
            </span>
            <span className="r txn">{p.id}</span>
          </div>
        );
      })}
    </div>
  );
}
