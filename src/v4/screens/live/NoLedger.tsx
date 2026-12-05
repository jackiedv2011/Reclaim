// The ledger-backed pages (Home, Findings, Recoveries, …) before there is a ledger: one way in, by import or the
// sample. AuditApp returns this from host.slot while no audit or sample is open.
import { useEffect } from 'react';
import { useOptionalAuth } from '@/lib/auth/AuthContext';
import { Icon } from '../../components/Icon';
import { PageTitle } from '../../components/PageTitle';
import { Button } from '../../components/primitives';
import { navigate, useHost, useStore } from '../../store';
import './live.css';

export function NoLedger({ running, onSample }: { running: boolean; onSample: () => void }) {
  const host = useHost();
  const { route } = useStore();
  const auth = useOptionalAuth();
  const signedIn = !!auth?.user && !auth.user.isGuest;
  // A link to one finding or case has nothing to open yet.
  const deep = !!route.path[1] && (route.path[0] === 'findings' || route.path[0] === 'case');
  useEffect(() => { if (deep) navigate('#/home', true); }, [deep]);
  const off = running || !host.canImport;
  return (
    <div className="page lv">
      <div className="phead"><PageTitle title="Start your first audit" /></div>
      <div className="lv-body">
        <section className="card lv-start" aria-label="Start your first audit">
          <p>Reclaim reads a CSV export of your payments, or your QuickBooks company, and checks every payment. Nothing goes to a vendor unless you approve it.</p>
          <div className="lv-start-row">
            <Button kind="primary" onClick={host.importPayments} disabled={off}><Icon name="inbox" />Import payments</Button>
            {signedIn && <a className="link" href="#/settings?tab=connections">Connect QuickBooks</a>}
          </div>
          <div className="lv-start-row">
            <Button onClick={onSample} disabled={off}>Try the sample ledger</Button>
            {/* src/data/sample-ledger-source.csv */}
            <span className="lv-sub">80 payments to 12 vendors from a made-up café, with mistakes planted in them.</span>
          </div>
        </section>
      </div>
    </div>
  );
}
