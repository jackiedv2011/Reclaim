// What Marco approves, in the order he reads it (D10, Ramp 39 order): the D2 status, the amount, the vendor and
// bill, the verdict with its reasons, the proof tier Dana completed (D5), then the exact email that will leave.
// Used by Marco's phone page and by Dana's Approvals view, so both show the same thing.
import type { ApprovalRow } from '../screens/recoveryStore';
import { findingById, vendorById, type Status } from '../data/sample';
import { EmailDraft } from './EmailDraft';
import { SentenceText } from './EvidenceChip';
import { StatusGlyph } from './StatusGlyph';
import { VerdictWord } from './VerdictWord';
import { Amount } from './primitives';

export function ApprovalSummary({ row, body, status = 'Ready to request' }: { row: ApprovalRow; body: string[]; status?: Status }) {
  const r = row.rec;
  const f = findingById(r.findingId)!;
  const v = vendorById(r.vendorId);
  const qc = f.quickCheck;
  // The proof sentence is the second reason, so the verdict always carries two (components.md, phone page).
  const reasons = [...f.verdict.reasons, { text: f.proof.sentence.replace(/\.$/, '') }];
  return (
    <div className="apsum">
      <StatusGlyph status={status} />
      <p className="amount"><Amount cents={r.requested} raised /></p>
      <p className="apsum-what">{v.name} · {r.title.split(' ')[0]}</p>
      <p className="vline apsum-verdict"><VerdictWord word={f.verdict.word} unconfirmed={false} period /> {f.verdict.sentence}</p>
      <ul className="reasons">{reasons.map((s, i) => <li key={i}><span><SentenceText s={s} /></span></li>)}</ul>
      <p className="apsum-qc">
        <StatusGlyph status="Returned" word={false} />
        {qc.tier} by Dana · {qc.items.length} of {qc.items.length} confirmed
      </p>
      <h2 className="slabel apsum-label">The email</h2>
      <EmailDraft draft={row.draft} body={body} compact />
    </div>
  );
}
