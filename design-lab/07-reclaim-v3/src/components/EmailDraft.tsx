// The outgoing email as the email itself (principle 12): From, To, Subject, body, attachments, then the actions.
// One bordered object, no rules inside; the border is dashed until a person edits or sends it (amendment 9, §10).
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
};

export function EmailDraft({ draft, body, unconfirmed = false, editing, actions, compact = false }: Props) {
  return (
    <div className={`email ${unconfirmed && !editing ? 'dashed' : ''} ${compact ? 'compact' : ''}`}>
      <dl className="email-head">
        <div><dt>From</dt><dd>{draft.from}</dd></div>
        <div><dt>To</dt><dd>{draft.to.label} <span className="ink3">{draft.to.email}</span></dd></div>
        <div><dt>Subject</dt><dd>{draft.subject}</dd></div>
      </dl>
      {editing
        ? <textarea className="email-body edit" value={editing.text} onChange={(e) => editing.onChange(e.target.value)} aria-label="Email body" autoFocus />
        : <div className="email-body">{body.map((p, i) => <p key={i}>{p}</p>)}</div>}
      {draft.attachments.length > 0 && (
        // Plain text, not chips: a chip names one record inside a sentence, never a row of them (amendment 8, m2).
        <dl className="email-att"><dt>Attached</dt><dd>{draft.attachments.join(', ')}</dd></dl>
      )}
      {actions && <div className="email-acts">{actions}</div>}
    </div>
  );
}
