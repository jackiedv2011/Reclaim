// Questions asked in this session that matched no prepared thread. Kept outside the Ask page so the sidebar's
// "Recent questions" (Claude's Recents) lists them too.
import { useSyncExternalStore } from 'react';

export type Asked = { id: string; question: string };
let asked: Asked[] = [];
const subs = new Set<() => void>();

export function addAsked(question: string): string {
  const id = `c-${asked.length + 1}`;
  asked = [...asked, { id, question }];
  subs.forEach((f) => f());
  return id;
}
export const useAsked = () => useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => asked);
