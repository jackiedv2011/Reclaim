# Reclaim V3 tokens

Phase 6a, 2026-12-03. The values live in `tokens.css` (custom properties, whole CSS px). This file gives each value a one-line source, settles the five questions the studies reopened, and lists the founder questions that remain open with a reversible default.

**Source notation.** `REC <id> --token value` = the reviewed token block of a coded recreation in `04-coded-recreations/<id>/index.html` (strongest evidence: measured at the calibrated 1.2698, rebuilt as real layout, checked in Phase 5). `VT` = `02-design-studies/visual-taste.md`, `COL` / `TYP` / `SPC` / `INT` / `AI` = the studies. **M:** measured, **E:** estimated or chosen. "Computed" = WCAG contrast computed from the hex.

**Excluded evidence (Phase 5 reviewers).** Mercury 25's toolbar button widths (`--ctl-w-*`) are fitted to the reference one by one, and Ramp 39's `--snap-*` nudges and `--hair .625px` exist only for rendering at 1.6. Neither is a system value and no V3 token is derived from them. Ramp contributes ratios and workflow only, never an absolute size (VT review rule), with one exception noted where Ramp 39's 720 column agrees with a Mercury-family or Perplexity measurement.

---

## Questions the studies reopened: decisions

| Question | Choice | Reason |
|---|---|---|
| **Body text 13 vs 14** | **14 / 20** | After scale calibration Linear is the only 13 px product. Attio is 14 (REC `attio-27-ask-panel --t-body 400 14px/20px`, width fit 13.87), Perplexity's UI is 14 (REC `perplexity-05-answer --text-ui 14px`), Mercury 15 (REC `mercury-01-table --fs-body 15px`). Attio proves 14 works in a 36 px dense grid, which removes the only argument for 13 (density). Reclaim's people are bookkeepers and an owner on a phone, not developers. Consequence: the scale becomes 12 / 14 / 16 / 20 / 28 / 40, every step at least 14% apart (VT P2); `reading` moves from 15 to 16 so it does not sit 1 px above body. |
| **Nav pitch 36 vs 40** | **40** (36 pill + 4 gap) | It is a measured system twice: Mercury `--nav-item 36px; --nav-gap 4px` (REC `mercury-02-drawer`, M: cap-top pitch 51 img = 40) and Perplexity `--nav-h 40px` (REC `perplexity-05-answer`). 36's only remaining reason was "the nav pill equals the 32 button", which Mercury itself does not do (nav 36, controls 32, wells 40). Seven destinations are a short menu, the airy position (VT C17). With 14 px labels a 36 pill gives 8 px of air above and below, a spacing step. |
| **AI workspace column 680 vs 720** | **720** | 720 is measured exactly in Perplexity (REC `perplexity-05-answer --composer-w 720px`) and agrees with Ramp 39's column (REC `ramp-39-approval --col 720px`); 680 has no measurement behind it. It also equals the detail-page main column, so the product has one content width. Prose inside it still stops at `--w-prose` 640 (about 75 characters at 16 px); tables and the composer use the full 720. |
| **Button radius 6 vs pill** | **Pill** (`--r-full`) for buttons and segmented tabs; **8** for inputs, search, nav and menu items | Mercury's page actions are pills (REC `mercury-24-home-shell --r-pill 999px; --pill-h 32px`) and so is Linear's select (REC `linear-36-settings --r-pill 999px`). 6 px is V2's dominant radius (×40) and the shadcn default, the library tell the founder reacted to (VT C15). Pills also separate an action from a 4 px state tag at a glance. Inputs take Mercury's control radius 8 (REC `mercury-01-table --r-control 8px`), not 6. Reversible: one token. |
| **Drawer overlay vs reflow** | **Overlay** | Mercury's table does not reflow under its drawer; its rules run under the drawer edge (REC `mercury-02-drawer` notes, "The table does not reflow under the drawer"). Overlay keeps rows still during auto-advance (D4), so the eye stays on the verdict. At 1440 the drawer covers x 1032–1432; vendor, type, amount and check result stay in the first ~760 px of the list. The docked Ask Reclaim panel is the opposite case (it is a second workspace, so the page reflows), as in Attio 27 and Notion 15. |
| **Tinted vs neutral greys (C14)** | **Neutral surfaces and lines, green-black ink** | Two of the three lead products are neutral (Linear R−B 0, REC `linear-19-project` "pure neutral"; Attio `#fbfbfb` / `#ededed`, REC `attio-27-ask-panel`). No reference tints toward green, and a 2.4% green step reads as mint on a white page. Reclaim's temperature comes from the ink (`#121613`, green-black, used for 90% of pixels that carry meaning) and from the one green fill. All values are custom, not a library ramp, which was V2's actual fault (two Tailwind families, VT P4). |

---

## Type (Geist; Geist Mono for machine IDs only)

| Token | Value | Source |
|---|---|---|
| `--font` | Geist, local `fonts/geist-latin.woff2` (variable 100–900, has `tnum`) | D9; copied from `04-coded-recreations/perplexity-05-answer/fonts/` |
| `--font-mono` | Geist Mono, self-hosted from `fonts/geist-mono.woff2` (OFL, licence in `fonts/OFL-Geist.txt`; added 2026-12-04, closes review m10) | D9; TYP §9 rule 1. QuickBooks txn ids only, never invoice numbers |
| `--fs-meta` / `--lh-meta` | 12 / 16 | REC `mercury-01-table --fs-meta 12px; --lh-meta 16px`; REC `attio-27-ask-panel --t-small 400 12px/16px` |
| `--fs-body` / `--lh-body` | 14 / 20 | REC `attio-27-ask-panel --t-body 400 14px/20px`; REC `perplexity-05-answer --text-ui 14px; --lh-ui 20px` |
| `--fs-reading` / `--lh-reading` | 16 / 24 | Size: REC `perplexity-05-answer --text-body 16px` (M: Geist, AI answer prose) and REC `attio-27-ask-panel --t-title 16px`. Line height: REC `mercury-25-insights --lh-reading 24px` and REC `linear-19-project` prose 15 / 24. 16 rather than 15 so it does not sit 1 px above the 14 body (principle 1). Re-sourced per `token-sources-review.md` §5; Ramp no longer cited. |
| `--lh-prose` | 26 (for 16 px running prose) | REC `perplexity-05-answer --text-body 16px; --lh-body 26px` |
| `--fs-heading` / `--lh-heading` | 20 / 28 | REC `mercury-01-table --fs-fig 20px; --lh-fig 28px` (summary figures) |
| `--fs-title` / `--lh-title` | 28 / 36 | E: Reclaim choice. Mercury's money-display size (REC `mercury-24-home-shell --fs-figure 28px`, `mercury-02-drawer --fs-amount 28px; --lh-amount 36px`), used for titles too so each page has one display size (VT P2). Measured page titles are 23–26 (REC `linear-19-project --fs-title 23px`, `mercury-01-table --fs-title 25px`), so Reclaim's titles are deliberately larger than any reference. Evidence-backed alternative if titles read loud: 24 title, 28 kept for money (`token-sources-review.md` §1). |
| `--fs-entity` / `--lh-entity` | 40 / 48 | Ramp 39 title-to-body **ratio** 2.86 (REC `ramp-39-approval --t-title 40px` over `--t-body 14px`, one capture) applied to Reclaim's 14 body; line height 48 is E: Reclaim choice (1.2, 8 grid). Optional; no Mercury, Linear or Attio page uses a size this large (`token-sources-review.md` §4). |
| Tracking | 0 at 12–14, −0.005em at 16, −0.01em at 20, −0.02em at 28, −0.025em at 40 | E: Geist's default spacing is loose at display sizes; Mercury drawer title −0.03em (REC `mercury-02-drawer --tr-title`), Ramp −0.012em at 40 |
| `--fw-regular` / `--fw-medium` | 400 / 500, nothing else | VT P1, C3; Mercury 0.333 vs 0.327 darkness (TYP §3); Attio 400 + 500 (REC `attio-27-ask-panel --w-strong 500`) |
| `--fs-mark` | 10 (monogram letters, 500) | REC `mercury-01-table --fs-mark 10px`; VT C3 |
| `--cents` / `--cents-raise` | 0.7em / 0.36em, figures ≥ 20 px only | REC `mercury-01-table --cents .73em; --cents-raise .36em`; VT C13 keeps full cents in tables |
| Case and figures | sentence case; `font-variant-numeric: tabular-nums` on every amount; minus U+2212 | TYP §9 rules 4, 6 |

## Neutrals, surfaces, lines

| Token | Value | Contrast on white | Source |
|---|---|---|---|
| `--canvas` | `#ffffff` | | every reference |
| `--surface-sidebar` | `#fbfbfb` (1.6% step) | 1.035 | REC `attio-27-ask-panel --side: #fbfbfb`, the one measured neutral sidebar on a white canvas. Replaces `#f9f9f9`, which was an average of Mercury and Linear (forbidden). Nav-active `#efefef` on it 1.111, `--ink-3` on it 5.29 (`token-sources-review.md` §3). |
| `--surface-sunken` | `#f4f4f4` | 1.10 | Linear group band `#f3f3f3` (VT P3); Mercury fill `#f0f1f5` (REC `mercury-01-table --fill`) |
| `--surface-hover` | `#f9f9f9` (Δ ≈ 6) | 1.05 | INT §1 Linear hover Δ ≈ 6 |
| `--surface-hover-side` | `#f1f1f1` | | Attio hover `#f1f1f1` (REC `attio-27-ask-panel --hover`) |
| `--surface-selected` | `#f3f3f3` (Δ ≈ 12) + 2 px `--ink-1` bar on the current row | 1.11 | Mercury selected `#f7f7f9` (REC `mercury-02-drawer --selected`); VT C8 (bar for the queue's current item) |
| `--surface-nav-active` | `#efefef` | 1.09 on sidebar | Mercury `#edeef2` (REC `mercury-01-table --nav-active`); Linear `#e5e5e5` (REC `linear-36-settings --nav-sel`) |
| `--ink-1` | `#121613` | 18.3 | COL §9.2 (VT C2); references 17–20 |
| `--ink-2` | `#454c47` | 8.8 | COL §9.2; column headers (VT C1) |
| `--ink-3` | `#646b66` | 5.5 (5.2 on sidebar) | COL §9.2; Attio ink-2 `#5d5f64` (REC `attio-27-ask-panel`) |
| `--ink-4` | `#979d98` | 2.8 | placeholder only; Mercury placeholder `#95969a` (REC `mercury-02-drawer --ink-ph`) |
| `--line-subtle` | `#eeeeee` | 1.16 | in-page rules 1.07–1.16 (COL §7.2); Attio `#ededed`, Mercury `#ececef` |
| `--line` | `#e4e4e4` | 1.27 | Linear control `#e6e6e6` (REC `linear-36-settings --line-ctl`); Attio `#e6e6e6` |
| `--line-float` | `#dcdcdc` | 1.37 | Attio panel edge `#d8d8d8` (REC `attio-27-ask-panel --edge-line`); floating 1.13–1.37 (COL §9.3) |

## Accent

| Token | Value | Allowed uses | Source |
|---|---|---|---|
| `--accent` | `#00fd74` (1.37 on white) | The fill of the **one primary button in view**, and the brand mark. Never text, link, status, chart, progress, toast action, hover, focus or icon | D9; user's V3 direction; COL §7.6 (accent 0.05–0.27% of pixels) |
| `--accent-hover` / `--accent-press` | `#00ea6b` / `#00d862` | the same button only | E: 6% and 11% darker fills of the brand green |
| `--on-accent` | `#08130c` | text and glyph on the green | 13.8:1 computed; COL §9.6 |
| `--focus-ring` | 2 px canvas gap + 2 px `#7a827c` (dark: `#8a918c`, see Dark) | every focusable control | 3.95:1 (WCAG 2.2 non-text ≥ 3); E: no reference focus captured (INT gap) |

The ink green `#00803a` from D9 is **not a V3 token by default** (see founder question 3).

## Status (pale tint + dark text; never green)

| Pair | Fill / ink | Contrast | Used for | Source |
|---|---|---|---|---|
| Risk | `#fdf1ee` / `#9a2b1d` | 6.9 | the "Risk" tag; the one bordered box (bank details changed) with a 1 px `--risk-line`; passive risk words as ink only | COL §9.6; Ramp fraud box fill `#fdf7f1` with a 5.9:1 border (VT P10) |
| Caution | `#fbf3e1` / `#714f0e` | 6.7 | "Needs info" tag; "Can't tell" verdict word as ink only | COL §9.6 warning pair |
| Info | `#eef2f7` / `#2c4a6e` | 8.1 | scheduled send ("Sends 9:00 AM Mon"), sync notices | E: cool counterpart at the same fill lightness as the others (L 94–97%, Attio chips 89–95%, COL §3) |
| Neutral | `#f2f2f2` / `#454c47` | 7.9 | record chips, plan line, "Sample company" | COL §9.6 neutral pair |

Workflow status (D2's ten statuses) is **not** a tint: it is a 12 px drawn progress glyph + the status word in `--ink-2` (`components.md`, "Status glyph"). Tags appear only for exceptions (VT P10), at most one per row.

## Charts

| Token | Value | Source |
|---|---|---|
| `--chart-bar` / `--chart-bar-recent` | `#e4e4e4` / `#b9bdba` | COL §9.6 grey history ramp; Mercury monochrome (VT P5) |
| `--chart-flag` | `--risk-ink` | the 1 px outline of the flagged segment (filled `--risk-fill`) and its label; only the flagged amount is marked, not the whole month (render check: a solid risk-ink month was the loudest object on the page) |
| `--chart-grid` | `#f1f1f1` | Mercury faint grid (CMP §10) |
| No green, no black bar, no gradient fill | | user direction; V2C Vendor 2 |

## Spacing

| Token | Value | Source |
|---|---|---|
| Scale | **4, 8, 12, 16, 24, 32, 48, 64**; 2 and 6 inside controls only | SPC §9; Perplexity `--s-1..4 4/8/12/16` (REC `perplexity-05-answer`); Linear 36 `--section-gap 48px; --page-end 64px` |
| Repeated unit | **24**: page gutter, drawer padding, gap between groups | REC `mercury-01-table --gutter 24px`; REC `mercury-02-drawer --pad 24px` |
| Inline gaps | icon → label 8 in nav and buttons; 6 inside chips | REC `linear-19-project --chip-inner 8px; --icon-gap 6px` (two tiers, notes finding 8) |
| Prose rhythm | 16 between blocks, 8 inside a topic | REC `perplexity-05-answer` "16 between topics, 8 inside a topic" |
| Sections | 48 between page sections; 16 from a heading to its group | REC `linear-36-settings --section-gap 48px; --head-gap 15/16` |

## Radii

| Token | Value | Source |
|---|---|---|
| `--r-tag` | 4: tags, record chips, checkboxes, keycaps | REC `perplexity-05-answer --r-cite 4px`; REC `mercury-02-drawer --r-key 4px; --r-check 4px` |
| `--r-control` | 8: inputs, search, nav pill, menu items, row fills | REC `mercury-01-table --r-control 8px`; REC `mercury-24-home-shell --r-nav 8px` |
| `--r-mono` | 6 at 20 px (8 at 32 px) | REC `mercury-01-table --r-org 6px` |
| `--r-surface` | 12: drawer, menus, toasts, draft card, settings group | REC `mercury-02-drawer --r-drawer 12px`; REC `linear-19-project --r-canvas 12px` |
| `--r-modal` | 16 | COL §9.5 (Stripe modal 16.8) |
| `--r-full` | buttons, segmented tabs, avatars, dots | REC `mercury-24-home-shell --r-pill 999px`; decision above |

## Elevation

| Level | Token | Used for | Source |
|---|---|---|---|
| 0 | `none` | everything in the page | every reference |
| 1 | `0 1px 5px rgb(18 22 19 / .05)` + `--line-float` edge | drawer, docked panel | REC `mercury-02-drawer --shadow-drawer 0 1px 5px rgba(20,20,40,.05)` (M: ≈5 img px ramp, peak ≈4%), recoloured to the ink |
| 2 | `0 8px 24px -8px rgb(18 22 19 / .12), 0 1px 2px rgb(18 22 19 / .04)` + `--line-float` | menus, popovers, toasts, record-chip preview | COL §9.4; Mercury menu ~22 px reach at 7.5% (VT P6) |
| 3 | `0 24px 48px -16px rgb(18 22 19 / .20)` + scrim `rgb(14 20 16 / .24)` | modal (rare) | COL §9.4; Stripe ~47 px |
| composer | `0 2px 10px rgb(18 22 19 / .06)` | AI workspace composer only | REC `perplexity-05-answer --shadow-composer 0 2px 10px rgb(0 0 0 / 8%)`, lightened because Reclaim's canvas is white, not paper |

## Rows and components

| Token | Value | Source |
|---|---|---|
| `--row-dense` | 36: Payments ledger, tables inside AI answers | Attio grid 36 at 14 px (VT C16; REC `attio-27-ask-panel` rows); Stripe ledgers 36 |
| `--row` | 44: one-line list row (14 px text, 20 px monogram) | Linear and Stripe 44 (VT C16; Stripe 09 55.9 img = 44.0, `SCALES.md`); REC `mercury-02-drawer --foot-row 44px` |
| `--row-control` | 48: row carrying a 32 px button | VT P8 tallest-item rule; Mercury 50 carries 40 px selects (REC `mercury-01-table --row 50px; --select-h 40px`) |
| `--row-two` | 64: two-line row (Approvals list, Settings rows) | REC `linear-36-settings` two-line row (padding 14, title 13/20, description 12/16, rule pitch 64 + 1); Ramp's calibrated two-line rows are also 64 (SPC §4, ratio use only). The old 56 was E: Reclaim choice (20 + 16 text + 10 padding each side, 1 px from Linear 10's 57) and its first citation traced to Ramp read at the wrong scale (`token-sources-review.md` §6). **Tested 2026-12-04** on the `#/approvals` render, 56 vs 64 side by side: at 56 the selected row's fill sits tight around the two lines (10 px each side) and the list reads denser than the approval card beside it; at 64 the 14 px padding gives the selected fill and its left bar room, and the list matches Linear 36's settings rows that Settings also uses. **64 kept**, because it reads calmer and is the value with a recreation behind it. |
| `--head-row` / `--foot-row` | 36 / 44 | REC `mercury-01-table --head-row 41px` (Mercury carries an 18 px checkbox; Reclaim's header carries only 12 px text); REC `mercury-02-drawer --foot-row 44px` |
| `--fact-pitch` / `--fact-label` | 28 / 96 | REC `linear-19-project --row 28px`; Linear's shared value edge (notes finding 7, `--value-x 88px`) rounded to fit "Bill number" at 14 px |
| `--control-sm` / `--control` / `--control-lg` | 28 / 32 / 44 | REC `linear-19-project --btn 28px`; REC `mercury-01-table --control 32px`, `perplexity-05-answer --control-h 32px`; 44 = phone touch target (WCAG 2.5.5) |
| `--icon` / `--icon-stroke` | 16 / 1.25 | REC `linear-19-project --icon 16px`; CMP §17 (Mercury 1.2, Linear 1.3) |
| `--mono-sm` / `--mono-lg` | 20 / 32 | VT P9; REC `mercury-01-table --logo 28px` (Reclaim's monogram is smaller: letters, not logos) |
| `--check` | 14 | CMP §16.10; Linear 15 on hover |
| `--tag-h` / `--chip-h` | 20 / 20 | REC `perplexity-05-answer --lh-cite 20px` (pill 20 high); Mercury Failed tag 50×20 (VT P10) |

### Added in Phase 6b (working preview)

Values that `components.md` already specifies but `tokens.css` did not name, so the preview can stay free of px literals.

| Token | Value | Reason |
|---|---|---|
| `--control-xs` | 24 | Toast Undo is an "outline pill 24" (components.md, Toast) |
| `--glyph` | 12 | Status glyph is "a 12 px drawn circle" (components.md, Status glyph) |
| `--tl-dot` | 9 | Timeline "9 px dot on the rule" at x 4: odd, so it centres on a 1 px rule |
| `--mark` | 24 | Brand mark in the switcher row, "mark 24" (components.md, Sidebar) |
| `--hair` | 1 | Every rule, edge, outline and dashed mark; one name so no 1 px literal is scattered through the CSS |
| `--search-w` | 480 | Band search "max 480" (components.md, Top band) |
| `--returned` | `#00803a` (5.0:1 on white; dark `#3ccf7a`, not checked) | Amendment 1 (D9: green means primary action **and money proven back**). Text or a mark only, never a fill: the Returned figure, its step and its dot |
| `--dash-unconfirmed` | `var(--ink-3)` (5.5:1) | Amendment 10: the dashed "not yet confirmed" mark moves from `--ink-4` (2.8:1) to the next darker grey, at least 3:1 |

Key hints are plain grey text after the label (amendment 9), so the keycap height token added earlier in Phase 6b was removed.

## Shell and widths

| Token | Value | Source |
|---|---|---|
| `--sidebar-w` | 224 | VT C17 (holds "Copper Kettle Café" + chevron and right-aligned counts); Mercury 216–220 (REC `mercury-02-drawer --sidebar-w 216px`, `mercury-01-table 220px`) |
| `--nav-item` / `--nav-gap` | 36 / 4 (pitch 40) | REC `mercury-02-drawer --nav-item 36px; --nav-gap 4px`; decision above |
| `--band` | 48 | REC `attio-27-ask-panel --bar-h 48px` (M: 48.0, hairline across all columns). Height only: REC `mercury-01-table`, `mercury-25-insights --top-h 48px` (Mercury's older shell, unruled) and Linear 36's settings band. Mercury's hairlined band is 64 (`token-sources-review.md` §2). |
| `--gutter` | 24 left = 24 right | REC `mercury-01-table --gutter 24px` |
| `--title-row` / `--tab-row` | 56 / 40 | VT C4; REC `perplexity-05-answer --header-h 56px` (56 band, here a title row) |
| `--drawer-w` / `--drawer-inset` | 400 / 8 | VT C6 (label 96 + two value columns of 128 + 2 × 24 = 400); REC `mercury-02-drawer --drawer-w 394px; --drawer-inset 7px` (8 is the spacing step) |
| `--drawer-head` / `--drawer-foot` / `--drawer-pad` | 48 / 56 / 24 | VT C11, C6 (32 button + 12 + 12); REC `mercury-02-drawer --pad 24px` |
| `--panel-w` | 360 | REC `attio-27-ask-panel --panel-w 360px` (M: 359.9, corrects ai-layer §2a's 343) |
| `--toast-h` | 44 | VT C7 |
| `--menu-w` / `--palette-w` | 240 / 640 | CMP §17 (220–260); Mercury 41 palette |
| `--w-home` | 960 | REC `mercury-24-home-shell --column 969px`, on the 8-grid |
| `--w-main` + `--w-rail-gap` + `--w-rail` | 720 + 48 + 280 | VT P13; Linear 796 + 389 rail (REC `linear-19-project --doc-max 796px; --rail-w 389px`) narrowed so the case page fits beside a 224 sidebar at 1440 |
| `--w-settings` | 640 | REC `linear-36-settings --col-w 640px` |
| `--w-ai` | 720 | REC `perplexity-05-answer --composer-w 720px`; decision above |
| `--w-prose` | 640 | SPC §7 characters per line; Linear settings 640 |
| `--w-phone` | 390 | V2 approval artboard; iPhone 15 width |

## Motion

No reference in the library has motion captures (INT §12), so these are **E: chosen values**, built on INT's observed rule that content is replaced in its own slot without moving its surroundings.

| Token | Value | Used for |
|---|---|---|
| `--dur-instant` | 80 ms | hover fill, button press |
| `--dur-quick` | 140 ms | drawer content swap on auto-advance (cross-fade in place, no slide), menu open, chip appear |
| `--dur-base` | 200 ms | drawer open (8 px x-offset + fade), docked panel open, toast enter from the bottom edge |
| `--dur-exit` | 140 ms | anything leaving (exits are faster than entrances) |
| `--ease-out` / `--ease-in` | `cubic-bezier(.2,0,0,1)` / `cubic-bezier(.4,0,1,1)` | entering / leaving |
| `--toast-time` | 7000 ms, paused on hover | reversible toasts (INT §5: 6–8 s) |
| `--send-delay` | 30 s | send-with-undo toast (D11; V2 copy "30 seconds to undo") |
| Reduced motion | all durations 0 | `prefers-reduced-motion` |

## Dark

`:root[data-theme="dark"]` in `tokens.css` carries a first set (canvas `#0e100f`, sidebar `#090b0a`, inks `#f2f4f2` / `#b4bbb6` / `#8a918c`, lines `#1e211f`–`#303431`, accent unchanged), from COL §9.7.

**Phase 7 fix (M6), 2026-12-04:**
- **Reachable.** The same set now also applies under `@media (prefers-color-scheme: dark)` to `:root:not([data-theme="light"])`, so the OS setting works. Settings → Appearance (System / Light / Dark) sets `data-theme` on `<html>`; System removes it. D9 keeps light/dark as a user preference.
- **Dark `--focus-ring`:** 2 px canvas gap + 2 px `#8a918c` (dark `--ink-3`), 5.9:1 on `#0e100f`. The gap is `var(--canvas)`, never a fixed white. Reason: the light ring's `#7a827c` was chosen against white; on the dark canvas the dark ink-3 is the matching step.
- **`color-scheme: dark`** in both blocks, so native controls and scrollbars follow.
- **Canvas kept at `#0e100f`.** D9 says "true-black dark mode"; whether to move to `#000000` is founder question Q8 in the Phase 7 fixes, not a builder call.
- Rendered on Home, Findings, the drawer, Ask and Settings (`07-reclaim-v3/screens/dark-*.png`).

---

## Founder questions still open

Each has a default that this token set and `token-sheet.png` use, and each default can be reversed by changing one or two tokens.

1. **Primary button: bright green (D9) or ink black with green kept for the brand mark?** *(D9, VT D-3)* Default: **green**, because D9 is settled and the user's V3 note says "green only on buttons". Reversal: point the primary button at `--ink-1` / `#ffffff`. The sheet shows both side by side.
2. **Display face for page titles, or Geist everywhere?** *(D9, VT D-4)* Default: **Geist everywhere**. Reversal: one `--font-display` for `--fs-title` and `--fs-entity` only (a free face such as Inter Display). The sheet's title row is the test: if it still reads as a Vercel template after this system, ask.
3. **Money proven back in ink green (`#00803a`, as D9 worded it) or no green outside buttons?** Default: **no green outside buttons**, following the user's V3 direction; returned money is ink, labelled "Returned". Reversal: one token on the Returned figure and the returned segment of the recovery sequence.
4. **Verdict vocabulary** *(VT C9, D-1)*. Default: three words for every check, **Holds up · Doubtful · Can't tell**, always followed by the sentence that says why. They avoid D2's status words and finding-type words ("Possible duplicate"). Reversal: per-check vocabularies in copy only.
5. **List footer wording** *(VT D-2)*. Default: **count only** ("9 findings"). No money figure in a footer.

Settled here, but the founder may still overrule: pill buttons (C15), body 14, nav pitch 40, neutral surfaces (C14).
