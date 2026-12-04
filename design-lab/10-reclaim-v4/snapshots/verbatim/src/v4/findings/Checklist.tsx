// The D5 proof checklist as a Mercury field group: one bordered box of 40 px rows (mercury/02 Attachments), an 18 px
// Mercury checkbox per item, the AI-filled source in green. Shared by the drawer and the full page.
import type { Finding } from '../../data/sample';
import { useStore } from '../../store';
import { MIcon } from './MIcon';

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
  const listName = f.track === 'Risk' ? 'Before paying again' : f.track === 'Prevention' ? 'For next time' : f.quickCheck.tier;
  return (
    <div className="mf-fgroup">
      <p className="mf-flabel">{listName}<span className="mf-fcount">{done} of {state.length} confirmed</span></p>
      <ul className="mf-checks">
        {f.quickCheck.items.map((item, i) => item.note ? (
          // D5 Full: "a written note on what was checked and where", so a short text field, done once it has text (n8).
          <li key={item.text} className="note">
            <label>
              <span className="mf-ctext">{item.text}</span>
              <input type="text" className="mf-input" maxLength={200} defaultValue={notes[id] ?? ''} placeholder="What you checked, and where"
                onChange={(e) => { notes[id] = e.target.value; if (!!notes[id].trim() !== state[i]) toggleCheck(id, i, initial, !state[i]); }} />
            </label>
          </li>
        ) : (
          <li key={item.text}>
            <label>
              <input type="checkbox" checked={state[i]} onChange={() => toggleCheck(id, i, initial)} />
              <span className="mf-box" aria-hidden="true">{state[i] && <MIcon name="check" />}</span>
              <span className="mf-ctext">{item.text}</span>
            </label>
            {item.prefilled && item.source && <span className="mf-src"><MIcon name="spark" />{item.source}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
