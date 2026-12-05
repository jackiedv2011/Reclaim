// Verdict first: the word + one sentence at 16, then 1–3 reasons at 14 each ending in record chips,
// then "What Reclaim checked: N of M ›" opening the list in place. Bank details changed gets the one bordered risk box.
import { useState } from 'react';
import type { Finding } from '../data/sample';
import { SentenceText } from './EvidenceChip';
import { Icon } from './Icon';
import { VerdictWord } from './VerdictWord';

export function VerdictSection({ finding, unconfirmed }: { finding: Finding; unconfirmed: boolean }) {
  const [open, setOpen] = useState(false);
  const v = finding.verdict;
  const body = (
    <>
      <p className="vline"><VerdictWord word={v.word} unconfirmed={unconfirmed} period /> {v.sentence}</p>
      <ul className="reasons">
        {v.reasons.map((r, i) => <li key={i}><span><SentenceText s={r} /></span></li>)}
      </ul>
    </>
  );
  return (
    <section className="verdict-sec">
      {finding.risk ? (
        <div className="riskbox">
          {body}
          <p className="risk-head">{finding.risk.headline}</p>
          <ul className="reasons">
            {finding.risk.lines.map((r, i) => <li key={i}><span><SentenceText s={r} /></span></li>)}
          </ul>
        </div>
      ) : body}
      <button type="button" className="more" aria-expanded={open} onClick={() => setOpen(!open)}>
        What Reclaim checked: {v.checksPassed} of {v.checks.length} <Icon name={open ? 'down' : 'chev'} />
      </button>
      {open && (
        <ul className="checks">
          {v.checks.map((c, i) => (
            <li key={c} className={i < v.checksPassed ? '' : 'ink3'}>{i < v.checksPassed ? <Icon name="check" /> : <span className="dash" />}{c}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
