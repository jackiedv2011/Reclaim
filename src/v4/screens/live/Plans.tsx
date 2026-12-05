// #/plans on live data, drawn with V4's system: the three plans from lib/plans.ts, the comparison, and Free confirmed
// in place. Same props and the same rules as workspace/views/Plans.tsx (Growth and Flat continue to checkout; a guest
// signs up first; leaving a paid plan goes to Settings; in a teammate's workspace the owner's plan applies).
import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { PLANS, PLAN_LABEL, PLAN_PITCH, PLAN_SUCCESS_FEE, planOf, type Plan } from '@/lib/plans';
import { useOptionalAuth } from '@/lib/auth/AuthContext';
import { checkoutUrl } from '@/workspace/views/Plans';
import { Icon } from '../../components/Icon';
import { PageTitle } from '../../components/PageTitle';
import { Button, Tag } from '../../components/primitives';
import './live.css';

/** One row per capability, and which plans include it. Moved from workspace/views/Plans.tsx (not exported there). */
export const COMPARISON: Array<{ label: string; plans: Record<Plan, boolean | string> }> = [
  { label: 'Ledger uploads', plans: { free: 'Unlimited', growth: 'Unlimited', flat: 'Unlimited' } },
  { label: 'All eight checks on every file', plans: { free: true, growth: true, flat: true } },
  { label: 'Findings shown in full', plans: { free: '3 lowest-value per upload', growth: 'Every finding', flat: 'Every finding' } },
  { label: 'Re-audit a ledger you already uploaded', plans: { free: false, growth: true, flat: true } },
  { label: 'Recovery letters', plans: { free: 'Edit and download', growth: 'Edit and download', flat: 'Edit and download' } },
  { label: 'AI-drafted recovery emails', plans: { free: false, growth: true, flat: true } },
  { label: 'Send approved requests from your own Gmail', plans: { free: true, growth: true, flat: true } },
  { label: 'Approvals, follow-ups and partial returns', plans: { free: false, growth: true, flat: true } },
  { label: 'Full case history and accounting closeout', plans: { free: false, growth: true, flat: true } },
  { label: 'Every-vendor report', plans: { free: false, growth: true, flat: true } },
  { label: 'Proposed success fee; billing disabled', plans: { free: 'None', growth: `${PLAN_SUCCESS_FEE.growth * 100}%`, flat: 'None' } },
];

export function Plans({ onStartAudit }: { onStartAudit: () => void }) {
  const auth = useOptionalAuth();
  const isGuest = auth?.user?.isGuest ?? true;
  const workspace = auth?.user?.workspace ?? null;
  // In a teammate's workspace the plan is the owner's: only they change it.
  const teammate = Boolean(workspace && !workspace.personal);
  const current: Plan = auth?.user && !isGuest ? planOf(teammate ? auth.entitlements?.plan : auth.user.plan) : 'free';
  const [freeConfirmed, setFreeConfirmed] = useState(false);

  const continueWith = (plan: Plan) => {
    if (plan === 'free') {
      // Leaving a paid plan is a cancellation, which Settings handles (access runs to the period's end).
      if (current !== 'free') { window.location.hash = '#/settings?tab=plan'; return; }
      setFreeConfirmed(true);
      return;
    }
    // A subscription belongs to an account; a guest creates one first and lands back on checkout.
    window.location.href = isGuest ? `/signup?next=${encodeURIComponent(checkoutUrl(plan))}` : checkoutUrl(plan);
  };

  return (
    <div className="page lv">
      <div className="phead"><PageTitle title="Plans" sub="Every plan runs every check. Prices shown are proposed." /></div>
      <div className="lv-body">
        <section className="lv-sec">
          <p className="expl">A finding is a lead for review, not money owed. Paid plans show every finding and add a self-serve case workflow.</p>
          {teammate && workspace && (
            <p className="lv-note" data-testid="plans-teammate-note">
              {workspace.name} is on {PLAN_LABEL[current]}. {workspace.ownerName} manages its plan, and you work under it while this workspace is open. Your own workspace keeps its own plan.
            </p>
          )}
          <div className="lv-plans">
            {PLANS.map((plan) => {
              const pitch = PLAN_PITCH[plan];
              const isCurrent = current === plan;
              return (
                <article key={plan} className={`card lv-plan ${isCurrent ? 'cur' : ''}`} data-testid={`plans-${plan}`}>
                  <div className="lv-plan-head"><b>{PLAN_LABEL[plan]}</b>{isCurrent ? <Tag>Current plan</Tag> : plan === 'growth' ? <Tag tone="caution">Proposed</Tag> : null}</div>
                  <h3>{pitch.tagline}</h3>
                  <p className="lv-price">{pitch.price}</p>
                  <p className="lv-sub">{pitch.summary}</p>
                  <ul className="lv-checks">{pitch.features.map((f) => <li key={f}><Icon name="check" />{f}</li>)}</ul>
                  <p className="lv-sub">{pitch.note}</p>
                  <Button kind={plan === 'growth' && !isCurrent ? 'primary' : 'secondary'} disabled={teammate || (isCurrent && plan !== 'free')} onClick={() => continueWith(plan)}>
                    {isCurrent ? (plan === 'free' ? 'You’re on Free' : `You’re on ${PLAN_LABEL[plan]}`) : <>Continue with {PLAN_LABEL[plan]}<Icon name="arrowR" /></>}
                  </Button>
                </article>
              );
            })}
          </div>
        </section>

        <section className="lv-sec">
          <h2>Compare the plans</h2>
          <p className="expl">Growth and Flat include the same features. The difference is how you pay.</p>
          <div className="card lv-table">
            <table className="table list">
              <thead><tr><th>Feature</th>{PLANS.map((plan) => <th key={plan}>{PLAN_LABEL[plan]}</th>)}</tr></thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    {PLANS.map((plan) => {
                      const v = row.plans[plan];
                      return <td key={plan}>{v === true ? <Icon name="check" className="lv-yes" /> : v === false ? <span className="lv-no" aria-label="Not included">–</span> : v}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="lv-note">
            Paid pricing is proposed. Automated success-fee billing is disabled while attribution, independent matching, reversals and customer approval are defined. A customer-entered return alone does not create a fee.
          </p>
        </section>
      </div>

      {/* The dialog portals out of .v4, so it carries the class that holds V4's tokens. */}
      <Dialog.Root open={freeConfirmed} onOpenChange={setFreeConfirmed}>
        <Dialog.Portal>
          <Dialog.Overlay className="v4 lv-scrim" />
          <Dialog.Content className="v4 card lv-dialog" data-testid="free-confirmed">
            <Dialog.Title className="t-heading ink-1">You’re all set on Free</Dialog.Title>
            <Dialog.Description className="lv-sub">No card, no trial clock. Upload as many ledgers as you like and Reclaim will run every check on each one.</Dialog.Description>
            <ul className="lv-checks">{PLAN_PITCH.free.features.map((f) => <li key={f}><Icon name="check" />{f}</li>)}</ul>
            <p className="lv-sub">{PLAN_PITCH.free.note}</p>
            <div className="lv-acts">
              <Button kind="ghost" onClick={() => setFreeConfirmed(false)}>Compare paid plans</Button>
              <Button kind="primary" onClick={() => { setFreeConfirmed(false); onStartAudit(); }}>Upload a ledger<Icon name="arrowR" /></Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
