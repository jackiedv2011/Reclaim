// What Marco approves, as Ramp's approver page lays it out (ramp/39): the vendor's mark, "$amount for vendor", the
// request as the title, who asked and when, Overview / Activity tabs, the recommendation box (Reclaim's verdict in bold,
// its reasons as Findings with Ramp's coloured dots, the check Dana completed), then the email that will leave and the
// Details rows. Used by Marco's phone page and by Dana's Approvals view, so both show the same thing.
import { useState, type ReactNode } from 'react';
import type { ApprovalRow } from '../screens/recoveryStore';
import { eventsOf, useRecoveryState } from '../screens/recoveryStore';
import { company, findingById, people, vendorById, type Status } from '../data/sample';
import { day } from '../format';
import { RI } from '../v4/recoveries/icons';
import { EmailDraft } from './EmailDraft';
import { SentenceText } from './EvidenceChip';
import { StatusGlyph } from './StatusGlyph';
import { VerdictWord } from './VerdictWord';
import { Amount } from './primitives';

/** `emailOpen`: Dana's desktop view starts with the email collapsed (Ramp's Details stay near the top); Marco's page opens it. */
type Props = { row: ApprovalRow; body: string[]; status?: Status; options?: ReactNode; emailOpen?: boolean };

export function ApprovalSummary({ row, body, status = 'Ready to request', options, emailOpen = true }: Props) {
  const s = useRecoveryState();
  const [tab, setTab] = useState<'overview' | 'activity'>('overview');
  const [open, setOpen] = useState({ email: emailOpen, details: true });
  const r = row.rec;
  const f = findingById(r.findingId)!;
  const v = vendorById(r.vendorId);
  const qc = f.quickCheck;
  const dot = f.verdict.word === 'Holds up' ? 'g' : 'y';
  // The proof sentence is the second reason, so the verdict always carries two (components.md, phone page).
  const reasons = [...f.verdict.reasons, { text: f.proof.sentence.replace(/\.$/, '') }];
  const ago = row.days ? `${row.days} days ago` : 'today';

  return (
    <div className="rp-sum">
      <span className="rp-logo" aria-hidden="true">{v.initials}</span>
      <p className="rp-eyebrow"><Amount cents={r.requested} /> for {v.name}</p>
      <h1 className="rp-title">{r.title}</h1>
      <div className="rp-meta">
        <p className="rp-req">Requested <span className="dotted">{ago}</span> by <span className="ul">{people.dana.full}</span></p>
        {options}
      </div>

      <div className="rp-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'overview'} className={tab === 'overview' ? 'on' : ''} onClick={() => setTab('overview')}>Overview</button>
        <button type="button" role="tab" aria-selected={tab === 'activity'} className={tab === 'activity' ? 'on' : ''} onClick={() => setTab('activity')}>Activity</button>
      </div>

      {tab === 'activity' ? (
        <ul className="rp-activity">
          {eventsOf(s, r.id).map((e, i) => (
            <li key={i}><span><b>{e.who}</b> {e.verb}{e.quote && <> {e.quote}</>}</span><time>{day(e.date)}</time></li>
          ))}
        </ul>
      ) : (
        <>
          <section className="rp-rec">
            <span className="rp-select">For owner approval · {people.marco.full}</span>
            <h2>Recommendation</h2>
            <p><b><VerdictWord word={f.verdict.word} unconfirmed={false} period /></b> {f.verdict.sentence}</p>
            <h3>Findings</h3>
            <ul>
              {reasons.map((x, i) => <li key={i}><span className={`rp-dot ${dot}`} /><SentenceText s={x} /></li>)}
              <li><span className="rp-dot g" />{qc.tier} by Dana: {qc.items.length} of {qc.items.length} confirmed</li>
            </ul>
          </section>

          <section className="rp-sec">
            <h2><button type="button" aria-expanded={open.email} onClick={() => setOpen({ ...open, email: !open.email })}>
              <RI n="chevD" className={open.email ? '' : 'shut'} />The email</button></h2>
            {open.email && <EmailDraft draft={row.draft} body={body} variant="ramp" />}
          </section>

          <section className="rp-sec">
            <h2><button type="button" aria-expanded={open.details} onClick={() => setOpen({ ...open, details: !open.details })}>
              <RI n="chevD" className={open.details ? '' : 'shut'} />Details</button></h2>
            {open.details && (
              <dl className="rp-rows">
                <div><dt><RI n="entity" />Entity</dt><dd>{company.name}</dd></div>
                <div><dt><RI n="store" />Vendor</dt><dd><a className="ul" href={`#/vendors/${v.id}`}>{v.name}</a><RI n="arrowR" className="sm" /></dd></div>
                <div><dt><RI n="status" />Status</dt><dd><StatusGlyph status={status} /></dd></div>
                <div><dt><RI n="mail" />Sends from</dt><dd>{people.dana.email}</dd></div>
                <div><dt><RI n="clock" />Asked</dt><dd>{day(row.askedOn)}{row.days ? ` · waiting ${row.days} days` : ''}</dd></div>
              </dl>
            )}
          </section>
        </>
      )}
    </div>
  );
}
