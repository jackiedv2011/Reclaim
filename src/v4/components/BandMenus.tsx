// The band's two popovers.
// Bell: Attio 10's notifications popover (title, two count tabs, rows of avatar + "who did what" + time). The rows are
// the live cases' activity (data/notifications.ts); a row opens its record and counts as read.
// Avatar: Mercury 23's profile menu: the signed-in person, then Settings, Plans, Appearance and Log out.
import { useState } from 'react';
import { useOptionalAuth } from '@/lib/auth/AuthContext';
import { markRead, notes, useRead, type Note } from '../data/notifications';
import { me } from '../data/sample';
import { navigate } from '../store';
import { applyTheme, readTheme, THEMES } from '../theme';
import { Icon } from './Icon';
import { Avatar, Button } from './primitives';
import { useMenu } from './useMenu';
import '../styles/popovers.css';

function NoteRow({ n, unread, open }: { n: Note; unread: boolean; open: () => void }) {
  return (
    <li>
      <a className={`note ${unread ? 'unread' : ''}`} href={n.href} onClick={open}>
        {n.initials ? <Avatar initials={n.initials} size="lg" /> : <span className="note-i"><Icon name={n.icon ?? 'bell'} /></span>}
        <span className="note-tx">
          <span className="note-what"><b>{n.who}</b> {n.text}</span>
          <span className="note-when">{n.when}</span>
          {n.quote && <span className="note-quote">{n.quote}</span>}
        </span>
        {unread && <span className="note-dot" aria-label="Unread" />}
      </a>
    </li>
  );
}

export function NotificationsMenu() {
  const { open, setOpen, ref, toggle } = useMenu();
  const read = useRead();
  const unread = notes.filter((n) => !read.has(n.id));
  const [tab, setTab] = useState<'unread' | 'all'>('unread');
  const list = tab === 'unread' ? unread : notes;
  return (
    <div className="menu-anchor" ref={ref}>
      <button type="button" className="circ" aria-label={`Notifications${unread.length ? `, ${unread.length} unread` : ''}`} title="Notifications" {...toggle}>
        <Icon name="bell" />
        {unread.length > 0 && <i className="dot" />}
      </button>
      {open && (
        <div className="pop notif" role="dialog" aria-label="Notifications">
          <div className="pop-head">
            <h2>Notifications</h2>
            {unread.length > 0 && <Button kind="ghost" onClick={() => markRead(...unread.map((n) => n.id))}>Mark all as read</Button>}
          </div>
          <nav className="tabs pop-tabs">
            <button type="button" className={tab === 'unread' ? 'on' : ''} aria-pressed={tab === 'unread'} onClick={() => setTab('unread')}>Unread <span className="ct">{unread.length}</span></button>
            <button type="button" className={tab === 'all' ? 'on' : ''} aria-pressed={tab === 'all'} onClick={() => setTab('all')}>All <span className="ct">{notes.length}</span></button>
          </nav>
          {list.length
            ? <ul className="notes">{list.map((n) => <NoteRow key={n.id} n={n} unread={!read.has(n.id)} open={() => { markRead(n.id); setOpen(false); }} />)}</ul>
            : <p className="pop-empty"><Icon name="checkCircle" />{notes.length ? 'You’re all caught up. Older notifications are under All.' : 'Nothing has happened on your findings yet.'}</p>}
        </div>
      )}
    </div>
  );
}

export function AccountMenu() {
  const { open, setOpen, ref, toggle } = useMenu();
  const auth = useOptionalAuth();
  const user = auth?.user ?? null;
  const [theme, setTheme] = useState(readTheme);
  const go = (h: string) => () => { setOpen(false); navigate(h); };
  const name = user && !user.isGuest ? me.full : 'Guest session';
  const nextTheme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  // Same as the old workspace shell: end the session, then the sign-in page.
  const logOut = async () => { setOpen(false); await auth?.logOut(); window.location.href = '/login'; };
  return (
    <div className="menu-anchor" ref={ref}>
      <button type="button" className="circ avatar" aria-label={`Account: ${name}`} title={name} {...toggle}>{me.initials}</button>
      {open && (
        <div className="pop acct" role="menu" aria-label="Account">
          <div className="acct-who">
            <Avatar initials={me.initials} size="lg" />
            <b>{name}</b>
            {me.email && <span>{me.email}</span>}
          </div>
          <div className="acct-grp">
            <button type="button" role="menuitem" onClick={go('#/settings')}>Settings</button>
            <button type="button" role="menuitem" onClick={go('#/settings?tab=team')}>Team</button>
            <button type="button" role="menuitem" onClick={go('#/plans')}>Plans</button>
          </div>
          <div className="acct-grp">
            <button type="button" role="menuitem" className="two" onClick={() => { applyTheme(nextTheme); setTheme(nextTheme); }}>
              <span>Appearance<small>{theme === 'System' ? 'System default' : theme} · switch to {nextTheme}</small></span><Icon name="sun" className="kn" />
            </button>
            {auth && user && (
              <button type="button" role="menuitem" onClick={() => void logOut()}>{user.isGuest ? 'Exit guest session' : 'Log out'}</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
