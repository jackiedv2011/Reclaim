// Vendor quick preview (D4): answers "who is this?" without leaving the list. One figure (paid this year) with
// its coverage in words, what is open with this vendor, and the facts a bookkeeper checks: terms, bank account,
// contact. "Open profile" (expand, or Enter) goes to the full page with the same header grammar.
import { openFindings, recoveryFigure, vendorBank, vendorPayments, vendorRecoveries } from '../data/vendors-extra';
import { vendorById, type Recovery, type Vendor } from '../data/sample';
import { day } from '../format';
import { navigate, useStore } from '../store';
import { Amount, Button, Monogram } from './primitives';
import { SidePanel } from './SidePanel';
import { StatusGlyph } from './StatusGlyph';

type Props = { id: string; list: Vendor[]; onMove: (id: string) => void; onClose: () => void };

export function VendorPreview({ id, list, onMove, onClose }: Props) {
  const { statuses, openAsk } = useStore();
  const v = vendorById(id);
  const pos = list.findIndex((x) => x.id === id) + 1;
  const step = (d: number) => { const next = list[pos - 1 + d]; if (pos && next) onMove(next.id); };
  const profile = () => navigate(`#/vendors/${id}`);
  const fs = openFindings(id, (fid) => statuses[fid]);
  const rs = vendorRecoveries(id);
  const bank = vendorBank[id];
  const recent = vendorPayments(id)[0];

  return (
    <SidePanel
      label="Vendor" itemKey={id} position={pos} total={list.length} onStep={step} onClose={onClose}
      onExpand={profile} expandLabel="Open profile (Enter)"
      footer={
        <div className="decide">
          <Button onClick={profile} keyHint="↵">Open profile</Button>
          <Button kind="text" onClick={() => openAsk({ scopeVendorId: id })}>Ask about {v.short}</Button>
        </div>
      }
    >
      <div className="vp-name">
        <Monogram initials={v.initials} size="lg" />
        <div>
          <p className="vp-title">{v.name}</p>
          <p className="ink3">{v.category} · vendor since {v.since}</p>
        </div>
      </div>

      <p className="amount"><Amount cents={v.paidThisYear} raised /></p>
      <p className="ink2">Paid this year across {v.payments} payments for {v.bills} bills</p>

      <section className="dsec">
        <p className="slabel">Open {fs.length + rs.length > 0 && <span className="ink3 meta">{fs.length + rs.length}</span>}</p>
        {fs.length + rs.length === 0 ? <p className="ink3 vp-none">No findings or recoveries with {v.short}.</p> : (
          <ul className="vp-open">
            {fs.map((f) => (
              <li key={f.id}><a href={`#/findings?tab=all&open=${f.id}`}>
                <span className={f.risk ? 'risk-words' : ''}>{f.type}</span>
                <Amount cents={f.amount} />
                <StatusGlyph status={statuses[f.id]} />
              </a></li>
            ))}
            {rs.map((r) => (
              <li key={r.id}><a href={`#/recoveries/${r.id}`}>
                <span>{r.title}</span>
                <RecoveryAmount r={r} />
                <StatusGlyph status={r.status} />
              </a></li>
            ))}
          </ul>
        )}
      </section>

      <section className="dsec">
        <p className="slabel">Details</p>
        <div className="facts-grid">
          <div className="fr"><span className="l">Terms</span><span>{v.terms}</span></div>
          <div className="fr"><span className="l">Bank</span>
            <span className={bank.change ? 'risk-words' : ''}>{bank.account}{bank.change ? `, changed ${day(bank.change.on)}` : ''}</span></div>
          <div className="fr"><span className="l">Last paid</span><span>{recent ? `${day(recent.date)} · ${recent.method}` : day(v.lastPaid)}</span></div>
          <div className="fr"><span className="l">Contact</span><span>{v.contact.name}, {v.contact.role}</span></div>
          {v.discountTaken && <div className="fr"><span className="l">Discount</span><span>Taken on {v.discountTaken}</span></div>}
        </div>
      </section>
    </SidePanel>
  );
}

/** A recovery row shows one D2 figure under its D2 name; Returned is set in the ink green (amendment 1). */
export function RecoveryAmount({ r }: { r: Recovery }) {
  const f = recoveryFigure(r);
  return <span className={f.returned ? 'returned-words' : 'ink2'}><Amount cents={f.amount} /> {f.name}</span>;
}
