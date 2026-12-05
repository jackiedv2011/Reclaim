// D2 workflow status as a system tag (SYSTEM.md §3 and §10): plain text in a tint, no glyph. Needs info is caution and
// Approved positive; every other status is neutral. A glyph-only slot (`word={false}`) has no system form, so it renders
// nothing; screens that used it put the tag beside the row instead.
import type { Status } from '../data/sample';
import { Tag, type TagTone } from './primitives';

const tone = (s: Status): TagTone => (s === 'Needs info' ? 'caution' : s === 'Approved' ? 'positive' : 'neutral');

export function StatusGlyph({ status, word = true }: { status: Status; word?: boolean }) {
  return word ? <Tag tone={tone(status)}>{status}</Tag> : null;
}
