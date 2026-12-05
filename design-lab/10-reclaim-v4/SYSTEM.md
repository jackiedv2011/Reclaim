# V4 unified system (binding for the unify pass)

Foundation built: `src/styles/system.css`, components in `src/components/primitives.tsx`, one icon set in `src/components/Icon.tsx`, live style guide at `#/system`. Token names as built: status pairs are `--risk-fill`/`--risk-ink` (and caution, positive, neutral); controls `--control-xs` 24, `--control` 32, `--control-lg` 40, `--control-phone` 44; `--r-circle` 50%; `--field-label` 120; `--panel-head` 56. Mapping notes from the foundation builder: `audit/foundation/MAPPING.md`.

The base is Mercury. Each screen keeps the layout it copied (see `README.md`), but every colour, size, font, radius and component comes from this file. **If something isn't listed here, it doesn't exist.** Ask the orchestrator before adding to this file; never invent a local value.

Every value below goes in **one** file, `src/styles/system.css`, as custom properties. The component classes live in the same file. Screen stylesheets may only *lay out* system components (grid, flex, gaps, widths, positions). They must not set colour, font, size, radius, border or shadow values of their own.

## Brand layer (2026-12-04): Reclaim's own, taken from the landing page

**These values override the Mercury values in the tables below.** The source is `landing-site/styles.css`; `src/styles/system.css` is the truth.

**Type:**
- Geist for text.
- Schibsted Grotesk for titles (28/36, weight 500), headings (20/28, 500) and money figures (32/40, 500).
- Geist Mono for IDs.
- Tabular figures in columns only. The display face spaces out its tabular comma and point.

**Surfaces:**

| Token | Value |
|---|---|
| canvas (paper) | #fcfbf7 |
| sidebar and sunken | #f4f1ea |
| fill | #ebe7de |
| line 1 | #ebe7de |
| line 2 | #dedad0 |

**Ink:** green-black.

| Token | Value |
|---|---|
| ink 1 | #08100c |
| ink 2 | #212a25 |
| ink 3 | #5c5850 |
| ink 4 | #827d73 |

**Accent:**
- Fill: Reclaim green #00fd74, always with ink text on it.
- Links, focus, accent text and returned money: dark green #0a7a3f.
- Tint: pale green #d1ffca.

**Status:**
- Risk: the landing page's vermillion, #fbe3db / #b3301a.
- Holds up and Approved: neutral. Green never marks a status; it means the primary action and money back.

**Charts:** the series is the dark green-grey #212a25; history is #dedad0.

**Ledger inks (founder, 2026-12-04):** four muted hues matched in depth, each with one meaning. Clay #c2593a = to review; ochre #b8862b = prevention; plum #7a4f7a = patterns (Insights, the Home trend line); slate #4a6b8a = vendors and payments. Each has a tint and an ink (`--hue-*`, `--hue-*-tint`, `--hue-*-ink`; dark values in the dark blocks). Green (#0a7a3f, tint #dcefe2) stays money back, vermillion stays risk.
- A hue marks a line, a dot, an icon or an avatar's letters on its tint. **Never a block of colour:** no tinted strips or cards; a chart bar is its tint with a 2 px ink cap.
- Apply with a `.hue-clay|ochre|slate|plum|green|risk` class; `.dot`, `.ink-hue`, `Monogram hue=` and the Home charts read it.
- A vendor keeps one ink everywhere (`vendorHue`, passed to `Avatar`/`Monogram`); people's avatars stay grey.
- App-wide (rolled out 2026-12-04): a finding's type carries its track's dot (`trackHue`: clay recoverable, ochre prevention, vermillion risk); an Insights pattern's icon wears its kind's ink (`LEAK_HUE`); the Insights series is plum, the vendor spend chart slate, recovery progress money green. Flagged chart parts are pale risk with an ink edge. A first, louder pass (orange/cyan/violet/blue as tinted patches) was rejected as blotchy.

**Sidebar (founder, 2026-12-04):** black (#000) in both themes. Items sit in grey-white #b9b9b9 and turn white on hover over #161616; the current page is white on #222 with a green icon. The work area is one sheet beside it, its corners rounded 16 where it meets the sidebar (`--r-sheet`, the one radius beyond the five below). Settings uses the same black nav and sheet.

**Dark mode (founder, 2026-12-04):** neutral black, not the landing page's green-black. The sidebar stays #000; the work area is Linear's near-black #0f1011, with #0a0b0c sunken, #1c1d20 fills and #1f2023 / #2a2c30 lines; ink is Linear's cool #f7f8f8 / #d0d6e0 / #8a8f98 / #62666d. Green stays #00fd74 with ink text; green text is #3ccf7a.

**Mark:** the landing page's stacked-ledger logo (`BrandMark`), shown in the sidebar switcher.

**Ask (founder, 2026-12-04): copied from Claude (claude.ai 01 and 05), then made Reclaim's.** A new question is a greeting with the mark over one centred composer (16 radius, `--float`) with question chips under it. A thread is one 704 column: the question as a grey bubble at the right, Reclaim's one-line "what it read" summary (opens the steps), the answer, four icon actions (copy, good, bad, run again) and an "N sources" toggle, then the mark. A reply composer is pinned at the bottom with a one-line disclaimer. The composer's model-picker slot says what Reclaim reads ("QuickBooks Online · reads only"). Recent questions live in the sidebar as Claude's Recents. Ask has no search band and no rail (the one page besides Home and the chromeless pages that drops the band).

**Sidebar (second pass, 2026-12-04):** light mode is a darker off-white (#efebe3) with ink items, a darker hover (#e6e1d7) and a dark-green mark on the current page; the sheet carries a hairline edge. Dark mode keeps #000.

## Type: Inter only (superseded by the brand layer above)

- **One registration:** `@font-face` family `"Inter"` loads `public/fonts/inter-latin-opsz-wght.woff2` (variable). Delete every other registration: "E-Inter", "V4 Inter", "Inter Linear", Archivo, "E-Geist", DM Sans.
- **Mono:** one, for IDs and bill numbers only. Family `"Mono"` loads `public/fonts/plexmono-400-latin.woff2`.
- **Weights:** 400 and 500 only.
- **Figures:** use `font-variant-numeric: tabular-nums` wherever figures line up.

| Token | Size / line | Weight | Tracking | Use |
|---|---|---|---|---|
| `--t-label` | 12 / 16 | 400 | 0 | column headers, meta, axis, timestamps |
| `--t-small` | 13 / 20 | 400 | 0 | secondary lines, help, chips, tags (tags use 500) |
| `--t-ui` | 14 / 20 | 400 | -0.006em | tables, fields, lists, rails, settings rows, buttons |
| `--t-body` | 15 / 24 | 400 | -0.011em | nav, reading text, email bodies, answers |
| `--t-heading` | 20 / 28 | 500 | -0.015em | section and card headings, drawer title |
| `--t-title` | 26 / 32 | 400 | -0.02em | page titles |
| `--t-figure` | 32 / 40 | 400 | -0.02em | the main amount on a page, card or drawer; cents raised (0.62em, raised 0.38em) |

Set each token as a `font` shorthand plus a `--tr-*` tracking value, or as a pair of classes. Your choice, as long as it is applied the same way everywhere.

## Colour: one cool neutral ramp, one accent

**Ink:**

| Token | Value | Use |
|---|---|---|
| `--ink-1` | #0d0d14 | titles, figures |
| `--ink-2` | #2b2b31 | body and table text |
| `--ink-3` | #6f6e73 | secondary text, column headers, idle icons |
| `--ink-4` | #9c9b9e | placeholder, disabled, empty values |

**Surfaces:**

| Token | Value | Use |
|---|---|---|
| `--canvas` | #ffffff | the page |
| `--sidebar` | #fafbfd | the sidebar |
| `--sunken` | #f5f6f8 | page bands, the Linear/Ramp frame grey, the proof pane |
| `--fill` | #eff0f4 | secondary buttons, chips (on), selected nav, tags (neutral) |
| `--hover` | #f7f8fa | row hover |
| `--selected` | #f2f3f7 | current row |

**Lines:**

| Token | Value | Use |
|---|---|---|
| `--line-1` | #edeef0 | rules, row dividers, section rules |
| `--line-2` | #e3e4e8 | inputs, chips, outline controls |
| `--ring` | `0 0 0 1px #ebebef, 0 1px 2px rgb(20 20 40 / .06)` | cards |

**Accent:** one, indigo.

| Token | Value | Use |
|---|---|---|
| `--accent` | #5266e6 | primary fill, focus, selection, chart series 1 |
| `--accent-hover` | #4558d8 | primary hover |
| `--accent-ink` | #4f5bb3 | links, accent text |
| `--accent-tint` | #eef0fd | selected chip, Ask surfaces |

**Status:** a tint fill with dark ink, never a saturated block.

| Token | Fill | Ink | Use |
|---|---|---|---|
| `--risk` | #fbeef3 | #b0315f | risk, failed, rejected |
| `--caution` | #fbf3e1 | #7a5410 | waiting too long, can't tell |
| `--positive` | #e9f5ee | #1d7048 | approved, holds up |
| `--neutral` | var(--fill) | var(--ink-2) | every other status |

`--returned: #1d7048` is the only green used as text: money proven back and money-in.

**Charts:** series 1 is `--accent`, history and other series are #cfd3dc, and flags use the `--risk` ink. No other chart colours.

Dark mode: Mercury's existing dark block in `tokens.css` maps onto these tokens. Port it, keeping the same names.

## Shape and space

- **Radius:** `--r-tag` 4 (tags, keycaps, checkboxes), `--r-control` 8 (inputs, chips, menu items, nav items, search), `--r-card` 12 (cards, drawer, panels, menus, toasts, canvases), `--r-pill` 999 (every button and every tab), and 50% for avatars and small status or timeline dots only.
- **Space:** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 (`--s-1` … `--s-16`).
- **Elevation:** `--ring` (cards); `--float`, `0 8px 24px -8px rgb(20 20 40 / .14), 0 0 0 1px #e6e7eb` (drawer, menus, toasts, popovers, the docked panel edge); `--modal` (palette).
- **Rows:** `--row-dense` 36 (ledger, answer tables), `--row` 44 (lists, field rows, Linear lists, Home tables), `--row-table` 50 (the Mercury main tables: Findings, Vendors, Approvals list). No other row heights.
- **Controls:** 24 (icon-only in rows, keycaps), 32 (every button, chip, input and tab), 40 (the band's search, its icon circles, and phone full-width buttons at 44).

## Components (classes in system.css; React primitives in `components/primitives.tsx`)

1. **Button `.btn`** (pill, 32 tall, `--t-ui` 500, 0 14 padding):
   - `primary`: `--accent` fill, white text.
   - `secondary`: `--fill` background, `--ink-2` text.
   - `ghost`: transparent background, `--ink-3` text, `--fill` on hover.
   - `danger`: transparent, 1px border in `--risk` ink, `--risk` ink text.
   - `icon`: a 32 circle, ghost.
   - Disabled: the same kind at 40% opacity.
   - One primary per view. Ramp's green "Approve" becomes the primary, and its red "Reject" becomes danger.
2. **Chip `.chip`** (filters and pickers; a select is a `label.chip` with the native `<select>` laid over it; `button`/`label` only). The small source chips that end an AI sentence ("INV-3341", "45 payments") are a separate component, **`.src`**: 20 tall, `--r-tag`, `--fill`, `--t-small` `--ink-2`, Mono for IDs. Rename the old evidence chips to it.
   The filter chip: 32 tall, `--r-control`, 1px `--line-2`, `--t-ui`, an optional leading icon and a trailing ⌄. When on, it uses `--accent-tint` fill with `--accent-ink`.
3. **Tag `.tag`** (status): 20 tall, `--r-tag`, `--t-small` 500, `--risk` / `--caution` / `--positive` / `--neutral` fills. Plain text, with no icons inside tags.
4. **Tabs `.tabs`**: pills, 32 tall, `--t-ui` 500. Selected is `--fill` with `--ink-1`; others are `--ink-3`. An optional count follows in `--ink-3`. Use this for every tab row: the Findings D2 tabs (move them out of the chip menu if that reads cleaner), Recoveries, the recovery page, Approvals and the vendor page.
5. **Table `.table`**: header 36 tall in `--t-label` `--ink-3` with a 1px `--line-1` rule; rows at `--row-table` (or `--row`/`--row-dense` where noted); a `--line-1` divider; `--hover`. Amounts are right-aligned and tabular.
6. **Card `.card`**: `--canvas`, `--r-card`, `--ring`, 24 padding, heading in `--t-heading` or `--t-ui` 500.
7. **Field rows `.fields`**: label column 120 in `--t-ui` `--ink-3`, value in `--t-ui` `--ink-2`, row pitch `--row`. This one style is used in the drawer, rails, the vendor page and Details cards.
8. **Avatar `.avatar`**: a circle at 24 (rows) or 32 (headers), `--fill` background, `--ink-2` initials in `--t-label` 500. People and vendors look the same, and there are no coloured avatars.
9. **Icon**: **one module**, `src/components/Icon.tsx`. Every icon is 16 px on a 16 grid, drawn with a 1.5 stroke in currentColor, round caps. Merge the five icon modules into it: keep one drawing per meaning and delete the duplicates.
10. **Status line**: a status is always a `.tag`, beside an optional `--t-small` `--ink-3` sentence. This replaces the Linear diamonds, Ramp's clock chips and any coloured dots.
11. **Panel `.panel`** (one placement rule in system.css: inset 8 from the right and bottom, below the top band; at the window top on Settings and the finding page. The drawer and payment panel float over the page; the docked Ask panel keeps its own grid column so the page reflows): the drawer, the payment side panel, the docked Ask panel and menus all share `--canvas`, `--r-card` and `--float`, with a header row at 56 that holds the title in `--t-heading` and icon buttons.
12. **Email `.email`**: one draft object everywhere (Linear page, Ramp page, phone). Header fields use `.fields`, the body is `--t-body`, and the actions are `.btn` items.
13. **Frame**: every desktop page sits in the Mercury shell. The exceptions are Settings and the finding page, which stay full-window but use the same tokens. The Linear inset canvas inside the shell is removed: a page is never framed twice.

## Gate (the census must meet it, measured by `audit/census.mjs`)

- **Fonts:** at most 2 families on any route (Inter, plus Mono where IDs appear).
- **Type:** at most 9 distinct size/line/weight combinations per route, all from the type table (incl. 500 variants of label/small/ui). The #/system page is exempt.
- **Text colours:** at most 10 per route: 4 inks, accent ink, white (on primary), `--returned`, and the three status inks. #/system is exempt.
- **Accent:** one hue in total (indigo), plus `--returned` green.
- **Radii:** only 4, 8, 12, 999 and 50%.
- **Buttons:** at most 5 visual variants across the whole app.
- **Rows:** only 36, 44 and 50.

A screen passes when it meets the gate **and** still reads as its reference's layout in a side-by-side.

## Motion (founder, 2026-12-04: "there is no motion in this at all, it's static")

Apple's language from the apple-style-motion skill, applied to the app. Tokens are in `system.css`; every rule is in `src/styles/motion.css`, which loads last.

- **Eases by role.** `--ease-out` (expo-out, 0.16/1/0.3/1) for anything arriving; `--ease-snap` for text sliding up; `--ease-inout` for A→B moves (the chart reveal). `--spring-snappy` and `--spring-bouncy` are SwiftUI springs (bounce .15 and .3), sampled into `linear()`. They are used on geometry only: pops, presses, bars, the highlight. Opacity and blur never overshoot.
- **Arrivals come out of blur.** An arriving element fades, travels 8–14 px and loses a 4–8 px blur over `--dur-enter` (620 ms). Nothing only fades.
- **Stagger.** A page's sections are 45 ms apart, and the container leads. A second card trails the first by 0.1 s. The first dozen rows (`tr`, `.row`, `[role=row]`) follow 28 ms apart from 160 ms. `<main>` is keyed by route, so every navigation replays this.
- **The one morph.** The current-page highlight (`.nav-hl`) slides to the new item on a snappy spring. App.tsx wraps each hash change in a view transition; the page root has no cross-fade, because the page animates live. While it slides, the highlight blends (`--hl-blend`: darken on light, lighten on dark), so the label under it stays readable.
- **Overlays.**
  - The drawer, record panel and Ask panel slide 28 px in from the right, out of blur, and their body swaps on change.
  - Menus scale from their anchor corner.
  - The toast springs in.
- **Search (⌘K), second pass** (founder: "come from the top and disappear properly"). It drops 24 px from above, out of blur, with no spring, and lifts back out over 200 ms. App keeps it mounted for that exit (`useLeaving`). The first pass replaced the `translateX(-50%)` that centres it, so it jumped sideways; the keyframes now carry that transform.
- **Docking Ask, second pass** (founder: "the rest of the page should shift gracefully").
  - `.app` always has a third grid column, 0 px when closed, so `grid-template-columns` can animate. Before, it went from 2 tracks to 3 and snapped.
  - The page eases 1296 → 920 px over 560 ms, and back on close. The band spans both columns, so it never moves.
  - The drawer's `right` eases with it.
  - The panel slides out (260 ms) before it unmounts.
  - Buttons and chips dip to .96 on press and spring back.
- **Ask.**
  - The mark spins in, and the greeting is written word by word, 70 ms apart.
  - The composer and chips follow.
  - The question pops from its corner, and the answer rises after it.
  - A finished step's tick pops.
  - Work in progress shows a light running across "Reading…", the work line and the placeholder lines.
  - The composer lifts 1 px while you write.
- **Home.**
  - The balance chart wipes in left to right (1.1 s).
  - The mini bars grow on a spring.
  - The headline figures count up (`CountAmount`, expo-out, 1.1 s). Tables keep plain `<Amount>`.
- **Reduced motion.** Every duration, delay and view transition is cut to nothing, and figures show their final value at once (`audit/motion/reduced.mjs`).
- **Not animated (deliberately):**
  - Exits, because React unmounts at once.
  - Insights and records charts.
  - The floating Ask button.

## Band menus, account and billing screens (founder, 2026-12-04: "notifications has no screens, nor do accounts, and plans")
- Bell: Attio 10's notifications popover (`BandMenus.tsx`, `data/notifications.ts`). Unread / All tabs, one row per thing the sample data says happened, each opening its record and counting as read; "Mark all as read"; footer to Notification settings.
- Avatar: Mercury 23's profile menu. Profile, Notifications, Security, Plan & billing, Help, Appearance (shows the current theme), Log out.
- Company switcher: Linear 17's workspace menu (companies, Settings, people, Plan & billing, Add a company, Log out).
- Settings gains Profile and Security tabs (Linear 41), Plan & billing laid out as Linear 39 (`Billing.tsx`) and Plans as Linear 40. Invoices and the card are sample values.

## Window sizes (founder, 2026-12-04: "its not acquainted to different sizes")
`styles/responsive.css`, loaded last. The references were copied at 1512; three steps down from there:
- ≤1100: the sidebar becomes a drawer behind the menu button at top left; Ask floats over the page instead of taking a column.
- ≤768: the band keeps icons only; two-pane pages stack; toolbars, figure rows and button rows wrap; Settings' nav becomes a row of tabs; Plans rows grow when a label wraps.
- ≤480: panels and popovers span the window; vendor task rows keep amount and date only; Insights' next steps stay shown (no hover on a phone).
- Wide tables never push the page: each scrolls sideways inside itself at the width it needs (`--tbl-min`).
- Checked by `audit/responsive/probe.mjs` (every route at 1280, 1024, 768 and 390: no window or page overflow, no page errors).
- The Home chart draws itself: the line strokes from Jan to Nov (`pathLength=1` plus dash offset, 1.5 s), the area wipes in behind it, and the axis fades in after.
