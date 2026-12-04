// One payment in the side panel, laid out as Mercury 03's transaction card: eyebrow, amount with its grey chip,
// two tabs, a two-column fact grid, the "Line items" table (here: the findings that use this payment) and the
// bordered metadata card (here: the QuickBooks record). The second tab carries each finding's verdict sentence,
// D2 status and the other payment in the same finding, which opens in place.
import { useState, type ReactNode } from 'react';
import { findingsForPayment, importOf, paidTo, pairedPayments, paymentById } from '../data/vendors-extra';
import { company, vendorById, type Payment } from '../data/sample';
import { day } from '../format';
import { useStore } from '../store';
import { RI } from '../v4/records/icons';
import { Amount, Monogram } from './primitives';
import { PanelTabs, SidePanel } from './SidePanel';
import { StatusGlyph } from './StatusGlyph';
import { VerdictWord } from './VerdictWord';

type Props = { id: string; list: Payment[]; onMove: (id: string | null) => void; onClose: () => void };

const findingHref = (f: { id: string; recoveryId?: string }) => (f.recoveryId ? `#/recoveries/${f.recoveryId}` : `#/findings?tab=all&open=${f.id}`);

/** One Mercury fact: grey label over the value; `wide` spans both columns. */
export const Fact = ({ l, children, wide }: { l: string; children: ReactNode; wide?: boolean }) => (
  <div className={`sp-fact ${wide ? 'wide' : ''}`}><span className="l">{l}</span><span className="v">{children}</span></div>
);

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
      <p className="sp-eyebrow"><RI name="card" />Payment</p>
      <p className="sp-amount"><Amount cents={p.amount} raised /><span className="sp-chip">{p.method}</span></p>
      <PanelTabs tabs={[{ id: 'payment', label: 'Payment' }, { id: 'findings', label: fs.length ? `Findings ${fs.length}` : 'Findings' }]} current={tab} onPick={setTab} />

      {tab === 'payment' ? (
        <>
          <div className="sp-facts">
            <Fact l="Vendor"><a className="sp-logo-v" href={`#/vendors?open=${v.id}`}><Monogram initials={v.initials} />{v.name}</a></Fact>
            <Fact l="Method">{p.method}</Fact>
            <Fact l="Paid">{day(p.date)}, 2026</Fact>
            <Fact l="Bill">{p.bill}</Fact>
            <Fact l="From" wide>{p.account}</Fact>
          </div>

          <p className="sp-label">In findings</p>
          <div className="sp-items" role="table" aria-label="Findings that use this payment">
            <div className="sp-ir sp-ih" role="row"><span>Finding</span><span className="r">Amount</span><span>Status</span></div>
            {fs.map((f) => (
              <a className="sp-ir" role="row" key={f.id} href={findingHref(f)}>
                <span className={f.risk ? 'risk-words' : ''}>{f.type}</span>
                <span className="r"><Amount cents={f.amount} /></span>
                <span><StatusGlyph status={statuses[f.id]} /></span>
              </a>
            ))}
            {fs.length === 0 && <div className="sp-ir" role="row"><span className="muted">No finding uses this payment</span><span /><span /></div>}
          </div>

          <div className="sp-meta">
            <div className="sp-meta-h"><span>{company.source.name} record</span><RI name="info" /></div>
            <div className="sp-meta-b">
              {to
                ? <Fact l="Paid to"><span className={to.changedOn ? 'risk-words' : ''}>{to.text}{to.changedOn && `, new since ${day(to.changedOn)}`}</span></Fact>
                : <Fact l="Paid to"><span className="muted">{p.method}, no bank account</span></Fact>}
              <Fact l="Import">{importOf(p)}</Fact>
              <Fact l={`${company.source.short} id`} wide>
                <span className="sp-txn">{p.id}</span>
                <button type="button" className="sp-inline" onClick={qb}>Open</button>
              </Fact>
            </div>
          </div>
        </>
      ) : (
        <div className="sp-findings">
          {fs.length === 0 && <p className="muted">No finding uses this payment.</p>}
          {fs.map((f) => {
            const twins = pairedPayments(id, f.id);
            return (
              <section className="sp-f" key={f.id}>
                <a className="sp-f-head" href={findingHref(f)}>
                  <span className={f.risk ? 'risk-words' : ''}>{f.type}</span>
                  <Amount cents={f.amount} />
                </a>
                <p className="sp-f-verdict"><VerdictWord word={f.verdict.word} unconfirmed={false} period /> {f.verdict.sentence}</p>
                <p className="sp-f-meta">
                  <StatusGlyph status={statuses[f.id]} />
                  {f.recoveryId && <span className="muted">· recovery</span>}
                </p>
                {twins.map((t) => (
                  <button type="button" className="sp-twin" key={t.id} onClick={() => onMove(t.id)}>
                    <span className="muted">{t.vendorId === p.vendorId ? 'Also paid' : `${vendorById(t.vendorId).short} paid`}</span>
                    <span>{day(t.date)} · {t.method}</span>
                    <Amount cents={t.amount} />
                    <RI name="chevR" />
                  </button>
                ))}
              </section>
            );
          })}
        </div>
      )}
    </SidePanel>
  );
}
