// The outgoing email as the email itself: From, To, Subject, body, attachments, then the actions.
// V4 has two looks. Default (Linear, the recovery page): a Linear card, the header as Linear's label/value diff rows,
// attachments as resource chips; dashed until a person edits or sends it. Its action row comes first and sticks to the
// top of the scroller, so Send stays in view while any of the draft is on screen without covering a line of it. `ramp` (Approvals and Marco's page): the email
// as Ramp's own emails show (ramp/55): a beige frame, a white sheet, the kind in Ramp's action red, the subject as the
// heading, the body, and the attachments in one bordered box; From/To sit in the frame's footer.
import type { ReactNode } from 'react';
import type { Draft } from '../data/sample';

type Props = {
  draft: Draft;
  body: string[];
  /** Still exactly as Reclaim wrote it: dashed border. */
  unconfirmed?: boolean;
  /** Editing: the body is a textarea bound to `text`. */
  editing?: { text: string; onChange: (t: string) => void };
  actions?: ReactNode;
  compact?: boolean;
  variant?: 'linear' | 'ramp';
};

export function EmailDraft({ draft, body, unconfirmed = false, editing, actions, compact = false, variant = 'linear' }: Props) {
  if (variant === 'ramp') {
    return (
      <div className="rp-mail">
        <div className="rp-sheet">
          <p className="rp-mail-kind">{draft.kind} to {draft.to.label}</p>
          <p className="rp-mail-subj">{draft.subject}</p>
          <div className="rp-mail-body">{body.map((p, i) => <p key={i}>{p}</p>)}</div>
          {draft.attachments.length > 0 && (
            <ul className="rp-mail-att" aria-label="Attached">
              {draft.attachments.map((a) => <li key={a}><span className="nm">{a}</span><span className="sub">Attached</span></li>)}
            </ul>
          )}
        </div>
        <p className="rp-mail-foot">This email goes to <u>{draft.to.email}</u> from {draft.from}</p>
      </div>
    );
  }
  return (
    <div className={`email ${unconfirmed && !editing ? 'dashed' : ''} ${compact ? 'compact' : ''}`}>
      {actions && <div className="email-acts">{actions}</div>}
      <dl className="email-head">
        <div><dt>From</dt><dd>{draft.from}</dd></div>
        <div><dt>To</dt><dd>{draft.to.label} <span className="ink3">{draft.to.email}</span></dd></div>
        <div><dt>Subject</dt><dd>{draft.subject}</dd></div>
      </dl>
      {editing
        ? <textarea className="email-body edit" value={editing.text} onChange={(e) => editing.onChange(e.target.value)} aria-label="Email body" autoFocus />
        : <div className="email-body">{body.map((p, i) => <p key={i}>{p}</p>)}</div>}
      {draft.attachments.length > 0 && (
        <dl className="email-att"><dt>Attached</dt><dd>{draft.attachments.map((a) => <span key={a} className="att">{a}</span>)}</dd></dl>
      )}
    </div>
  );
}
