// Where the sample's tutorial stands in this tab (SampleTutorial.tsx reads it). Kept apart so AuditApp can offer the
// tour without importing the component.
export const SAMPLE_TUTORIAL_KEY = 'reclaim.sample-tutorial.v1';
export const SAMPLE_TUTORIAL_EVENT = 'reclaim:sample-tutorial';
export type SampleTutorialState = { phase: 'offer' } | { phase: 'tour'; step: number; findingId?: string; agreedId?: string } | { phase: 'done' };

export const readSampleTutorial = (): SampleTutorialState | null => {
  try { return JSON.parse(window.sessionStorage.getItem(SAMPLE_TUTORIAL_KEY) ?? 'null') as SampleTutorialState | null; } catch { return null; }
};
export const writeSampleTutorial = (s: SampleTutorialState) => {
  try { window.sessionStorage.setItem(SAMPLE_TUTORIAL_KEY, JSON.stringify(s)); } catch { /* private mode: the tour still runs in memory */ }
};

/** Called when the sample is started: the sample offers its tour once it opens (this tab only). */
export function offerSampleTutorial() { writeSampleTutorial({ phase: 'offer' }); }
/** Settings or a link can replay it. */
export function restartSampleTutorial() { writeSampleTutorial({ phase: 'offer' }); window.dispatchEvent(new Event(SAMPLE_TUTORIAL_EVENT)); }
