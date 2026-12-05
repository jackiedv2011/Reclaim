// One finding, top to bottom: eyebrow → amount → verdict → proof → proof tier (D5) → activity.
// Shared by the drawer and the full page, so expanding changes the frame, not the content.
import { findingById, vendorById } from '../data/sample';
import { isOpen } from '../data/derive';
import { useStore } from '../store';
import { useDecisionEvents } from '../useTriage';
import { Icon } from './Icon';
import { ProofComparison } from './ProofComparison';
import { Timeline } from './Timeline';
import { VerdictSection } from './VerdictSection';
import { Amount, Monogram } from './primitives';

// shortcut: note text lives in this module so it survives drawer → full page; move it to the store if anything else reads it.
const notes: Record<string, string> = {};

/** `titleTag` h1 on the full page, where the eyebrow names the page; p inside the drawer. */
export function FindingDetail({ id, titleTag: Title = 'p' }: { id: string; titleTag?: 'h1' | 'p' }) {
  const f = findingById(id)!;
  const v = vendorById(f.vendorId);
  const { statuses, checks, toggleCheck } = useStore();
  const live = useDecisionEvents(id);
  const initial = f.quickCheck.items.map((i) => i.prefilled);
  const state = checks[id] ?? initial;
  const done = state.filter(Boolean).length;

  return (
    <div className="detail">
      <Title className="eyebrow"><Monogram initials={v.initials} />{v.name} · {f.type}</Title>
      <p className="amount"><Amount cents={f.amount} raised /></p>

      <VerdictSection finding={f} unconfirmed={isOpen(statuses[id])} />

      <section className="dsec">
        <p className="slabel">Proof</p>
        <ProofComparison proof={f.proof} />
      </section>

      <section className="dsec">
        {/* D5 tiers are proof before asking a vendor for money; a Risk finding's list is what to check before paying again, a Prevention finding's is the process fix (D2, m11). */}
        <p className="slabel">{f.track === 'Risk' ? 'Before paying again' : f.track === 'Prevention' ? 'For next time' : f.quickCheck.tier} <span className="ink3 meta">{done} of {state.length} confirmed</span></p>
        <ul className="qcheck">
          {f.quickCheck.items.map((item, i) => item.note ? (
            // D5 Full: "a written note on what was checked and where", so a short text field, done once it has text (n8).
            <li key={item.text} className="qnote">
              <label>
                <span>{item.text}</span>
                <input type="text" className="mp-field" maxLength={200} defaultValue={notes[id] ?? ''} placeholder="What you checked, and where"
                  onChange={(e) => { notes[id] = e.target.value; if (!!notes[id].trim() !== state[i]) toggleCheck(id, i, initial, !state[i]); }} />
              </label>
            </li>
          ) : (
            <li key={item.text}>
              <label>
                <input type="checkbox" checked={state[i]} onChange={() => toggleCheck(id, i, initial)} />
                <span className="box" aria-hidden="true">{state[i] && <Icon name="check" />}</span>
                <span>{item.text}</span>
              </label>
              {item.prefilled && item.source && <span className="src">{item.source}</span>}
            </li>
          ))}
        </ul>
      </section>

      <section className="dsec">
        <p className="slabel">Activity</p>
        <Timeline events={[...live, ...f.activity]} />
      </section>
    </div>
  );
}
