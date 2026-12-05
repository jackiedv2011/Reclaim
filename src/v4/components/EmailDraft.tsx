// The outgoing email as the email itself: SYSTEM.md §12 `.email`, one object on the recovery page, the approvals page
// and the approver's phone page. Header is `.fields` (From, To, Subject), the body is --t-body, the attachments a last field row,
// the actions `.btn` items. The action row comes first and sticks to the top of its scroller, so Send stays in view
// while any of the draft is on screen without covering a line of it.
import type { ReactNode } from 'react';
import type { Draft } from '../data/sample';
import { Icon } from './Icon';
import { Fields } from './primitives';

type Props = {
  draft: Draft;
  body: string[];
  /** Editing: the body is a textarea bound to `text`. */
  editing?: { text: string; onChange: (t: string) => void };
  actions?: ReactNode;
};

export function EmailDraft({ draft, body, editing, actions }: Props) {
  return (
    <div className="email">
      {actions && <div className="email-acts">{actions}</div>}
      <Fields rows={[
        ['From', draft.from],
        ['To', <>{draft.to.label} <span className="ink-3">{draft.to.email}</span></>],
        ['Subject', draft.subject],
      ]} />
      {editing
        ? <textarea className="email-body email-edit" value={editing.text} onChange={(e) => editing.onChange(e.target.value)} aria-label="Email body" autoFocus />
        : <div className="email-body">{body.map((p, i) => <p key={i}>{p}</p>)}</div>}
      {draft.attachments.length > 0 && (
        <Fields className="email-att" rows={[['Attached', <span className="email-files">
          {draft.attachments.map((a) => <span key={a}><Icon name="doc" />{a}</span>)}
        </span>]]} />
      )}
    </div>
  );
}
