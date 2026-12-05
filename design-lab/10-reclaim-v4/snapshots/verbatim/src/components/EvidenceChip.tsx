// Record chips and the sentence-that-ends-in-its-sources shape (principle 9).
import type { Sentence } from '../data/sample';
import { useStore } from '../store';

export const EvidenceChip = ({ label, missing = false }: { label: string; missing?: boolean }) => (
  <span className={`chip ${missing ? 'missing' : ''}`}>{label}</span>
);

export function SentenceText({ s }: { s: Sentence }) {
  const store = useStore();
  const chips = [...(s.chips ?? []).map((c) => <EvidenceChip key={c} label={c} />), ...(s.missing ?? []).map((c) => <EvidenceChip key={c} label={c} missing />)];
  // A chip is never alone on a line (amendment 8): it wraps together with the sentence's last word.
  const cut = chips.length ? s.text.lastIndexOf(' ') + 1 : s.text.length;
  return (
    <>
      {s.text.slice(0, cut)}
      {chips.length > 0 && <span className="nowrap">{s.text.slice(cut)}{chips}</span>}
      {s.action && (s.action.href
        ? <a className="inline-act" href={s.action.href}>{s.action.label}</a>
        : <button type="button" className="inline-act"
            onClick={() => store?.showToast({ message: `${s.action!.label} would open a file picker to attach the document. Not in this preview.` })}>{s.action.label}</button>)}
    </>
  );
}
