// One payment in the side panel, laid out as Mercury 03's transaction card: amount with its grey chip (a neutral tag),
// two tabs, the facts, the "Line items" table (here: the findings that use this payment) and the metadata card (here:
// the QuickBooks record). The second tab carries each finding's verdict sentence, D2 status and the other payment in
// the same finding, which opens in place.
import { useState } from 'react';
import { findingsForPayment, importOf, paidTo, pairedPayments, paymentById } from '../data/vendors-extra';
import { company, vendorById, type Payment } from '../data/sample';
import { day } from '../format';
import { useStore } from '../store';
import { Icon } from './Icon';
import { Amount, Avatar, Fields, Tag, WithAmounts, vendorHue } from './primitives';
import { PanelTabs, SidePanel } from './SidePanel';
import { StatusGlyph } from './StatusGlyph';
import { VerdictWord } from './VerdictWord';

type Props = { id: string; list: Payment[]; onMove: (id: string | null) => void; onClose: () => void };

const findingHref = (f: { id: string; recoveryId?: string }) => (f.recoveryId ? `#/recoveries/${f.recoveryId}` : `#/findings?tab=all&open=${f.id}`);

export function PaymentPanel({ id, list, onMove, onClose }: Props) {
  const { statuses, showToast, openAsk } = useStore();
  const [tab, setTab] = useState<'payment' | 'findings'>('payment');
  const p = paymentById(id)!;
  const v = vendorById(p.vendorId);
  const pos = list.findIndex((q) => q.id === id) + 1;
  const fs = findingsForPayment(id);
  const to = paidTo(p);
  const step = (d: number) => { const next = list[pos - 1 + d]; if (pos && next) onMove(next.id); };
  const qb = () => showToast({ message: `Open would leave Reclaim and show payment ${p.id} in ${company.source.name}, in a new tab.` });

  return (
    <SidePanel
      label="Payment" itemKey={id} position={pos} total={list.length} onStep={step} onClose={onClose}
      actions={[
        { icon: 'chat', label: `Ask about ${v.short}`, onClick: () => openAsk({ scopeVendorId: v.id }) },
        { icon: 'link', label: 'Copy link', onClick: () => showToast({ message: 'Link to this payment copied.' }) },
      ]}
      endActions={[{ icon: 'ext', label: `Open in ${company.source.short}`, onClick: qb }]}
    >
      <p className="rec-figure t-figure ink-1"><Amount cents={p.amount} /><Tag>{p.method}</Tag></p>
      <PanelTabs tabs={[{ id: 'payment', label: 'Payment' }, { id: 'findings', label: 'Findings', count: fs.length || undefined }]} current={tab} onPick={setTab} />

      {tab === 'payment' ? (
        <>
          <Fields className="rec-gap" rows={[
            ['Vendor', <a className="rec-who" href={`#/vendors?open=${v.id}`}><Avatar initials={v.initials} hue={vendorHue(v.id)} /><span className="ell">{v.name}</span></a>],
            ['Method', p.method],
            ['Paid', `${day(p.date)}, ${p.date.slice(0, 4)}`],
            ['Bill', <span className="t-mono">{p.bill}</span>],
            ['From', p.account],
          ]} />

          <p className="rec-label t-ui ink-3">In findings</p>
          <div className="table dense rec-mini" role="table" aria-label="Findings that use this payment">
            <div className="rec-mr" role="row"><span role="columnheader">Finding</span><span role="columnheader" className="r">Amount</span><span role="columnheader">Status</span></div>
            {fs.map((f) => (
              <a className="rec-mr" role="row" key={f.id} href={findingHref(f)}>
                <span role="cell" className={`ell ${f.risk ? 'risk-words' : ''}`}>{f.type}</span>
                <span role="cell" className="r"><Amount cents={f.amount} /></span>
                <span role="cell"><StatusGlyph status={statuses[f.id]} /></span>
              </a>
            ))}
            {fs.length === 0 && <div className="rec-mr" role="row"><span role="cell" className="muted">No finding uses this payment</span><span role="cell" /><span role="cell" /></div>}
          </div>

          <section className="rec-meta">
            <h2 className="card-label rec-meta-h">{company.source.name} record<Icon name="info" className="ink-3" /></h2>
            <Fields rows={[
              ['Paid to', to
                ? <span className={to.changedOn ? 'risk-words' : ''}>{to.text}{to.changedOn && `, new since ${day(to.changedOn)}`}</span>
                : <span className="muted">{p.method}, no bank account</span>],
              ['Import', importOf(p)],
              [`${company.source.short} id`, <><span className="t-mono">{p.id}</span><button type="button" className="inline-act" onClick={qb}>Open</button></>],
            ]} />
          </section>
        </>
      ) : (
        <div className="rec-findings">
          {fs.length === 0 && <p className="muted rec-gap">No finding uses this payment.</p>}
          {fs.map((f) => {
            const twins = pairedPayments(id, f.id);
            return (
              <section className="rec-f" key={f.id}>
                <a className="rec-f-head card-label" href={findingHref(f)}>
                  <span className={f.risk ? 'risk-words' : ''}>{f.type}</span>
                  <Amount cents={f.amount} />
                </a>
                <p className="rec-f-verdict"><VerdictWord word={f.verdict.word} unconfirmed={false} /> <WithAmounts text={f.verdict.sentence} /></p>
                <p className="rec-f-meta status-line">
                  <StatusGlyph status={statuses[f.id]} />
                  {f.recoveryId && <span>recovery</span>}
                </p>
                {twins.length > 0 && (
                  <div className="table dense rec-twins" role="table" aria-label="Other payments in this finding">
                    {twins.map((t) => (
                      <div className="rec-tr" role="row" tabIndex={0} key={t.id} onClick={() => onMove(t.id)}
                        onKeyDown={(e) => { if (e.key === 'Enter') onMove(t.id); }}>
                        <span role="cell" className="muted">{t.vendorId === p.vendorId ? 'Also paid' : `${vendorById(t.vendorId).short} paid`}</span>
                        <span role="cell">{day(t.date)} · {t.method}</span>
                        <span role="cell" className="r"><Amount cents={t.amount} /></span>
                        <span role="cell" className="ink-3"><Icon name="chevR" /></span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </SidePanel>
  );
}
