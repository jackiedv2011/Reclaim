// Hash routes. Builders replace a Stub with their screen here; nothing else needs to change.
import type { ReactNode } from 'react';
import { Payments } from './screens/Payments';
import { VendorPage } from './screens/VendorPage';
import { Vendors } from './screens/Vendors';
import { ApprovePage } from './screens/ApprovePage';
import { Approvals } from './screens/Approvals';
import { Inbox } from './screens/Inbox';
import { Recoveries } from './screens/Recoveries';
import { RecoveryPage } from './screens/RecoveryPage';
import { FindingPage } from './screens/FindingPage';
import { Findings } from './screens/Findings';
import { Home } from './screens/Home';
import { Stub } from './screens/Stub';
import { Ask } from './screens/Ask';
import { Insights } from './screens/Insights';
import { StyleGuide } from './system/StyleGuide';
import type { Route } from './store';

/** `shell: false` renders without sidebar and band (Marco's phone page). */
export function resolve(route: Route): { node: ReactNode; shell?: false } {
  const [top, id] = route.path;
  switch (top) {
    case 'home': return { node: <Home /> };
    case 'findings': return { node: id ? <FindingPage id={id} /> : <Findings /> };
    case 'recoveries': return { node: id ? <RecoveryPage key={id} id={id} /> : <Recoveries /> };
    case 'approvals': return { node: <Approvals /> };
    case 'inbox': return { node: <Inbox /> };
    case 'approve': return { node: <ApprovePage key={id} id={id} />, shell: false };
    case 'ledger':
    case 'payments': return { node: <Payments /> };
    case 'vendors': return { node: id ? <VendorPage id={id} /> : <Vendors /> };
    case 'insights': return { node: <Insights /> };
    case 'ask': return { node: <Ask /> };
    case 'system': return { node: <StyleGuide /> }; // the living style guide (SYSTEM.md)
    default: return { node: <Stub title="Not found" /> };
  }
}
