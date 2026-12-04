// Source chips (.src, SYSTEM.md §2) and the sentence-that-ends-in-its-sources shape (principle 9).
import type { Sentence } from '../data/sample';
import { useStore } from '../store';
import { WithAmounts } from './primitives';

/** Record IDs and bill numbers (INV-3341, Check 1031) take .mono; counts and words stay in Inter. */
export const isRecordId = (label: string) => /^([A-Z]{2,4}-\d+|Check \d+)$/.test(label);

/** One look for every source; a missing record is said in the sentence itself ("No invoice copy…"). */
export const EvidenceChip = ({ label }: { label: string }) => (
  <span className={`src ${isRecordId(label) ? 'mono' : ''}`}>{label}</span>
);

export function SentenceText({ s }: { s: Sentence }) {
  const store = useStore();
  const chips = [...(s.chips ?? []).map((c) => <EvidenceChip key={c} label={c} />), ...(s.missing ?? []).map((c) => <EvidenceChip key={c} label={c} />)];
  // A chip is never alone on a line (amendment 8): it wraps together with the sentence's last word.
  const cut = chips.length ? s.text.lastIndexOf(' ') + 1 : s.text.length;
  return (
    <>
      <WithAmounts text={s.text.slice(0, cut)} />
      {chips.length > 0 && <span className="nowrap"><WithAmounts text={s.text.slice(cut)} />{chips}</span>}
      {s.action && (s.action.href
        ? <a className="inline-act" href={s.action.href}>{s.action.label}</a>
        : <button type="button" className="inline-act"
            onClick={() => store?.showToast({ message: `${s.action!.label} would open a file picker to attach the document. Not in this preview.` })}>{s.action.label}</button>)}
    </>
  );
}
