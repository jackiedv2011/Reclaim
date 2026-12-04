// Verdict as mercury/02's first field group ("Xero GL Code"): 12 px label, a 40 px field carrying the AI sparkle and the
// verdict word, and the one-line verdict in the help-line slot ("Review and sync on your Accounting Page"). The reasons
// (with record chips) and the checks open in place behind "What Reclaim checked: N of M ›". Bank details changed adds
// its headline as a help line in the pink of Mercury's "Failed" badge, and its lines in the open list.
import { useState } from 'react';
import type { Finding } from '../data/sample';
import { MIcon } from '../v4/findings/MIcon';
import { SentenceText } from './EvidenceChip';
import { VerdictWord } from './VerdictWord';

export function VerdictSection({ finding, unconfirmed }: { finding: Finding; unconfirmed: boolean }) {
  const [open, setOpen] = useState(false);
  const v = finding.verdict;
  return (
    <section className="mf-fgroup mf-verdict">
      <p className="mf-flabel">Reclaim’s check</p>
      <div className="mf-field mf-aifield"><MIcon name="spark" /><VerdictWord word={v.word} unconfirmed={unconfirmed} /></div>
      <p className="mf-help mf-vhelp">{v.sentence}</p>
      {finding.risk && <p className="mf-help mf-risk-head">{finding.risk.headline}</p>}
      <p className="mf-help">
        <button type="button" className="mf-link" aria-expanded={open} onClick={() => setOpen(!open)}>
          What Reclaim checked: {v.checksPassed} of {v.checks.length}
        </button>
        <MIcon name={open ? 'chev' : 'chevR'} className="mf-helpchev" />
      </p>
      {open && (
        <div className={finding.risk ? 'mf-riskbox' : 'mf-whybox'}>
          <ul className="mf-reasons">
            {v.reasons.map((r, i) => <li key={i}><SentenceText s={r} /></li>)}
            {finding.risk?.lines.map((r, i) => <li key={`r${i}`} className="risk"><SentenceText s={r} /></li>)}
          </ul>
          <ul className="mf-checked">
            {v.checks.map((c, i) => (
              <li key={c} className={i < v.checksPassed ? '' : 'off'}>{i < v.checksPassed ? <MIcon name="check" /> : <span className="dash" />}{c}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
