// Vendor quick preview in the Mercury 03 panel: answers "who is this?" without leaving the list. The name sits in the
// amount slot with its category chip, facts in Mercury's two-column grid, what is open in the "Line items" table, and
// the bank account and contact in the bordered metadata card. Expand (or Enter) opens the full profile.
import { useState } from 'react';
import { openFindings, recoveryFigure, vendorBank, vendorPayments, vendorRecoveries } from '../data/vendors-extra';
import { vendorById, type Recovery, type Vendor } from '../data/sample';
import { day } from '../format';
import { navigate, useStore } from '../store';
import { RI } from '../v4/records/icons';
import { Fact } from './PaymentPanel';
import { Amount } from './primitives';
import { PanelTabs, SidePanel } from './SidePanel';
import { StatusGlyph } from './StatusGlyph';

type Props = { id: string; list: Vendor[]; onMove: (id: string) => void; onClose: () => void };

export function VendorPreview({ id, list, onMove, onClose }: Props) {
  const { statuses, openAsk } = useStore();
  const [tab, setTab] = useState<'vendor' | 'payments'>('vendor');
  const v = vendorById(id);
  const pos = list.findIndex((x) => x.id === id) + 1;
  const step = (d: number) => { const next = list[pos - 1 + d]; if (pos && next) onMove(next.id); };
  const profile = () => navigate(`#/vendors/${id}`);
  const fs = openFindings(id, (fid) => statuses[fid]);
  const rs = vendorRecoveries(id);
  const bank = vendorBank[id];
  const ps = vendorPayments(id);
  const recent = ps[0];

  return (
    <SidePanel
      label="Vendor" itemKey={id} position={pos} total={list.length} onStep={step} onClose={onClose}
      onExpand={profile} expandLabel="Open profile (Enter)"
      actions={[{ icon: 'chat', label: `Ask about ${v.short}`, onClick: () => openAsk({ scopeVendorId: id }) }]}
    >
      <p className="sp-eyebrow"><RI name="bank" />Vendor</p>
      <p className="sp-name"><span>{v.name}</span><span className="sp-chip">{v.category}</span></p>
      <PanelTabs tabs={[{ id: 'vendor', label: 'Vendor' }, { id: 'payments', label: 'Latest payments' }]} current={tab} onPick={setTab} />

      {tab === 'vendor' ? (
        <>
          <div className="sp-facts">
            <Fact l="Paid this year"><Amount cents={v.paidThisYear} /></Fact>
            <Fact l="Payments">{v.payments} for {v.bills} bills</Fact>
            <Fact l="Last paid">{recent ? `${day(recent.date)} · ${recent.method}` : day(v.lastPaid)}</Fact>
            <Fact l="Terms">{v.terms}</Fact>
            {v.discountTaken && <Fact l="Discount" wide>Taken on {v.discountTaken}</Fact>}
          </div>

          <p className="sp-label">Open</p>
          <div className="sp-items" role="table" aria-label="Open with this vendor">
            <div className="sp-ir sp-ih" role="row"><span>Item</span><span className="r">Amount</span><span>Status</span></div>
            {fs.map((f) => (
              <a className="sp-ir" role="row" key={f.id} href={`#/findings?tab=all&open=${f.id}`}>
                <span className={f.risk ? 'risk-words' : ''}>{f.type}</span>
                <span className="r"><Amount cents={f.amount} /></span>
                <span><StatusGlyph status={statuses[f.id]} /></span>
              </a>
            ))}
            {rs.map((r) => (
              <a className="sp-ir" role="row" key={r.id} href={`#/recoveries/${r.id}`}>
                <span className="ell">{r.title}<span className="muted">&nbsp;· {recoveryFigure(r).name}</span></span>
                <span className="r"><span className={recoveryFigure(r).returned ? 'returned-words' : ''}><Amount cents={recoveryFigure(r).amount} /></span></span>
                <span><StatusGlyph status={r.status} /></span>
              </a>
            ))}
            {fs.length + rs.length === 0 && <div className="sp-ir" role="row"><span className="muted">No findings or recoveries with {v.short}</span><span /><span /></div>}
          </div>

          <div className="sp-meta">
            <div className="sp-meta-h"><span>Bank account and contact</span><RI name="info" /></div>
            <div className="sp-meta-b">
              <Fact l="Bank account"><span className={bank.change ? 'risk-words' : ''}>{bank.account}</span></Fact>
              <Fact l={bank.change ? 'Changed' : 'On file since'}>
                <span className={bank.change ? 'risk-words' : ''}>{bank.change ? `${day(bank.change.on)}, was ${bank.change.from}` : bank.since}</span>
              </Fact>
              <Fact l="Contact">{v.contact.name}, {v.contact.role}</Fact>
              <Fact l="Email"><span className="ell">{v.contact.email}</span></Fact>
            </div>
          </div>
        </>
      ) : (
        <div className="sp-items sp-pay" role="table" aria-label="Latest payments">
          <div className="sp-ir sp-ih" role="row"><span>Bill</span><span className="r">Amount</span><span>Paid</span></div>
          {ps.slice(0, 8).map((p) => (
            <a className="sp-ir" role="row" key={p.id} href={`#/payments?vendor=${id}&open=${p.id}`}>
              <span>{p.bill}</span><span className="r"><Amount cents={p.amount} /></span><span>{day(p.date)} · {p.method}</span>
            </a>
          ))}
        </div>
      )}
    </SidePanel>
  );
}

/** A recovery row shows one D2 figure under its D2 name; Returned is set in the green ink. */
export function RecoveryAmount({ r }: { r: Recovery }) {
  const f = recoveryFigure(r);
  return <span className={f.returned ? 'returned-words' : ''}><Amount cents={f.amount} /> {f.name}</span>;
}
