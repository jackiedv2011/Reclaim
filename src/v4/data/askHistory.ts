// Questions asked in this session, with the engine's answer when it had one (session-only, nothing is stored).
// Kept outside the Ask page so the sidebar's "Recent questions" (Claude's Recents) and the docked panel share them.
import { useSyncExternalStore } from 'react';
import type { Thread } from './ask-extra';

export type Asked = { id: string; question: string; thread?: Thread };
let asked: Asked[] = [];
const subs = new Set<() => void>();

export function addAsked(question: string, thread?: Thread | null): string {
  const id = `c-${asked.length + 1}`;
  asked = [...asked, { id, question, thread: thread ? { ...thread, id } : undefined }];
  subs.forEach((f) => f());
  return id;
}
export const askedById = (id: string) => asked.find((a) => a.id === id);
export const useAsked = () => useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => asked);
