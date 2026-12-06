// Confidence: how strongly the rule's own checks support a finding (Stronger signal / Needs more evidence / Weak signal).
// A signal reading, never recovery eligibility, so even the strongest word is not drawn in the "done" green.
// Dashed underline until a person confirms (principle 10).
import type { VerdictWord as Word } from '../data/sample';
import type { TagTone } from './primitives';

const tone: Record<Word, TagTone> = { 'Stronger signal': 'neutral', 'Needs more evidence': 'caution', 'Weak signal': 'risk' };
const hint: Record<Word, string> = {
  'Stronger signal': 'Most of this check’s conditions matched. Still needs evidence before a refund request.',
  'Needs more evidence': 'Some of this check’s conditions matched. Gather more evidence before deciding.',
  'Weak signal': 'Few of this check’s conditions matched. Treat as a lead, not a finding.',
};

export function VerdictWord({ word, unconfirmed }: { word: Word; unconfirmed: boolean }) {
  return <span className={`tag ${tone[word]} verdict ${unconfirmed ? 'unconfirmed' : ''}`} title={hint[word]}>{word}</span>;
}
