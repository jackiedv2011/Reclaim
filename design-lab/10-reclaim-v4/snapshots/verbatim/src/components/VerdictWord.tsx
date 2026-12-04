// "Check result": the verdict word only. Dashed underline until a person confirms (principle 10).
import type { VerdictWord as Word } from '../data/sample';

const tone: Record<Word, string> = { 'Holds up': '', Doubtful: 'v-doubt', "Can't tell": 'v-cant' };

export function VerdictWord({ word, unconfirmed, period = false }: { word: Word; unconfirmed: boolean; period?: boolean }) {
  return <span className={`verdict ${tone[word]} ${unconfirmed ? 'unconfirmed' : ''}`}>{word}{period ? '.' : ''}</span>;
}
