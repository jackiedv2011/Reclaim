// Vendor quick preview in the Mercury 03 panel: answers "who is this?" without leaving the list. The name sits in the
// amount slot with its category tag, facts as field rows, what is open in the "Line items" table, and the bank account
// and contact in the metadata card. Expand (or Enter) opens the full profile.
import { useState, type ReactNode } from 'react';
import { openFindings, recoveryFigure, bankOf, vendorPayments, vendorRecoveries } from '../data/vendors-extra';
import { vendorById, type Recovery, type Vendor } from '../data/sample';
import { day } from '../format';
import { navigate, useStore } from '../store';
import { Icon } from './Icon';
import { Amount, Fields, Tag } from './primitives';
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
  const bank = bankOf(id);
  const ps = vendorPayments(id);
  const recent = ps[0];
  const facts: [string, ReactNode][] = [
    ['Paid this year', <Amount cents={v.paidThisYear} currency={v.currency} />],
    ['Payments', `${v.payments} for ${v.bills} bills`],
    ['Last paid', recent ? `${day(recent.date)} · ${recent.method}` : day(v.lastPaid)],
    ['Terms', v.terms],
  ];
  if (v.discountTaken) facts.push(['Discount', `Taken on ${v.discountTaken}`]);

  return (
    <SidePanel
      label="Vendor" itemKey={id} position={pos} total={list.length} onStep={step} onClose={onClose}
      onExpand={profile} expandLabel="Open profile (Enter)"
      actions={[{ icon: 'chat', label: `Ask about ${v.short}`, onClick: () => openAsk({ scopeVendorId: id }) }]}
    >
      <p className="rec-figure t-title ink-1"><span className="ell">{v.name}</span><Tag>{v.category}</Tag></p>
      <PanelTabs tabs={[{ id: 'vendor', label: 'Vendor' }, { id: 'payments', label: 'Latest payments' }]} current={tab} onPick={setTab} />

      {tab === 'vendor' ? (
        <>
          <Fields className="rec-gap" rows={facts} />

          <p className="rec-label t-ui ink-3">Open</p>
          <div className="table dense rec-mini" role="table" aria-label="Open with this vendor">
            <div className="rec-mr" role="row"><span role="columnheader">Item</span><span role="columnheader" className="r">Amount</span><span role="columnheader">Status</span></div>
            {fs.map((f) => (
              <a className="rec-mr" role="row" key={f.id} href={`#/findings?tab=all&open=${f.id}`}>
                <span role="cell" className={`ell ${f.risk ? 'risk-words' : ''}`}>{f.type}</span>
                <span role="cell" className="r"><Amount cents={f.amount} currency={f.currency} /></span>
                <span role="cell"><StatusGlyph status={statuses[f.id]} /></span>
              </a>
            ))}
            {rs.map((r) => (
              <a className="rec-mr" role="row" key={r.id} href={`#/recoveries/${r.id}`}>
                <span role="cell" className="ell">{r.title}<span className="muted">&nbsp;· {recoveryFigure(r).name}</span></span>
                <span role="cell" className="r"><span className={recoveryFigure(r).returned ? 'returned-words' : ''}><Amount cents={recoveryFigure(r).amount} currency={r.currency} /></span></span>
                <span role="cell"><StatusGlyph status={r.status} /></span>
              </a>
            ))}
            {fs.length + rs.length === 0 && <div className="rec-mr" role="row"><span role="cell" className="muted">No findings or recoveries with {v.short}</span><span role="cell" /><span role="cell" /></div>}
          </div>

          <section className="card rec-meta">
            <h2 className="card-label rec-meta-h">Bank account and contact<Icon name="info" className="ink-3" /></h2>
            <Fields rows={[
              ['Bank account', <span className={bank.change ? 'risk-words' : ''}>{bank.account}</span>],
              [bank.change ? 'Changed' : 'On file since', <span className={bank.change ? 'risk-words' : ''}>{bank.change ? `${day(bank.change.on)}, was ${bank.change.from}` : bank.since}</span>],
              ['Contact', `${v.contact.name}, ${v.contact.role}`],
              ['Email', <span className="ell">{v.contact.email}</span>],
            ]} />
          </section>
        </>
      ) : (
        <div className="table dense rec-mini rec-gap" role="table" aria-label="Latest payments">
          <div className="rec-mr" role="row"><span role="columnheader">Bill</span><span role="columnheader" className="r">Amount</span><span role="columnheader">Paid</span></div>
          {ps.slice(0, 8).map((p) => (
            <a className="rec-mr" role="row" key={p.id} href={`#/payments?vendor=${id}&open=${p.id}`}>
              <span role="cell" className="t-mono">{p.bill}</span><span role="cell" className="r"><Amount cents={p.amount} currency={p.currency} /></span><span role="cell">{day(p.date)} · {p.method}</span>
            </a>
          ))}
        </div>
      )}
    </SidePanel>
  );
}

/** A recovery row shows one D2 figure under its D2 name; Returned is set in the --returned ink. */
export function RecoveryAmount({ r }: { r: Recovery }) {
  const f = recoveryFigure(r);
  return <span className={f.returned ? 'returned-words' : ''}><Amount cents={f.amount} currency={f.currency} /> {f.name}</span>;
}
