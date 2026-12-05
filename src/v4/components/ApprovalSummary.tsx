// What Marco approves, as Ramp's approver page lays it out (ramp/39), drawn with the system: the vendor's avatar,
// "$amount for vendor", the request as the title, who asked and when, Overview / Activity pill tabs, the recommendation
// card (Reclaim's verdict, its reasons as Findings, the check Dana completed), then the email that will leave (`.email`)
// and the Details `.fields`. Used by Marco's phone page and by Dana's Approvals view, so both show the same thing.
import { useState, type ReactNode } from 'react';
import type { ApprovalRow } from '../screens/recoveryStore';
import { eventsOf, useRecoveryState } from '../screens/recoveryStore';
import { company, findingById, people, vendorById, type Status } from '../data/sample';
import { day } from '../format';
import { EmailDraft } from './EmailDraft';
import { SentenceText } from './EvidenceChip';
import { Icon, type IconName } from './Icon';
import { StatusGlyph } from './StatusGlyph';
import { VerdictWord } from './VerdictWord';
import { Amount, Avatar, Fields, Tabs, WithAmounts, vendorHue } from './primitives';

/** `emailOpen`: Dana's desktop view starts with the email collapsed (Ramp's Details stay near the top); Marco's page opens it. */
type Props = { row: ApprovalRow; body: string[]; status?: Status; options?: ReactNode; emailOpen?: boolean };

/** A Ramp field label: its icon, then the word. */
const label =(icon: IconName, text: string) => <span className="ap-dt"><Icon name={icon} />{text}</span>;

export function ApprovalSummary({ row, body, status = 'Ready to request', options, emailOpen = true }: Props) {
  const s = useRecoveryState();
  const [tab, setTab] = useState<'overview' | 'activity'>('overview');
  const [open, setOpen] = useState({ email: emailOpen, details: true });
  const r = row.rec;
  const f = findingById(r.findingId)!;
  const v = vendorById(r.vendorId);
  const qc = f.quickCheck;
  // The proof sentence is the second reason, so the verdict always carries two (components.md, phone page).
  const reasons = [...f.verdict.reasons, { text: f.proof.sentence.replace(/\.$/, '') }];
  const ago = row.days ? `${row.days} days ago` : 'today';
  const section = (key: 'email' | 'details', title: string, content: ReactNode) => (
    <section className="ap-sec">
      <h2><button type="button" aria-expanded={open[key]} onClick={() => setOpen({ ...open, [key]: !open[key] })}>
        <Icon name="chevD" className={open[key] ? '' : 'shut'} />{title}</button></h2>
      {open[key] && content}
    </section>
  );

  return (
    <div className="ap-sum">
      <Avatar initials={v.initials} size="lg" hue={vendorHue(v.id)} />
      <p className="ap-eyebrow"><Amount cents={r.requested} /> for {v.name}</p>
      <h1 className="ap-title">{r.title}</h1>
      <div className="ap-meta">
        <p className="ink-3">Requested {ago} by {people.preparer.full}</p>
        {options}
      </div>

      <Tabs className="ap-tabs" label="Request" current={tab} onSelect={(id) => setTab(id as typeof tab)}
        items={[{ id: 'overview', label: 'Overview' }, { id: 'activity', label: 'Activity' }]} />

      {tab === 'activity' ? (
        <ul className="ap-activity">
          {eventsOf(s, r.id).map((e, i) => (
            <li key={i}><span><b>{e.who}</b> {e.verb}{e.quote && <> {e.quote}</>}</span><time className="ink-3">{day(e.date)}</time></li>
          ))}
        </ul>
      ) : (
        <>
          <section className="card ap-rec">
            <p className="ink-3">For owner approval · {people.approver.full}</p>
            <h2 className="card-title">Recommendation</h2>
            <p className="ap-verdict"><VerdictWord word={f.verdict.word} unconfirmed={false} /> <WithAmounts text={f.verdict.sentence} /></p>
            <h3 className="card-label">Findings</h3>
            <ul>
              {reasons.map((x, i) => <li key={i}><SentenceText s={x} /></li>)}
              <li>{qc.tier} by Dana: {qc.items.length} of {qc.items.length} confirmed</li>
            </ul>
          </section>

          {section('email', 'The email', <EmailDraft draft={row.draft} body={body} />)}
          {section('details', 'Details', <Fields className="ap-fields" rows={[
            [label('entity', 'Entity'), company.name],
            [label('store', 'Vendor'), <a href={`#/vendors/${v.id}`}>{v.name}</a>],
            [label('checkCircle', 'Status'), <span className="status-line"><StatusGlyph status={status} />{row.days ? `waiting ${row.days} days` : 'asked today'}</span>],
            [label('mail', 'Sends from'), people.preparer.email],
            [label('clock', 'Asked'), day(row.askedOn)],
          ]} />)}
        </>
      )}
    </div>
  );
}
