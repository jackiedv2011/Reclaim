# 13 · Settings and preferences

Phase 3 reference map, 2026-12-03. Paths relative to `design-lab/`. Mobbin scale E: 1.333.

## What the Reclaim screen must do

Sections (IA): **Checks**, **Data sources**, **AI & automation**, **Plan & billing**, **Team**, **Notifications**.
- **Checks:** each check on/off with its rule as a sentence; proof tiers by risk (Quick check 3 confirmations, Standard, Full, D5); **companies can only tighten**, never loosen below the default.
- **Data sources:** QuickBooks Online connected, synced 6:00 AM, covers Jan 1 – Nov 27, 2026, 1,284 payments; Xero; CSV/XLSX imports with history; disconnect with consequences stated.
- **AI & automation:** per AI behaviour Show vs Auto-apply, where auto-apply is limited to non-money actions and **excludes** dismissing findings, contacting vendors, changing contacts or bank details (D8, D-5). Paid on Free (D6), stated plainly.
- **Team:** preparers (paid seats) and approvers (free, D10); invite state; who approves what.
- **Notifications:** email approvals, digests, reply alerts; sending window / business hours (D11).
- **Plan & billing:** Free (one open recovery) vs paid.

## Primary reference

**`01-reference-library/linear/36-settings-team-ai-section-danger-zone.jpg`** (Linear team settings).

Take:
- **Structure.** Settings replace the app sidebar ("‹ Back to app", grouped nav: Projects, Features, Administration, Your teams); a centred column M: 704–1516 img = **609 CSS**; sections as a small heading ("AI", "Team hierarchy", "Danger zone"), an optional one-line explanation with a Docs link, then **bordered row groups**: icon, title, one-line description, **value + chevron on the right** ("Every 4 weeks, 1 week cooldown ›", "Off ›").
- **Measurement.** Row pitch M: 82–83 img = **~62 CSS** for two-line rows (hlines 129, 212, 405, 488); groups at radius ~6–8 CSS with a 1 px line; ~40 CSS between groups.
- **Behaviour.** AI appears as an ordinary settings group (Agents, Discussion summaries), not a special surface; destructive actions are text buttons in a Danger zone ("Delete…").

Do NOT take: the inset canvas frame (C20); Linear team concepts (cycles, triage).

## Supporting references

| File | Take | Do not take |
|---|---|---|
| `01-reference-library/linear/25-settings-sla-automation-rules.jpg` | **When / Then rules with chip tokens** ("When Priority is Urgent · Then Add SLA of 24 hours"), Cancel / Save inline, an explanatory paragraph and an Enable toggle: the model for Checks rules and proof tiers | Indigo Save and toggle colour |
| `01-reference-library/mercury/38-settings-approval-rules.jpg` | Rule as a sentence ("If amount is greater than or equal to $10.00 → Require Any Admin"), "+ Add Rule", an info callout explaining how two rules interact; settings nav grouped Team / Company / Personal | The lavender info box |
| `01-reference-library/attio/45-settings-members-invite-pending.jpg` | **Team**: search + Filter + "Invite member", rows with access-level chip and state chips ("Invite pending", "Wait to resend"), row menu; settings sidebar grouped Account / Workspace / Data | Uppercase column headers; blue button |
| `01-reference-library/linear/32-triage-intelligence-behavior-settings.png` | **AI behaviour per suggestion type**: "Show" vs "✓ Auto-apply" selects, "Inherited from workspace": exactly the AI & automation page, with Reclaim's D8 exclusions shown as rows that cannot be set to auto-apply | Docs gradient frame; large type in the crop |
| `01-reference-library/mercury/40-settings-integrations.jpg` | **Data sources** as a plain row list (logo, name, one-line description, category) with pill tabs; QuickBooks and Xero rows | Rows without connection state (Reclaim must show connected, last sync, coverage) |
| `01-reference-library/ai-products/claude/19-settings-connector-detail-tool-permissions.png` | A connector detail page: back link, name with icon, one paragraph on what it can do and a safety line, one **Enabled** toggle row, then a "Tool permissions" section in plain words | The Claude settings nav and its large type; linking out to another app for permissions |
| `01-reference-library/ramp/59-integration-monitoring-dashboard.png` | **Sync health** for data sources: three KPI tiles (success rate, fail rate, failed runs), one red strip naming the failing sync with a failure breakdown, then a table with success rate, run counts and a small recent-runs strip with last-run time | Coloured KPI icons; red/green run blocks at full saturation; Ramp sizes |

Late additions from acquisition B (2026-12-03): Claude 19, Ramp 59. Primary unchanged.

## Principles that apply

- **P3:** row groups use one `--line` and radius 10 only where a group needs a container; otherwise label + help left, control right, one hairline between groups (Attio 31).
- **P1 / P2:** section headings 15 / 500, row titles 13 / 400, descriptions 13 `--ink-3`; one 28 px page title.
- **P13:** reading column ~600–640 CSS centred.
- **P5:** toggles use ink, not green; the one green fill is Save when there are unsaved changes.
- **P10:** destructive actions are risk-ink text, never filled.

## Reclaim-specific needs no reference covers

- **"Can only tighten"** (D5): a control whose minimum is the default, with the locked floor shown; no reference expresses a one-way setting.
- **D8 non-negotiables** displayed as fixed rows in AI & automation (visible, not configurable).
- **Approver role is free** next to paid preparer seats (D10, D6).
- Sending window and the customer's own mailbox connection (D11).

## Recreation candidate

**`01-reference-library/linear/36-settings-team-ai-section-danger-zone.jpg`** · scale E: 1.333. Regions: `regions/36-settings-team-ai-section-danger-zone.json`.

```json
[{"name":"settings-sidebar","x":0,"y":0,"w":309,"h":1200},
 {"name":"back-link","x":320,"y":25,"w":120,"h":35},
 {"name":"column","x":704,"y":0,"w":812,"h":1080},
 {"name":"row-with-value","x":704,"y":130,"w":812,"h":82},
 {"name":"section-heading-ai","x":720,"y":270,"w":100,"h":40},
 {"name":"ai-group","x":704,"y":323,"w":812,"h":168},
 {"name":"select-row","x":704,"y":630,"w":812,"h":82},
 {"name":"danger-zone","x":704,"y":775,"w":812,"h":300}]
```

Most important: `ai-group` (row anatomy and group border), `row-with-value` (right-aligned value + chevron), `column` width.

## Gaps still unfilled

- No settings page with a **one-way (tighten-only)** control.
- No data-source page showing sync time, coverage and record counts together (Ramp 59 has run health and last-run time; Claude 19 has the enable and permission row; neither shows coverage).
- Plan & billing with a feature limit stated in plain words (not captured from Mercury/Linear/Attio).
