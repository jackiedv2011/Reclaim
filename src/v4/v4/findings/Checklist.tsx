// The D5 proof checklist as a ruled list of --row items: a checkbox per item, and where Reclaim filled an item, its source as a .src chip.
// Shared by the drawer and the full page.
import { company, type Finding } from '../../data/sample';
import { useStore } from '../../store';

// shortcut: note text lives in this module so it survives drawer → full page; move it to the store if anything else reads it.
const notes: Record<string, string> = {};

export function Checklist({ f }: { f: Finding }) {
  const id = f.id;
  const { checks, toggleCheck } = useStore();
  const initial = f.quickCheck.items.map((i) => i.prefilled);
  const state = checks[id] ?? initial;
  const done = state.filter(Boolean).length;
  // D5 tiers are proof before asking a vendor for money; a Risk finding's list is what to check before paying again,
  // a Prevention finding's is the process fix (D2, m11).
  const listName = f.track === 'Risk' ? 'Before paying again' : f.track === 'Prevention' ? 'For next time' : 'Before you confirm';
  return (
    <section className="mf-group">
      <p className="mf-label t-label ink-3">{listName}<span className="mf-count">{done} of {state.length} ticked</span></p>
      {f.quickCheck.items.some((i) => !i.prefilled) && (
        <p className="mf-hint t-label ink-3">
          {f.quickCheck.items.some((i) => i.prefilled) ? 'Reclaim ticked what your file already shows. ' : ''}
          Tick the rest once you’ve checked your bank statement and bills.
          {company.source.short === 'Sample' ? ' These are sample payments, so just tick them to try it.' : ''}
        </p>
      )}
      <ul className="mf-checks t-ui">
        {f.quickCheck.items.map((item, i) => item.note ? (
          // D5 Full: "a written note on what was checked and where", so a short text field, done once it has text (n8).
          <li key={item.text} className="note">
            <label>
              <span>{item.text}</span>
              <input type="text" className="input" maxLength={200} defaultValue={notes[id] ?? ''} placeholder="What you checked, and where"
                onChange={(e) => { notes[id] = e.target.value; if (!!notes[id].trim() !== state[i]) toggleCheck(id, i, initial, !state[i]); }} />
            </label>
          </li>
        ) : (
          <li key={item.text}>
            <label>
              <input type="checkbox" className="check" checked={state[i]} onChange={() => toggleCheck(id, i, initial)} />
              <span>{item.text}</span>
            </label>
            {item.prefilled && item.source && <span className="src">{item.source}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
