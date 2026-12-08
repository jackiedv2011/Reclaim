// What a confirmed finding needs next, when nothing on V4's own screens can do it (Q20): a finding becomes a recovery
// only once its evidence is recorded on the full case, and the full case was reachable only from a recovery.
import { findingById } from '../data/sample';
import { useHost, useStore } from '../store';

/** The link to the full case for a confirmed finding with no recovery yet; nothing otherwise. */
export function useCaseNextStep(id: string): { href: string; label: string } | null {
  const { statuses, recoveries } = useStore();
  const host = useHost();
  const f = findingById(id);
  if (!f || statuses[id] !== 'Investigating' || recoveries.some((r) => r.findingId === id) || !host?.caseProps(id)) return null;
  return { href: `#/case/${id}`, label: f.track === 'Recoverable' ? 'Add evidence to ask for the money' : 'Open the full case' };
}

export function CaseNextStep({ id }: { id: string }) {
  const step = useCaseNextStep(id);
  if (!step) return null;
  return (
    <section className="mf-group">
      <p className="mf-label t-label ink-3">Next step</p>
      <a className="btn secondary" href={step.href}>{step.label}</a>
    </section>
  );
}
