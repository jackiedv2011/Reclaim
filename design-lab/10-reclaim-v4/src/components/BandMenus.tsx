// The band's two popovers.
// Bell: Attio 10's notifications popover (title, two count tabs, rows of avatar + "who did what" + time, a quoted reply
// indented under its row). Reclaim's tabs are Unread / All; a row opens its record and counts as read.
// Avatar: Mercury 23's profile menu (avatar, name and email, then Profile, Notifications, Security, the external links,
// Appearance with its current value, Log out), opening Reclaim's own settings tabs.
import { useState } from 'react';
import { markRead, notes, useRead, type Note } from '../data/notifications';
import { me } from '../data/sample';
import { navigate, useStore } from '../store';
import { readTheme } from '../theme';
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
            : <p className="pop-empty"><Icon name="checkCircle" />You’re all caught up. Older notifications are under All.</p>}
          <a className="pop-foot" href="#/settings?tab=notifications" onClick={() => setOpen(false)}><Icon name="gear" />Notification settings</a>
        </div>
      )}
    </div>
  );
}

export function AccountMenu() {
  const { open, setOpen, ref, toggle } = useMenu();
  const { showToast } = useStore();
  const go = (h: string) => () => { setOpen(false); navigate(h); };
  return (
    <div className="menu-anchor" ref={ref}>
      <button type="button" className="circ avatar" aria-label={`Account: ${me.full}`} title={me.full} {...toggle}>{me.initials}</button>
      {open && (
        <div className="pop acct" role="menu" aria-label="Account">
          <div className="acct-who">
            <Avatar initials={me.initials} size="lg" />
            <b>{me.full}</b>
            <span>{me.email}</span>
          </div>
          <div className="acct-grp">
            <button type="button" role="menuitem" onClick={go('#/settings?tab=profile')}>Profile</button>
            <button type="button" role="menuitem" onClick={go('#/settings?tab=notifications')}>Notifications</button>
            <button type="button" role="menuitem" onClick={go('#/settings?tab=security')}>Security</button>
            <button type="button" role="menuitem" onClick={go('#/settings?tab=plan')}>Plan &amp; billing</button>
          </div>
          <div className="acct-grp">
            <button type="button" role="menuitem" onClick={() => { setOpen(false); showToast({ message: 'Help would open Reclaim’s guide in a new tab. Press / anywhere to ask a question.' }); }}>
              Help &amp; guides<Icon name="arrowUR" className="kn" />
            </button>
          </div>
          <div className="acct-grp">
            <button type="button" role="menuitem" className="two" onClick={go('#/settings?tab=appearance')}>
              <span>Appearance<small>{readTheme() === 'System' ? 'System default' : readTheme()}</small></span><Icon name="chevR" className="kn" />
            </button>
            <button type="button" role="menuitem" onClick={() => { setOpen(false); showToast({ message: 'Log out would end this session and return to sign in. The preview keeps you signed in.' }); }}>Log out</button>
          </div>
        </div>
      )}
    </div>
  );
}
