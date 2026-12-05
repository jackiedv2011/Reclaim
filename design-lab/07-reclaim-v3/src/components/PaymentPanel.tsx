// One payment in the side panel (D4: looked up for context, not worked on, so no decision bar and no full page).
// Eyebrow → amount → facts (label 96, pitch 28) → the findings that use this payment, each with its verdict
// sentence, D2 status and the other payment in the same finding, which opens in place.
import type { ReactNode } from 'react';
import { findingsForPayment, importOf, paidTo, pairedPayments, paymentById } from '../data/vendors-extra';
import { vendorById, type Payment } from '../data/sample';
import { day } from '../format';
import { useStore } from '../store';
import { Amount, Button, Monogram } from './primitives';
import { SidePanel } from './SidePanel';
import { StatusGlyph } from './StatusGlyph';
import { VerdictWord } from './VerdictWord';

type Props = { id: string; list: Payment[]; onMove: (id: string | null) => void; onClose: () => void };

const findingHref = (id: string) => `#/findings?tab=all&open=${id}`;

export function PaymentPanel({ id, list, onMove, onClose }: Props) {
  const { statuses, showToast } = useStore();
  const p = paymentById(id)!;
  const v = vendorById(p.vendorId);
  const pos = list.findIndex((q) => q.id === id) + 1;
  const fs = findingsForPayment(id);
  const to = paidTo(p);
  const step = (d: number) => { const next = list[pos - 1 + d]; if (pos && next) onMove(next.id); };

  const facts: [string, ReactNode][] = [
    ['Paid', `${day(p.date)}, 2026`],
    ['Method', p.method],
    ['Bill', p.bill],
    ['From', p.account],
    ...(to ? [['Paid to', <span className={to.changedOn ? 'risk-words' : ''}>{to.text}{to.changedOn && `, new since ${day(to.changedOn)}`}</span>] as [string, ReactNode]] : []),
    ['Import', importOf(p)],
    ['QuickBooks', <span><span className="txn">{p.id}</span><button type="button" className="inline-act"
      onClick={() => showToast({ message: `Open would leave Reclaim and show payment ${p.id} in QuickBooks Online, in a new tab.` })}>Open</button></span>],
  ];

  return (
    <SidePanel
      label="Payment" itemKey={id} position={pos} total={list.length} onStep={step} onClose={onClose}
      footer={
        <div className="decide">
          {fs[0] && <Button onClick={() => { location.hash = fs[0].recoveryId ? `#/recoveries/${fs[0].recoveryId}` : findingHref(fs[0].id); }}>
            {fs[0].recoveryId ? 'Open recovery' : 'Open finding'}
          </Button>}
          <Button kind={fs[0] ? 'text' : 'outline'} onClick={() => { location.hash = `#/vendors?open=${v.id}`; }}>View {v.short}</Button>
        </div>
      }
    >
      <p className="eyebrow"><Monogram initials={v.initials} />{v.name}</p>
      <p className="amount"><Amount cents={p.amount} raised /></p>

      <div className="facts-grid">
        {facts.map(([l, val]) => <div className="fr" key={l}><span className="l">{l}</span><span>{val}</span></div>)}
      </div>

      <section className="dsec">
        <p className="slabel">{fs.length ? (fs.length === 1 ? 'In a finding' : `In ${fs.length} findings`) : 'Findings'}</p>
        {fs.length === 0 && <p className="ink3 pp-none">No finding uses this payment.</p>}
        <ul className="pp-findings">
          {fs.map((f) => {
            const twins = pairedPayments(id, f.id);
            return (
              <li key={f.id}>
                <a className="pp-head" href={f.recoveryId ? `#/recoveries/${f.recoveryId}` : findingHref(f.id)}>
                  <span className={f.risk ? 'risk-words' : ''}>{f.type}</span>
                  <Amount cents={f.amount} className="pp-amt" />
                </a>
                <p className="pp-verdict"><VerdictWord word={f.verdict.word} unconfirmed={false} period /> {f.verdict.sentence}</p>
                <p className="pp-meta">
                  <StatusGlyph status={statuses[f.id]} />
                  {f.recoveryId && <span className="ink3">· recovery</span>}
                </p>
                {twins.map((t) => (
                  <button type="button" className="pp-twin" key={t.id} onClick={() => onMove(t.id)}>
                    <span className="ink3">{t.vendorId === p.vendorId ? 'Also paid' : `${vendorById(t.vendorId).short} paid`}</span>
                    <span>{day(t.date)} · {t.method}</span>
                    <Amount cents={t.amount} className="pp-amt" />
                  </button>
                ))}
              </li>
            );
          })}
        </ul>
      </section>
    </SidePanel>
  );
}
