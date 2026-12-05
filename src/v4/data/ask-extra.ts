// #/ask (the full AI workspace): thread and answer shapes. Threads are what was asked this session, answered by askEngine.ts; nothing is pre-written.
import { type Answer, type Sentence, type VerdictWord } from './sample';

export type Step = { text: string; read: string };
export type Source = { label: string; meta: string; href?: string };
export type Proposal = { text: string; chips: string[]; action: string; href?: string; done: string; link?: { label: string; href: string } };
export type Choice = { name: string; label: string; email: string; note: string };
export type NoteDraft = { subject: string; body: (greeting: string) => string[] };

export type Thread = {
  id: string; question: string; keywords: string[]; asked: string;
  steps: Step[];
  /** The collapsed work line once it has run ("Checked 45 payments and 44 bills"). */
  worked: string;
  /** Where the thread starts: answered, waiting for Run, or paused on a question for the person. */
  initial: 'done' | 'plan' | 'input';
  /** The first run stops at this step with this sentence; Try again then succeeds. */
  failOnce?: { atStep: number; message: string };
  verdict?: VerdictWord;
  lead: string;
  /** A Returned figure inside the lead, set in the returned ink (amendment 1). */
  returned?: string;
  paragraphs: Sentence[];
  table?: Answer['table'];
  proposal?: Proposal;
  input?: { question: string; help: string; choices: Choice[]; action: string; draft: NoteDraft };
  sources: Source[];
  followUps: string[];
};

/** Kept empty for the sidebar's recents, which also lists askHistory; every answered question lives in askHistory now. */
export const threads: Thread[] = [];

/** The questions the answer engine can answer (askEngine.ts). */
export { starters } from './askEngine';
