// #/system: the living style guide. Every SYSTEM.md token and every component in every state, drawn from system.css
// and components/primitives.tsx only. Values shown are read live from :root, so the theme toggle shows the dark block.
import { useEffect, useState, type ReactNode } from 'react';
import { Icon, ICON_ALIASES, ICON_DRAWINGS } from '../components/Icon';
import { PageTitle } from '../components/PageTitle';
import { Amount, Avatar, Button, Card, Chip, Fields, IconButton, Tabs, Tag } from '../components/primitives';
import { applyTheme, readTheme, THEMES, type Theme } from '../theme';
import './styleguide.css';

const TYPE = [
  ['--t-label', 't-label', '12 / 16 · 400 · 0', 'Column headers, meta, axis, timestamps'],
  ['--t-small', 't-small', '13 / 20 · 400 · 0', 'Secondary lines, help, chips, tags (500)'],
  ['--t-ui', 't-ui', '14 / 20 · 400 · −0.006em', 'Tables, fields, lists, rails, buttons'],
  ['--t-body', 't-body', '15 / 24 · 400 · −0.011em', 'Nav, reading text, email bodies, answers'],
  ['--t-heading', 't-heading', '20 / 28 · 500 · −0.015em', 'Section and card headings, drawer title'],
  ['--t-title', 't-title', '26 / 32 · 400 · −0.02em', 'Page titles'],
  ['--t-figure', 't-figure', '32 / 40 · 400 · −0.02em', 'The main amount on a page, card or drawer'],
] as const;

const COLOURS: [string, [string, string][]][] = [
  ['Ink', [['--ink-1', 'Titles, figures'], ['--ink-2', 'Body and table text'], ['--ink-3', 'Secondary text, headers, idle icons'], ['--ink-4', 'Placeholder, disabled, empty']]],
  ['Surfaces', [['--canvas', 'The page'], ['--sidebar', 'The sidebar'], ['--sunken', 'Bands, frame grey, proof pane'], ['--fill', 'Secondary buttons, chips, selected nav'], ['--hover', 'Row hover'], ['--selected', 'Current row']]],
  ['Lines', [['--line-1', 'Rules, row dividers'], ['--line-2', 'Inputs, chips, outline controls']]],
  ['Accent', [['--accent', 'Primary fill, focus, chart series 1'], ['--accent-hover', 'Primary hover'], ['--accent-ink', 'Links, accent text'], ['--accent-tint', 'Selected chip, Ask surfaces']]],
  ['Status', [['--risk-fill', 'Risk fill'], ['--risk-ink', 'Risk ink, chart flags'], ['--caution-fill', 'Caution fill'], ['--caution-ink', 'Caution ink'], ['--positive-fill', 'Positive fill'], ['--positive-ink', 'Positive ink'], ['--neutral-fill', 'Neutral fill (= --fill)'], ['--neutral-ink', 'Neutral ink (= --ink-2)'], ['--returned', 'The only green text: money back']]],
  ['Charts', [['--chart-1', 'Series 1 (= --accent)'], ['--chart-2', 'History, every other series'], ['--chart-flag', 'Flags (= --risk-ink)']]],
];

const RADII = [['--r-tag', '4 · tags, keycaps, checkboxes'], ['--r-control', '8 · inputs, chips, menu items, nav'], ['--r-card', '12 · cards, drawer, panels, menus, toasts'], ['--r-pill', '999 · every button and tab'], ['--r-circle', '50% · avatars only']];
const SPACE = ['--s-1', '--s-2', '--s-3', '--s-4', '--s-6', '--s-8', '--s-12', '--s-16'];
const ELEVATION = [['--ring', 'Cards'], ['--float', 'Drawer, menus, toasts, popovers, docked panel'], ['--modal', 'Palette']];
const SIZES = [['--row-dense', 'Ledger, answer tables'], ['--row', 'Lists, field rows, Home tables'], ['--row-table', 'Mercury main tables'], ['--control-xs', 'Icon-only in rows, keycaps'], ['--control', 'Every button, chip, input, tab'], ['--control-lg', "The band's search and circles"], ['--control-phone', 'Phone full-width buttons']];

/** Read a custom property from :root, refreshed whenever the theme changes. */
function useTokens(names: string[], theme: Theme) {
  const [v, setV] = useState<Record<string, string>>({});
  useEffect(() => {
    const cs = getComputedStyle(document.documentElement);
    setV(Object.fromEntries(names.map((n) => [n, cs.getPropertyValue(n).trim()])));
  }, [theme]); // names is a module constant
  return v;
}

const ALL = [...COLOURS.flatMap(([, l]) => l.map(([n]) => n)), ...RADII.map(([n]) => n), ...SPACE, ...ELEVATION.map(([n]) => n), ...SIZES.map(([n]) => n)];

const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section className="sg-sec" id={id}><h2 className="t-heading ink-1">{title}</h2>{children}</section>
);
const State = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="sg-state">{children}<span className="t-label ink-3">{label}</span></div>
);

export function StyleGuide() {
  const [theme, setTheme] = useState<Theme>(readTheme());
  const tok = useTokens(ALL, theme);
  const [tab, setTab] = useState('open');
  const pick = (t: string) => { applyTheme(t as Theme); setTheme(t as Theme); };

  return (
    <div className="page sg">
      <div className="phead">
        <PageTitle title="System" sub="SYSTEM.md, drawn live from system.css"
          actions={<Tabs label="Theme" items={THEMES.map((t) => ({ id: t, label: t }))} current={theme} onSelect={pick} />} />
      </div>

      <div className="sg-body">
        <Section id="type" title="Type: Inter, 400 and 500">
          <div className="sg-rows">
            {TYPE.map(([n, cls, spec, use]) => (
              <div key={n} className="sg-type">
                <span className="t-label ink-3 sg-name">{n}</span>
                <span className={`${cls} ink-1`}>{cls === 't-figure' ? <Amount cents={9534250} currency="USD" /> : 'Pacific Produce paid twice'}</span>
                <span className="t-small ink-3">{spec} · {use}</span>
              </div>
            ))}
            <div className="sg-type">
              <span className="t-label ink-3 sg-name">Mono</span>
              <span className="t-ui t-mono ink-2">INV-88213 · CP-5521</span>
              <span className="t-small ink-3">IDs and bill numbers only</span>
            </div>
          </div>
        </Section>

        <Section id="colour" title="Colour">
          {COLOURS.map(([group, list]) => (
            <div key={group} className="sg-group">
              <h3 className="t-ui w-medium ink-2">{group}</h3>
              <div className="sg-swatches">
                {list.map(([n, use]) => (
                  <div key={n} className="sg-swatch">
                    <span className="sg-chip" style={{ background: `var(${n})` }} />
                    <span className="t-small ink-2">{n}</span>
                    <span className="t-label ink-3">{tok[n]} · {use}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </Section>

        <Section id="shape" title="Radii, space, elevation, rows and controls">
          <div className="sg-swatches">
            {RADII.map(([n, use]) => (
              <div key={n} className="sg-swatch">
                <span className="sg-radius" style={{ borderRadius: `var(${n})` }} />
                <span className="t-small ink-2">{n}</span><span className="t-label ink-3">{use}</span>
              </div>
            ))}
          </div>
          <div className="sg-rows sg-gap">
            {SPACE.map((n) => (
              <div key={n} className="sg-space"><span className="t-label ink-3 sg-name">{n} · {tok[n]}</span><span className="sg-bar" style={{ width: `var(${n})` }} /></div>
            ))}
          </div>
          <div className="sg-swatches sg-gap">
            {ELEVATION.map(([n, use]) => (
              <div key={n} className="sg-swatch"><span className="sg-elev" style={{ boxShadow: `var(${n})` }} /><span className="t-small ink-2">{n}</span><span className="t-label ink-3">{use}</span></div>
            ))}
          </div>
          <div className="sg-rows sg-gap">
            {SIZES.map(([n, use]) => (
              <div key={n} className="sg-space"><span className="t-label ink-3 sg-name">{n} · {tok[n]}</span><span className="sg-size" style={{ height: `var(${n})` }} /><span className="t-small ink-3">{use}</span></div>
            ))}
          </div>
        </Section>

        <Section id="button" title="1 · Button">
          {(['primary', 'secondary', 'ghost', 'danger'] as const).map((k) => (
            <div key={k} className="sg-line">
              <span className="t-label ink-3 sg-name">{k}</span>
              <State label="default"><Button kind={k} register={false}>{k === 'danger' ? 'Reject' : k === 'primary' ? 'Approve and send' : 'Edit draft'}</Button></State>
              <State label="hover"><Button kind={k} register={false} className="is-hover">{k === 'danger' ? 'Reject' : k === 'primary' ? 'Approve and send' : 'Edit draft'}</Button></State>
              <State label="focus"><Button kind={k} register={false} className="is-focus">{k === 'danger' ? 'Reject' : k === 'primary' ? 'Approve and send' : 'Edit draft'}</Button></State>
              <State label="disabled"><Button kind={k} register={false} disabled>{k === 'danger' ? 'Reject' : k === 'primary' ? 'Approve and send' : 'Edit draft'}</Button></State>
              <State label="with icon"><Button kind={k} register={false}><Icon name="plus" />New</Button></State>
            </div>
          ))}
          <div className="sg-line">
            <span className="t-label ink-3 sg-name">icon</span>
            <State label="default"><IconButton icon="kebab" label="More" /></State>
            <State label="hover"><IconButton icon="kebab" label="More" className="is-hover" /></State>
            <State label="focus"><IconButton icon="kebab" label="More" className="is-focus" /></State>
            <State label="disabled"><IconButton icon="kebab" label="More" disabled /></State>
            <State label="key hint"><Button kind="secondary" register={false} keyHint="/">Ask Reclaim</Button></State>
          </div>
        </Section>

        <Section id="chip" title="2 · Chip">
          <div className="sg-line">
            <State label="default"><Chip icon="store">Vendor</Chip></State>
            <State label="hover"><Chip icon="store" className="is-hover">Vendor</Chip></State>
            <State label="on"><Chip icon="store" on>Sierra Coffee Supply</Chip></State>
            <State label="no icon"><Chip>Jan 1 – Nov 27</Chip></State>
            <State label="focus"><Chip className="is-focus">Track</Chip></State>
            <State label="disabled"><Chip disabled>Track</Chip></State>
          </div>
        </Section>

        <Section id="tag" title="3 · Tag and 10 · Status line">
          <div className="sg-line">
            <State label="risk"><Tag tone="risk">Failed</Tag></State>
            <State label="caution"><Tag tone="caution">Waiting 12 days</Tag></State>
            <State label="positive"><Tag tone="positive">Approved</Tag></State>
            <State label="neutral"><Tag tone="neutral">With vendor</Tag></State>
          </div>
          <div className="sg-line">
            <span className="status-line"><Tag tone="caution">Waiting</Tag>Marco was asked 3 days ago</span>
          </div>
        </Section>

        <Section id="tabs" title="4 · Tabs">
          <div className="sg-line">
            <Tabs label="Recovery tabs" current={tab} onSelect={setTab} items={[{ id: 'open', label: 'Your turn', count: 2 }, { id: 'marco', label: 'Waiting on Marco', count: 1 }, { id: 'vendor', label: 'With vendors', count: 4 }, { id: 'closed', label: 'Closed' }]} />
          </div>
        </Section>

        <Section id="table" title="5 · Table">
          {([['', '--row-table 50 (Findings, Vendors, Approvals list)'], ['list', '--row 44 (lists, Home tables)'], ['dense', '--row-dense 36 (ledger, answer tables)']] as const).map(([mod, label]) => (
            <div key={mod} className="sg-group">
              <h3 className="t-small ink-3">{label}</h3>
              <table className={`table ${mod}`}>
                <thead><tr><th>Vendor</th><th>Finding</th><th>Status</th><th className="r">Amount</th></tr></thead>
                <tbody>
                  <tr><td><span className="sg-who"><Avatar initials="PP" />Pacific Produce Co.</span></td><td>Duplicate payment</td><td><Tag tone="risk">Paid twice</Tag></td><td className="amt"><Amount cents={218000} currency="USD" /></td></tr>
                  <tr className="is-hover"><td><span className="sg-who"><Avatar initials="NL" />Northwind Linen Service</span></td><td>Possible duplicate <span className="t-small ink-3">· hover</span></td><td><Tag tone="caution">Can’t tell</Tag></td><td className="amt"><Amount cents={124000} currency="USD" /></td></tr>
                  <tr className="on"><td><span className="sg-who"><Avatar initials="SC" />Sierra Coffee Supply</span></td><td>Discount not taken <span className="t-small ink-3">· selected</span></td><td><Tag tone="positive">Holds up</Tag></td><td className="amt"><Amount cents={3840} currency="USD" /></td></tr>
                </tbody>
              </table>
            </div>
          ))}
        </Section>

        <Section id="card" title="6 · Card and 7 · Field rows">
          <div className="sg-cards">
            <Card title="Bank account">
              <Fields rows={[['Bank', 'Bank of Marin ••6612'], ['On file since', '2023'], ['Changes', <span className="ink-4">None</span>]]} />
            </Card>
            <Card>
              <p className="card-label">Paid this year</p>
              <p className="t-figure ink-1"><Amount cents={9534250} currency="USD" /></p>
              <p className="t-small ink-3">45 payments for 44 bills · <span style={{ color: 'var(--returned)' }}>$3,400.00 returned</span></p>
            </Card>
          </div>
        </Section>

        <Section id="avatar" title="8 · Avatar">
          <div className="sg-line">
            <State label="24, rows"><Avatar initials="DM" /></State>
            <State label="32, headers"><Avatar initials="SC" size="lg" /></State>
          </div>
        </Section>

        <Section id="icon" title={`9 · Icon (${ICON_DRAWINGS.length} drawings)`}>
          <div className="sg-icons">
            {ICON_DRAWINGS.map((n) => (
              <div key={n} className="sg-icon"><Icon name={n} /><span className="t-label ink-3">{n}</span></div>
            ))}
          </div>
          <p className="t-small ink-3 sg-gap">Old names that still resolve: {Object.entries(ICON_ALIASES).map(([a, d]) => `${a} → ${d}`).join(' · ')}</p>
        </Section>

        <Section id="panel" title="11 · Panel">
          <div className="panel sg-panel">
            <div className="panel-head">
              <span className="panel-title">Pacific Produce Co.</span>
              <IconButton icon="expand" label="Open full page" />
              <IconButton icon="x" label="Close" />
            </div>
            <div className="panel-body">
              <Fields rows={[['Amount', <Amount cents={218000} currency="USD" />], ['Status', <Tag tone="risk">Paid twice</Tag>], ['Bill', <span className="t-mono">INV-88213</span>]]} />
            </div>
          </div>
        </Section>

        <Section id="email" title="12 · Email">
          <div className="email sg-email">
            <Fields rows={[['From', 'dana@copperkettle.cafe'], ['To', <>Accounts <span className="ink-3">ar@pacificproduce.example</span></>], ['Subject', 'Invoice INV-88213 was paid twice']]} />
            <div className="email-body">
              <p>Hi, we paid invoice INV-88213 on Nov 6 and again on Nov 13.</p>
              <p>Could you refund the second payment of $2,180.00, or credit it against our next bill?</p>
            </div>
            <div className="email-acts">
              <Button kind="primary" register={false}>Send</Button>
              <Button>Edit</Button>
              <Button kind="ghost">Discard</Button>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}
