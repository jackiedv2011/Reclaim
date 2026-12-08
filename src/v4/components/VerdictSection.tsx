// Verdict as mercury/02's first field group, drawn as system field rows: Reclaim's check (the verdict tag) and what it
// checked ("3 of 3 passed ›", which opens the reasons with their record chips and the checks in place), then the one-line
// verdict. Bank details changed adds its headline in the risk ink, and its lines in a risk-tinted box.
import { useState } from 'react';
import type { Finding } from '../data/sample';
import { SentenceText } from './EvidenceChip';
import { Icon } from './Icon';
import { VerdictWord } from './VerdictWord';
import { WithAmounts } from './primitives';

export function VerdictSection({ finding, unconfirmed, hideSentence = false }: { finding: Finding; unconfirmed: boolean; hideSentence?: boolean }) {
  const [open, setOpen] = useState(false);
  const v = finding.verdict;
  return (
    <section className="mf-group">
      <dl className="fields">
        <div><dt>Confidence</dt><dd><VerdictWord word={v.word} unconfirmed={unconfirmed} /></dd></div>
        <div><dt>Reclaim checked</dt><dd>
          <button type="button" className="mf-link" aria-expanded={open} onClick={() => setOpen(!open)}>
            {v.checksPassed} of {v.checks.length} passed<Icon name={open ? 'chevD' : 'chevR'} />
          </button>
        </dd></div>
      </dl>
      {!hideSentence && <p className="t-ui ink-2"><WithAmounts text={v.sentence} /></p>}
      {finding.risk && <p className="t-ui w-medium ink-risk mf-riskhead"><WithAmounts text={finding.risk.headline} /></p>}
      {open && (
        <div className={`mf-why ${finding.risk ? 'risk' : ''}`}>
          <ul className="mf-reasons t-ui">
            {v.reasons.map((r, i) => <li key={i}><SentenceText s={r} /></li>)}
            {finding.risk?.lines.map((r, i) => <li key={`r${i}`}><SentenceText s={r} /></li>)}
          </ul>
          <ul className="mf-checked t-ui">
            {v.checks.map((c, i) => (
              <li key={c} className={i < v.checksPassed ? '' : 'ink-3'}>{i < v.checksPassed ? <Icon name="check" /> : <span className="dash" />}{c}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
