// Top band: search, then the one action that starts everything (Import payments, the band's only filled button), then
// quieter controls: Ask Reclaim as a text pill, notifications and the account menu (Settings lives in the account menu).
// Import stays in the band at phone width (responsive.css), so a first-time viewer always sees how to add a file.
import { AccountMenu, NotificationsMenu } from './BandMenus';
import { useHost, useStore } from '../store';
import { Icon } from './Icon';
import { Fab } from '../v4/shell/Fab';

export function TopBand() {
  const { setPalette, openAsk, ask, route } = useStore();
  const host = useHost();
  return (
    <div className="band">
      <div className="band-in">
        <button type="button" className="search" onClick={() => setPalette(true)} aria-label="Search">
          <Icon name="search" />
          <span className="search-ph">Search for anything</span>
          <span className="keys"><span className="key">⌘</span><span className="key">K</span></span>
        </button>
        <button type="button" className="btn primary band-import" onClick={host.importPayments} disabled={!host.canImport}
          title={host.canImport ? 'Import a payments file (CSV)' : 'Your role can view this workspace but not import'}>
          <Icon name="plus" /><span className="lbl">Import payments</span>
        </button>
        {!ask.open && (
          <button type="button" className="mm quiet" onClick={() => openAsk()}>
            Ask <span className="key">/</span>
          </button>
        )}
        <NotificationsMenu />
        <AccountMenu />
      </div>
      {/* the floating Ask button (bottom right); not on Ask's own page */}
      {!ask.open && route.path[0] !== 'ask' && (
        <Fab onClick={() => openAsk()} />
      )}
    </div>
  );
}
