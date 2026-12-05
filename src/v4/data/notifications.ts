// The bell: things that happened on your cases, newest first, each opening its record. Read state lasts for the session.
// Built from the live cases' activity after every refresh (onLive). Reclaim's own "flagged it" events are folded into
// one row per import, so a large audit does not bury the people's decisions.
import { useSyncExternalStore } from 'react';
import { findings, onLive, type Finding } from './sample';
import { day } from '../format';

export type Note = {
  id: string; who: string; initials?: string; icon?: 'refresh' | 'pencil' | 'clock' | 'coins';
  text: string; quote?: string; when: string; href: string;
};

const initialsOf = (name: string) => name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('') || '?';

/** Notes from the findings' activity (a recovery's activity is its finding's), newest first. */
export function buildNotes(list: Pick<Finding, 'id' | 'activity' | 'recoveryId'>[]): Note[] {
  const rows: (Note & { date: string })[] = [];
  const flagged = new Map<string, { date: string; verb: string; n: number }>();
  const seen = new Map<string, number>();
  for (const f of list) {
    const href = f.recoveryId ? `#/recoveries/${f.recoveryId}` : `#/findings/${f.id}`;
    for (const e of f.activity) {
      if (e.who === 'Reclaim' && e.verb.startsWith('flagged it')) {
        const k = `${e.date}|${e.verb}`;
        const g = flagged.get(k) ?? { date: e.date, verb: e.verb, n: 0 };
        g.n += 1;
        flagged.set(k, g);
        continue;
      }
      const base = `${f.id}|${e.date}|${e.verb}`;
      const n = (seen.get(base) ?? 0) + 1;
      seen.set(base, n);
      rows.push({ id: `${base}|${n}`, date: e.date, who: e.who, initials: initialsOf(e.who), text: e.verb, quote: e.quote, when: day(e.date), href });
    }
  }
  for (const [k, g] of flagged) {
    rows.push({
      id: `flagged|${k}`, date: g.date, who: 'Reclaim', icon: 'refresh', when: day(g.date), href: '#/findings',
      text: g.n === 1 ? g.verb : g.verb.replace('flagged it', `flagged ${g.n} findings`),
    });
  }
  // Stable sort: same-day events keep the order the case history gave them (newest first).
  return rows.sort((a, b) => b.date.localeCompare(a.date)).map(({ date: _date, ...n }) => n);
}

export let notes: Note[] = [];
export const setNotes = (n: Note[]) => { notes = n; };
onLive(() => setNotes(buildNotes(findings)));

let read = new Set<string>();
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export const markRead = (...ids: string[]) => { read = new Set([...read, ...ids]); emit(); };
export const useRead = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => read);
