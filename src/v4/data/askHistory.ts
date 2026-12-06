// Conversations asked in this session, with the engine's answer when it had one (session-only, nothing is stored).
// Kept outside the Ask page so Ask's "Recent chats" and the docked panel share them. One entry per conversation:
// asking the same question again reopens its conversation with a fresh answer instead of adding a second entry.
// Each carries a short title derived locally from the question (askEngine.titleOf): no model, nothing leaves the browser.
import { useSyncExternalStore } from 'react';
import type { Thread } from './ask-extra';
import { titleOf } from './askEngine';

export type Asked = { id: string; question: string; title: string; thread?: Thread };
let asked: Asked[] = [];
let seq = 0;
const subs = new Set<() => void>();
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function addAsked(question: string, thread?: Thread | null, scopeVendorId?: string): string {
  const prior = asked.find((a) => same(a.question, question));
  const id = prior?.id ?? `c-${++seq}`;
  const entry: Asked = { id, question: question.trim(), title: titleOf(question, scopeVendorId), thread: thread ? { ...thread, id } : undefined };
  // The reopened conversation moves to the end (most recent).
  asked = [...asked.filter((a) => a.id !== id), entry];
  subs.forEach((f) => f());
  return id;
}
export const askedById = (id: string) => asked.find((a) => a.id === id);
export const useAsked = () => useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => asked);
/** Tests only: start a session with no conversations. */
export const resetAsked = () => { asked = []; seq = 0; subs.forEach((f) => f()); };
