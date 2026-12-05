// Top band, copied from Mercury 24: search well with ⌘ K keycaps, the outlined pill (Mercury's "Move Money" slot carries
// Ask Reclaim), then 40 px circles (Settings in the eye slot, notifications with a dot, avatar), and the floating Command button.
import { AccountMenu, NotificationsMenu } from './BandMenus';
import { navigate, useStore } from '../store';
import { Icon } from './Icon';
import { Fab } from '../v4/shell/Fab';

export function TopBand() {
  const { setPalette, openAsk, ask, route } = useStore();
  return (
    <div className="band">
      <div className="band-in">
        <button type="button" className="search" onClick={() => setPalette(true)}>
          <Icon name="search" />
          <span className="search-ph">Search for anything</span>
          <span className="keys"><span className="key">⌘</span><span className="key">K</span></span>
        </button>
        {!ask.open && (
          <button type="button" className="mm" onClick={() => openAsk()}>
            Ask Reclaim <span className="key">/</span>
          </button>
        )}
        <button type="button" className="circ" aria-label="Settings" title="Settings" onClick={() => navigate('#/settings')}>
          <Icon name="settings" />
        </button>
        <NotificationsMenu />
        <AccountMenu />
      </div>
      {/* Mercury 48's floating Command button (bottom right) opens Ask Reclaim; not on Ask's own page */}
      {!ask.open && route.path[0] !== 'ask' && (
        <Fab onClick={() => openAsk()} />
      )}
    </div>
  );
}
