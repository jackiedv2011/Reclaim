// The 48 px band on the main side: search (opens the palette), Ask Reclaim by name, notifications, avatar.
import { me } from '../data/sample';
import { useStore } from '../store';
import { Icon } from './Icon';
import { IconButton, Kbd } from './primitives';

export function TopBand() {
  const { setPalette, openAsk, ask } = useStore();
  return (
    <div className="band">
      <button type="button" className="search" onClick={() => setPalette(true)}>
        <Icon name="search" />
        <span className="ph">Search</span>
        <Kbd>⌘K</Kbd>
      </button>
      <span className="sp" />
      {!ask.open && (
        <button type="button" className="tbtn" onClick={() => openAsk()}>
          Ask Reclaim <Kbd>/</Kbd>
        </button>
      )}
      <IconButton icon="bell" label="Notifications" />
      <span className="avatar" title={me.full}>{me.initials}</span>
    </div>
  );
}
