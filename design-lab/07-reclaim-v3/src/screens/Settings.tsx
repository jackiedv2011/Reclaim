// #/settings: one 640 column on the page edge, sections as a heading + explanation, rows separated by rules with no
// outer box (amendment 9). Proof tiers can only be made stricter (D5); "Always a person" rows have no control (D8);
// sending from your own email and business hours (D11); the optional monthly email (D12); plan gating (D6).
// Changes collect until Save, the one green in view. `?tab=` picks the tab; `?plan=free` previews the Free plan.
import { useState } from 'react';
import { PageTitle, Tabs } from '../components/PageTitle';
import { Button } from '../components/primitives';
import { settingsTabs, TIERS, type Row, type Section, type Tier } from '../data/settings';
import { company, vendorById } from '../data/sample';
import { applyTheme, readTheme, THEMES, type Theme } from '../theme';
import { money } from '../format';
import { useStore } from '../store';
import { RECOVERING } from '../data/derive';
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

const initialValues = (): Record<string, Val> => Object.fromEntries(
  settingsTabs.flatMap((t) => t.sections.flatMap((s) => s.rows))
    .filter((r) => r.control.kind === 'tier' || r.control.kind === 'toggle')
    .map((r) => [r.id, (r.control as { value: Val }).value]),
);

export function Settings() {
  const { route, showToast, figures, recoveries } = useStore();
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
    if (free && c.kind === 'toggle' && c.paid) return <span className="st-fixed ink3">On paid plans</span>;
    switch (c.kind) {
      case 'tier': {
        const v = draft[r.id] as Tier;
        const floor = TIERS.indexOf(c.floor);
        return (
          <div className="st-seg" role="radiogroup" aria-label={r.title}>
            {TIERS.map((tier, i) => (
              <button type="button" role="radio" key={tier} aria-checked={v === tier} className={v === tier ? 'on' : ''}
                disabled={i < floor} title={i < floor ? `${c.floor} is the lowest allowed` : undefined} onClick={() => set(r.id, tier)}>{tier}</button>
            ))}
          </div>
        );
      }
      case 'toggle': {
        const on = draft[r.id] as boolean;
        return <button type="button" role="switch" aria-checked={on} aria-label={r.title} className={`st-tg ${on ? 'on' : ''}`} onClick={() => set(r.id, !on)} />;
      }
      case 'fixed': return <span className="st-fixed">{c.text}</span>;
      case 'theme': return (
        <div className="st-seg" role="radiogroup" aria-label={r.title}>
          {THEMES.map((t) => (
            <button type="button" role="radio" key={t} aria-checked={theme === t} className={theme === t ? 'on' : ''}
              onClick={() => { applyTheme(t); setTheme(t); }}>{t}</button>
          ))}
        </div>
      );
      case 'value': {
        const act = () => {
          // Sync now really checks; the synced time stays 6:00 AM because nothing new arrived (sidebar agrees).
          showToast({ message: r.id === 'ds-qbo'
            ? `Checked ${company.source.name} just now. No new payments since the ${company.source.synced} sync.`
            : ACTION_TOAST[r.id] ?? `${c.action} is not in this preview.` });
        };
        return <span className="st-val">{c.text && <span>{c.text}</span>}{c.action && <Button size="sm" onClick={act}>{c.action}</Button>}</span>;
      }
    }
  };

  return (
    <div className="page">
      <div className="phead">
        <PageTitle title="Settings" sub={company.name} />
        <Tabs current={tab.id} tabs={settingsTabs.map((t) => ({ id: t.id, label: t.label, href: `#/settings?tab=${t.id}${q}` }))} />
      </div>

      <div className="st-col">
        {tab.id === 'plan' && free && (
          <p className="st-note">
            You have {open.length} recoveries open, with {open.map((r) => vendorById(r.vendorId).name).join(' and ')}. Free runs one at a time:
            each stays workable to the end, and a new request can be approved once one closes. {money(figures['Ready to request'])} is ready to request.
          </p>
        )}
        {sections.map((s) => (
          <section className="st-sec" key={s.title}>
            <h2 className="st-h">{s.title}</h2>
            {s.explain && <p className="st-x">{s.explain}</p>}
            {free && s.paidOnly && <p className="st-gate">{s.paidOnly}<a className="inline-act" href="#/settings?tab=plan&plan=free">See plans</a></p>}
            <div className="st-rows">
              {s.rows.map((r) => {
                const was = r.control.kind === 'tier' && draft[r.id] !== saved[r.id] ? ` Was ${saved[r.id]}.` : '';
                return (
                  <div className="st-row" key={r.id}>
                    <div className="st-tx">
                      <span>{r.title}</span>
                      {(r.desc || was) && <span className="d">{r.desc}{was && <span className="ink2">{was}</span>}</span>}
                    </div>
                    {control(r)}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {changed.length > 0 && (
          <div className="st-save" role="status">
            <span>{changed.length} {changed.length === 1 ? 'change' : 'changes'} not saved</span>
            <span className="sp" />
            <Button kind="text" onClick={() => setDraft(saved)}>Discard</Button>
            <Button kind="primary" onClick={save}>Save</Button>
          </div>
        )}
      </div>
    </div>
  );
}
