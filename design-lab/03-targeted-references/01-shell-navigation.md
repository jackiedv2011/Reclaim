# 01 · Application shell and navigation

Phase 3 reference map, 2026-12-03. Paths are relative to `design-lab/`. Scales: Mobbin web captures are E: 1.333 image px per CSS px (1440×900 viewport). Principles P1–P13 and conflicts C1–C21 refer to `02-design-studies/visual-taste.md`.

## What the Reclaim screen must do

- Hold one **company** at the root (D1): a company switcher at the top of the sidebar ("Copper Kettle Café"), a guest sees only the sample company.
- Seven destinations, in this order: Home, Findings, Recoveries, Approvals, Vendors, Payments, Insights; Settings pinned low (Checks, Data sources, AI & automation, Plan & billing, Team, Notifications).
- Counts beside the destinations that hold work (Findings 9 to review, Approvals 1).
- A search field that finds payments, vendors and findings, and hands off to **Ask Reclaim** by name, reachable from every page (D7, C10).
- Show where the data comes from and how fresh it is: "QuickBooks Online · synced 6:00 AM".
- Stay quiet: the shell is the frame for tables and drawers, not a feature.

## Primary reference

**`01-reference-library/mercury/24-home-new-shell.jpg`** (Mercury new shell, Home).

Take:
- **Structure.** Sidebar M: 273 img = **205 CSS** wide, on a faint step from the canvas; the workspace switcher row (avatar mark + name + ⌃⌄) at the top, separated by a short hairline at y≈80 img (60 CSS); a 60 CSS top row holding search (⌘K keycaps), one outlined action and icon buttons. A "Workflows" group label splits the nav into two groups.
- **Measurements.** Nav pitch M: 51 img = **38 CSS** (Home 135, Tasks 186, Transactions 237…), pill-shaped active fill on the current item, 16 px line icons at x≈40 img; content column 482–1712 img = **922 CSS**, centred (P13).
- **Behaviour.** Search sits in the top row, not in the sidebar; the right side of the band carries notifications and the avatar menu.

Do NOT take: the indigo "Move Money" outlined button colour (accent is Reclaim green, fill only, P5); Mercury's 38 nav pitch as-is (C17 fixes 36 = 32 pill + 4 gap); the 205 width (C17 fixes 224 for "Copper Kettle Café" + counts); the band height of 60 (P7 fixes 48); Mercury's blue-violet grey temperature (P4).

## Supporting references

| File | Take | Do not take |
|---|---|---|
| `01-reference-library/attio/15-person-record-activity-timeline.jpg` | One hairline running across sidebar **and** page at the band (P7), search with ⌘K at the top of the sidebar, grouped nav (Records, Lists, Chats) with small group labels, "Ask Attio" as a labelled button in the page header: the named hand-off for Ask Reclaim | Coloured object icons in the nav (blue/orange squares); trial and "Getting started" clutter at the bottom |
| `01-reference-library/linear/01-issue-list-backlog-light.jpg` | Nav density and icon/label alignment (one icon size, one label size), quiet section headers ("Your teams", "Try"), the "Ask Linear" status link in the bottom bar as an always-there AI entry | The inset rounded canvas (C20 chose the Mercury step); the `#f3f3f3` frame |
| `01-reference-library/mercury/41-search-command-palette.jpg` | The palette: scope chips (All, Transactions, Recipients…), grouped results, keyboard footer (Navigate · Open page · Open in new tab), and the **"Command" button inside the input** that hands the query to the AI. Reclaim's version: "Ask Reclaim about "sierra"…" as a labelled row (C10) | A sparkle in the search field |
| `01-reference-library/linear/17-workspace-menu.jpg` | Company switcher menu: settings and invite at top, "Switch workspace" submenu with checked current item and shortcut hints right-aligned ("G then S"), Log out last | Linear's centred empty "Welcome" composer behind it |

## Principles that apply

- **P7 one datum:** one 48 px band across the whole window, hairline at 48, everything centred on y = 24; switcher row and search share that line.
- **P3 surfaces:** sidebar `--surface-sidebar` (2.5% step) + one `--line-subtle` edge; active nav item is a fill (`--surface-nav-active`), never a bar or bold-only change.
- **P1 weight:** nav labels 13 / 400; only the selected item is 500.
- **P5 accent:** no green in the shell except the brand mark.
- **P4 temperature:** green-tinted neutrals (C14 test).
- **P6 elevation:** switcher menu and palette are level 2 (`--line-float`, ~20 px shadow, r 12); palette 640 wide.

## Reclaim-specific needs no reference covers

- A **data freshness line** that is part of the shell (sidebar foot or band): "QuickBooks · synced 6:00 AM". Attio's "Refresh data 9m" chip (`attio/25`) and Airwallex's "Updated on…" lines are the nearest, but neither puts it in the shell.
- The **guest/sample company** state (D1): a persistent, quiet indicator that the company is sample data, with a way to connect real books.
- **Approver-only shell** (Marco, D10): approvers are free and see only Approvals plus a small read-only money summary; no reference shows a reduced-role shell (Airwallex 04 shows only a lighter variant).
- Plan gating for one open recovery on Free (D6) must not appear as locked nav items.

## Recreation candidate

**`01-reference-library/mercury/24-home-new-shell.jpg`** · scale E: 1.333 (1920 img = 1440 CSS; app area 1920×1200, Mobbin band below y 1200). Regions: `regions/24-home-new-shell.json`.

```json
[{"name":"sidebar","x":0,"y":0,"w":274,"h":1200},
 {"name":"workspace-switcher","x":0,"y":0,"w":274,"h":82},
 {"name":"nav-items","x":8,"y":105,"w":260,"h":630},
 {"name":"top-band","x":274,"y":0,"w":1646,"h":82},
 {"name":"search","x":482,"y":14,"w":770,"h":54},
 {"name":"page-title","x":482,"y":105,"w":300,"h":65},
 {"name":"action-pills","x":482,"y":185,"w":1220,"h":48},
 {"name":"balance-card","x":482,"y":258,"w":601,"h":540},
 {"name":"accounts-card","x":1111,"y":258,"w":602,"h":540},
 {"name":"lower-cards","x":482,"y":845,"w":1231,"h":297}]
```

Fidelity matters most in `sidebar`, `nav-items`, `top-band` and `search`; the cards are Home content (see `02-home.md`).

## Gaps still unfilled

- No reference shows a hover or keyboard-focus state on a nav item.
- Linear's Cmd+K **action** palette (distinct from search) is not in the library.
- No collapsed-sidebar state measured (Rillet 18 has one, video-soft).
