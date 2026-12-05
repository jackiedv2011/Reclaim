// Activity: dots on a 1 px rule, actor + verb, time right; the latest dot is filled. AI is an actor in words.
import type { Event } from '../data/sample';
import { day } from '../format';

export function Timeline({ events }: { events: Event[] }) {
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
