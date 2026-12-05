// What the approver approves, as Ramp's approver page lays it out (ramp/39), drawn with the system: the vendor's avatar,
// "$amount for vendor", the request as the title, who asked and when, Overview / Activity pill tabs, the recommendation
// card (Reclaim's verdict, its reasons as Findings, the checks that passed), then the email exactly as it was sent for
// approval (`.email`) and the Details `.fields`. Used by the phone page and the Approvals page, so both show the same thing.
import { useState, type ReactNode } from 'react';
import type { ApprovalRow } from '../screens/recoveryStore';
import { company, findingById, vendorById } from '../data/sample';
import { day } from '../format';
import { useHost } from '../store';
import { EmailDraft } from './EmailDraft';
import { SentenceText } from './EvidenceChip';
import { Icon, type IconName } from './Icon';
import { StatusGlyph } from './StatusGlyph';
import { VerdictWord } from './VerdictWord';
import { Amount, Avatar, Fields, Tabs, WithAmounts, vendorHue } from './primitives';

/** `emailOpen`: the desktop view starts with the email collapsed (Ramp's Details stay near the top); the phone opens it. */
type Props = { row: ApprovalRow; options?: ReactNode; emailOpen?: boolean };

/** A Ramp field label: its icon, then the word. */
const label = (icon: IconName, text: string) => <span className="ap-dt"><Icon name={icon} />{text}</span>;

export function ApprovalSummary({ row, options, emailOpen = true }: Props) {
  const [tab, setTab] = useState<'overview' | 'activity'>('overview');
  const [open, setOpen] = useState({ email: emailOpen, details: true });
  const r = row.rec;
  const f = findingById(r.findingId)!;
  const v = vendorById(r.vendorId);
  const host = useHost();
  // Live: the entity attested on the case's evidence. Without a live host (the design sample) the sample company.
  const entity = host ? host.caseProps(r.findingId)?.finding.evidence?.entity?.entityId?.trim() || null : company.name;
  const reasons = [...f.verdict.reasons, { text: f.proof.sentence.replace(/\.$/, '') }];
  const ago = row.days ? `${row.days} day${row.days === 1 ? '' : 's'} ago` : 'today';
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
      <p className="ap-eyebrow"><Amount cents={r.requested} currency={r.currency} /> for {v.name}</p>
      <h1 className="ap-title">{r.title}</h1>
      <div className="ap-meta">
        <p className="ink-3">Sent for approval {ago}{row.by ? ` by ${row.by}` : ''}</p>
        {options}
      </div>

      <Tabs className="ap-tabs" label="Request" current={tab} onSelect={(id) => setTab(id as typeof tab)}
        items={[{ id: 'overview', label: 'Overview' }, { id: 'activity', label: 'Activity' }]} />

      {tab === 'activity' ? (
        <ul className="ap-activity">
          {r.activity.map((e, i) => (
            <li key={i}><span><b>{e.who}</b> {e.verb}{e.quote && <> {e.quote}</>}</span><time className="ink-3">{day(e.date)}</time></li>
          ))}
        </ul>
      ) : (
        <>
          <section className="card ap-rec">
            <p className="ink-3">For approval</p>
            <h2 className="card-title">Recommendation</h2>
            <p className="ap-verdict"><VerdictWord word={f.verdict.word} unconfirmed={false} /> <WithAmounts text={f.verdict.sentence} /></p>
            <h3 className="card-label">Findings</h3>
            <ul>
              {reasons.map((x, i) => <li key={i}><SentenceText s={x} /></li>)}
              <li>{f.verdict.checksPassed} of {f.verdict.checks.length} checks match your records</li>
            </ul>
          </section>

          {section('email', 'The email', row.draft
            ? <EmailDraft draft={row.draft} body={row.draft.body} />
            : <p className="ink-3">No email text is recorded on this case.</p>)}
          {section('details', 'Details', <Fields className="ap-fields" rows={[
            // The company the evidence confirms, not the audit's name (Q28).
            [label('entity', 'Entity'), entity ?? <span className="ink-3">Not confirmed on the case</span>],
            [label('store', 'Vendor'), <a href={`#/vendors/${v.id}`}>{v.name}</a>],
            [label('checkCircle', 'Status'), <span className="status-line"><StatusGlyph status={row.status} />{row.state === 'waiting' ? (row.days ? `waiting ${row.days} days` : 'asked today') : ''}</span>],
            [label('mail', 'Goes to'), row.draft?.to.email || '—'],
            [label('clock', 'Asked'), day(row.askedOn)],
          ]} />)}
        </>
      )}
    </div>
  );
}
