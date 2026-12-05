// Activity. Default: dots on a 1 px rule, actor + verb, time right; the latest dot is filled (RecoveryPage uses it).
// variant "mercury": the drawer's step timeline from mercury/02, oldest first, dots on a rail, the latest a pin.
import type { Event } from '../data/sample';
import { day } from '../format';
import { Icon } from './Icon';

export function Timeline({ events, variant }: { events: Event[]; variant?: 'mercury' }) {
  if (variant === 'mercury') {
    const steps = [...events].reverse();
    return (
      <ol className="mf-steps">
        {steps.map((e, i) => {
          const last = i === steps.length - 1;
          return (
            <li key={i} className="mf-step">
              <span className="mf-rail" aria-hidden="true">{last ? <Icon name="pin" /> : <><i /><b /></>}</span>
              <div>
                <p className="t-ui w-medium ink-1">{e.who}</p>
                {/* one meta line, as mercury/02's first step: "Oct 28 at 9:21AM UTC - Mercury Checking ••2502" */}
                <p className="t-label ink-3"><time>{day(e.date)}</time> - {e.verb[0].toUpperCase() + e.verb.slice(1)}{e.quote ? ` · “${e.quote}”` : ''}</p>
              </div>
            </li>
          );
        })}
      </ol>
    );
  }
  return (
    <ul className="tl">
      {events.map((e, i) => (
        <li key={i} className={i === 0 ? 'now' : ''}>
          <span><span className="who">{e.who}</span> <span className="vb">{e.verb}</span></span>
          <time>{day(e.date)}</time>
          {e.quote && <span className="q">{e.quote}</span>}
        </li>
      ))}
    </ul>
  );
}
