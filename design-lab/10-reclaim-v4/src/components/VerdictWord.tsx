// "Check result": the verdict word, always a tag (Holds up positive, Can't tell caution, Doubtful risk, so the more
// doubtful word never looks calmer). Dashed underline until a person confirms (principle 10).
import type { VerdictWord as Word } from '../data/sample';
import type { TagTone } from './primitives';

const tone: Record<Word, TagTone> = { 'Holds up': 'positive', Doubtful: 'risk', "Can't tell": 'caution' };

export function VerdictWord({ word, unconfirmed }: { word: Word; unconfirmed: boolean }) {
  return <span className={`tag ${tone[word]} verdict ${unconfirmed ? 'unconfirmed' : ''}`}>{word}</span>;
}
