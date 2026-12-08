// First run for a new account: the business name its vendor letters carry, then a way in (import or the sample).
// Saved through saveOnboarding, which also marks setup as seen; skipping marks it seen and leaves the name as it was.
import { useId, useState } from 'react';
import { useOptionalAuth } from '@/lib/auth/AuthContext';
import { emptyProfile } from '../../../../server/onboarding.ts';
import { Icon } from '../../components/Icon';
import { BrandMark, Button } from '../../components/primitives';
import './live.css';

type Auth = NonNullable<ReturnType<typeof useOptionalAuth>>;

/** Saves the name vendor letters are signed with (AuditApp's sender), keeping any other saved answers. No name: only marks setup seen. */
export const saveBusinessName = (auth: Auth, businessName?: string) => {
  const profile = auth.user?.onboardingProfile ?? emptyProfile();
  return auth.saveOnboarding(businessName === undefined ? profile : { ...profile, businessName: businessName.trim() });
};

export function Setup({ onImport, onSample }: { onImport: () => void; onSample: () => void }) {
  const auth = useOptionalAuth()!;
  const [name, setName] = useState(auth.user?.onboardingProfile?.businessName || auth.user?.company || '');
  const [busy, setBusy] = useState(false);
  const id = useId();
  const finish = (then?: () => void, keepName = true) => async () => {
    setBusy(true);
    // A failed save still lets them in: the name can be set again in Settings.
    await saveBusinessName(auth, keepName ? name : undefined).catch(() => {});
    setBusy(false);
    then?.();
  };
  return (
    <div className="v4">
      <main className="lv-setup" data-testid="setup">
        <BrandMark size={32} />
        <h1>Set up Reclaim</h1>
        <p>One detail, then your first audit.</p>
        <div className="lv-field">
          <label htmlFor={id}>Business name</label>
          <input id={id} className="input" value={name} maxLength={120} aria-describedby={`${id}-note`} onChange={(e) => setName(e.target.value)} />
          <span id={`${id}-note`} className="lv-sub">It appears on the recovery letters you send vendors.</span>
        </div>
        <div className="lv-start-row">
          <Button kind="primary" disabled={busy} onClick={finish(onImport)}><Icon name="inbox" />Import payments</Button>
          <Button disabled={busy} onClick={finish(onSample)}>Try the sample ledger</Button>
        </div>
        <button type="button" className="link" disabled={busy} onClick={finish(undefined, false)}>Skip for now</button>
      </main>
    </div>
  );
}
