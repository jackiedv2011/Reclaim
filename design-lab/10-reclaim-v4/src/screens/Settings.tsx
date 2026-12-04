// #/settings, laid out as Linear 36 (team settings): the settings nav (the tabs) on the --sunken frame, a rounded
// --canvas page with the "‹" crumb, and a centred 640 column of sections: heading + explanation, then a .card group
// whose rows carry a 32 icon tile, title, description and, at the right, a value with a chevron, a picker chip,
// a switch or a ghost button. Drawn with the system. Proof tiers can only be made stricter (D5); "Always a person" rows have no control (D8);
// sending (D11); the monthly email (D12); plan gating (D6). Changes collect until Save.
// `?tab=` picks the tab; `?plan=free` previews the Free plan.
import { useState } from 'react';
import { settingsTabs, TIERS, type Row, type Section, type Tier } from '../data/settings';
import { company, vendorById } from '../data/sample';
import { applyTheme, readTheme, THEMES, type Theme } from '../theme';
import { money } from '../format';
import { useStore } from '../store';
import { RECOVERING } from '../data/derive';
import { Icon, type IconName } from '../components/Icon';
import { Button, IconButton } from '../components/primitives';
import '../styles/settings.css';

type Val = Tier | boolean;

/** What a row button would do. Buttons that leave Reclaim or open a flow this preview does not build say so plainly. */
const ACTION_TOAST: Record<string, string> = {
  window: 'Change would offer 14, 30 or 60 days. This preview keeps 30 days.',
  'send-from': 'Change would leave Reclaim for Google to connect a different mailbox.',
  'send-hours': 'Change would let you pick the days and hours requests may go out. This preview keeps Mon–Fri, 9 AM–5 PM.',
  'plan-current': 'Change plan would open billing to switch between Free and Growth.',
  'tm-marco': 'Change would let you choose which requests need Marco. Today he approves every request.',
  'ds-xero': 'Connect would leave Reclaim for Xero, to sign in and allow read-only access.',
  'ds-file': 'Import a file would open a file picker for a CSV or XLSX export.',
  'pf-growth': 'Upgrade would leave Reclaim for secure checkout: Growth, $15 a month.',
};

/** Linear's settings nav groups the pages under small headings. */
const NAV: { head: string; ids: string[] }[] = [
  { head: 'Checks', ids: ['checks', 'ai'] },
  { head: 'Workspace', ids: ['notifications', 'team', 'plan', 'data'] },
  { head: 'You', ids: ['appearance'] },
];
const TAB_ICON: Record<string, IconName> = { checks: 'shield', ai: 'ask', notifications: 'bell', team: 'team', plan: 'card', data: 'refresh', appearance: 'sun' };

/** The AI tab's rows each say what they do, as Linear 36's AI rows do. */
const AI_ICON: Record<string, IconName> = { 'ai-attach': 'clip', 'ai-prefill': 'form', 'ai-remind': 'bell', 'ai-followups': 'pencil', 'ai-status': 'tag', 'ai-second': 'eye' };

/** The 32 px tile icon for a row, by what the row is about. */
const rowIcon = (id: string): IconName =>
  id.startsWith('tier') ? 'shield' : id.startsWith('ai') ? AI_ICON[id] ?? 'ask' : id.startsWith('fx') ? 'hand' : id.startsWith('mail') ? 'bell'
  : id === 'send-from' ? 'mail' : id.startsWith('send') || id === 'window' ? 'clock' : id.startsWith('plan') || id.startsWith('pf') ? 'card'
  : id.startsWith('tm') ? 'person' : id === 'theme' ? 'sun' : id === 'ds-file' ? 'doc' : id.startsWith('ds') ? 'refresh' : 'search';

const initialValues = (): Record<string, Val> => Object.fromEntries(
  settingsTabs.flatMap((t) => t.sections.flatMap((s) => s.rows))
    .filter((r) => r.control.kind === 'tier' || r.control.kind === 'toggle')
    .map((r) => [r.id, (r.control as { value: Val }).value]),
);

export function Settings() {
  const { route, showToast, figures, recoveries, openAsk } = useStore();
  const [theme, setTheme] = useState<Theme>(readTheme);
  const free = route.query.get('plan') === 'free';
  const tab = settingsTabs.find((t) => t.id === route.query.get('tab')) ?? settingsTabs[0];
  const [saved, setSaved] = useState(initialValues);
  const [draft, setDraft] = useState(saved);
  const changed = Object.keys(draft).filter((k) => draft[k] !== saved[k]);
  const set = (id: string, v: Val) => setDraft((d) => ({ ...d, [id]: v }));
  const q = free ? '&plan=free' : '';

  const save = () => {
    // Undo puts back only the settings this save changed; later edits stay.
    const back = Object.fromEntries(changed.map((k) => [k, saved[k]]));
    setSaved(draft);
    showToast({ message: `${changed.length} ${changed.length === 1 ? 'setting' : 'settings'} saved`, undo: () => { setSaved((x) => ({ ...x, ...back })); setDraft((x) => ({ ...x, ...back })); } });
  };

  const open = recoveries.filter((r) => RECOVERING.includes(r.status));
  const freePlan: Section[] = [{
    title: 'Plan',
    rows: [
      { id: 'pf-free', title: 'Free', desc: 'Every finding in full, one open recovery at a time, no AI. Approvers are free on every plan.', control: { kind: 'fixed', text: 'Current plan' } },
      { id: 'pf-growth', title: 'Growth', desc: '$15 a month. Every recovery at once, Ask Reclaim, automatic sync and more preparers.', control: { kind: 'value', text: '', action: 'Upgrade' } },
    ],
  }];
  const sections = tab.id === 'plan' && free ? freePlan : tab.sections;

  const control = (r: Row) => {
    const c = r.control;
    if (free && c.kind === 'toggle' && c.paid) return <span className="val">On paid plans</span>;
    switch (c.kind) {
      case 'tier': {
        const floor = TIERS.indexOf(c.floor);
        return (
          <label className="chip pick">
            <span>{draft[r.id] as Tier}</span><Icon name="chevD" className="chip-caret" />
            <select aria-label={r.title} value={draft[r.id] as Tier} onChange={(e) => set(r.id, e.target.value as Tier)}>
              {TIERS.map((tier, i) => <option key={tier} value={tier} disabled={i < floor}>{tier}{i < floor ? ' (below the lowest allowed)' : ''}</option>)}
            </select>
          </label>
        );
      }
      case 'toggle': {
        const on = draft[r.id] as boolean;
        return <button type="button" role="switch" aria-checked={on} aria-label={r.title} className="tgl" onClick={() => set(r.id, !on)}><span /></button>;
      }
      case 'fixed': return <span className="val">{c.text}</span>;
      case 'theme': return (
        <label className="chip pick">
          <span>{theme}</span><Icon name="chevD" className="chip-caret" />
          <select aria-label={r.title} value={theme} onChange={(e) => { const t = e.target.value as Theme; applyTheme(t); setTheme(t); }}>
            {THEMES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
      );
      case 'value': {
        const act = () => {
          // Sync now really checks; the synced time stays 6:00 AM because nothing new arrived (sidebar agrees).
          showToast({ message: r.id === 'ds-qbo'
            ? `Checked ${company.source.name} just now. No new payments since the ${company.source.synced} sync.`
            : ACTION_TOAST[r.id] ?? `${c.action} is not in this preview.` });
        };
        if (!c.action) return <span className="val">{c.text}</span>;
        // "Change…" is Linear's value-with-chevron row; any other action is its text button ("Leave team...").
        return c.action.startsWith('Change')
          ? <button type="button" className="val link" aria-label={`${c.action}: ${r.title}`} onClick={act}>{c.text}<Icon name="chevR" /></button>
          : <span className="val">{c.text}<Button kind="ghost" onClick={act}>{c.action}...</Button></span>;
      }
    }
  };

  return (
    <div className="v4-set">
      <nav className="snav" aria-label="Settings">
        <a className="sback" href="#/home"><Icon name="chevL" />Back to app</a>
        {NAV.map((g) => (
          <div key={g.head} className="sgrp">
            <span className="head">{g.head}</span>
            {g.ids.map((id) => settingsTabs.find((t) => t.id === id)).filter(Boolean).map((t) => (
              <a key={t!.id} href={`#/settings?tab=${t!.id}${q}`} className={t!.id === tab.id ? 'sel' : ''} aria-current={t!.id === tab.id ? 'page' : undefined}>
                {t!.id === tab.id && <span className="nav-hl" aria-hidden="true" />}<Icon name={TAB_ICON[t!.id] ?? 'search'} />{t!.label}
              </a>
            ))}
          </div>
        ))}
      </nav>

      <div className="canvas">
        <div className="crumb"><Icon name="chevL" />Settings</div>
        <div className="column" key={tab.id}>
          <h1>{tab.label}</h1>
          {tab.id === 'plan' && free && (
            <p className="expl">
              You have {open.length} recoveries open, with {open.map((r) => vendorById(r.vendorId).name).join(' and ')}. Free runs one at a time:
              each stays workable to the end, and a new request can be approved once one closes. {money(figures['Ready to request'])} is ready to request.
            </p>
          )}
          {sections.map((s) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              {s.explain && <p className="expl">{s.explain}</p>}
              {free && s.paidOnly && <p className="expl">{s.paidOnly} <a href="#/settings?tab=plan&plan=free">See plans <Icon name="arrowUR" /></a></p>}
              <div className="card group">
                {s.rows.map((r) => {
                  const was = r.control.kind === 'tier' && draft[r.id] !== saved[r.id] ? ` Was ${saved[r.id]}.` : '';
                  return (
                    <div className="srow" key={r.id}>
                      <span className="tile"><Icon name={rowIcon(r.id)} /></span>
                      <div className="txt">
                        <b>{r.title}</b>
                        {(r.desc || was) && <span>{r.desc}{was && <em>{was}</em>}</span>}
                      </div>
                      {control(r)}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {changed.length > 0 && (
            <div className="savebar" role="status">
              <span>{changed.length} {changed.length === 1 ? 'change' : 'changes'} not saved</span>
              <Button kind="ghost" onClick={() => setDraft(saved)}>Discard</Button>
              <Button kind="primary" onClick={save}>Save</Button>
            </div>
          )}
        </div>
      </div>

      {/* Linear's bottom status strip: help at the left, the assistant at the right. */}
      <footer className="sstrip">
        <IconButton icon="help" label="Help"
          onClick={() => showToast({ message: 'Help would open Reclaim’s guide. Press / anywhere to ask a question.' })} />
        <Button kind="ghost" onClick={() => openAsk()}><Icon name="ask" />Ask Reclaim</Button>
      </footer>
    </div>
  );
}
