// The V4 dashboard on live data. AuditApp always renders this (on an empty ledger before the first import).
// system.css first: it must come before every screen stylesheet (they load through App's imports).
import './styles/system.css';
import { useMemo } from 'react';
import { App } from './App';
import './styles/tokens.css';
import './styles/base.css';
import './styles/shell.css';
import './styles/table.css';
import './styles/drawer.css';
import './styles/feedback.css';
import './styles/ask.css';
import './styles/home.css';
import './styles/motion.css'; // last: it sits over every screen's stylesheet
import './styles/responsive.css'; // after motion: narrower windows override the desktop grid
import { applyLive, type LiveInput } from './data/live';
import { HostContext, type Host } from './store';

export type { Host } from './store';

export function LiveWorkspace({ host, ...input }: LiveInput & { host: Host }) {
  // V4 screens read module bindings (data/sample.ts), so they are set before this render's children read them.
  // AuditApp hands over a new Set and new person objects every render, so rebuild only when their contents change.
  const { env, visible, workspaceName, planLabel, user, approver } = input;
  // The day is in the key so "waiting N days" moves on past midnight.
  const key = [...visible].join(',') + '|' + JSON.stringify([user, approver]) + new Date().toDateString();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useMemo(() => applyLive({ env, visible, workspaceName, planLabel, user, approver }), [env, key, workspaceName, planLabel]);
  return (
    <HostContext.Provider value={host}>
      <App key={workspaceName} />
    </HostContext.Provider>
  );
}
