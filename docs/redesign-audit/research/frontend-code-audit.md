# Frontend code audit: signed-in workspace

Read-only audit of `src/` as of 2026-11-28 (branch `main`, with uncommitted changes in the working tree). Counts come from scripted passes over the files listed in each section. "Live workspace CSS" means `src/workspace/workspace.css`, `reclaim.css`, `tour.css` and `views/*.css`. Line references are `file:line`.

---

## 1. Route and mode map

### 1.1 Top-level routes (`src/App.tsx:73-101`)

There is no router library. `App` reads `window.location.pathname` once per render and looks it up in a `ROUTES` record (`App.tsx:104-105`). Every page is `React.lazy`.

| Path | Component | Guard |
|---|---|---|
| `/` | `SiteLanding` (`components/site/SiteLanding.tsx`) | none |
| `/audit` | `AuditApp` | `RequireAuth` (`App.tsx:37`); a guest session counts as a user |
| `/scanner` | `ScannerRoute`, which rewrites the URL to `/audit?entry=upload` and renders `AuditApp` (`App.tsx:52-57`) | `RequireAuth` |
| `/login`, `/signup` | `LoginPage`, `SignupPage` | `RedirectIfAuthed`, which sends non-guests to `/audit` (`App.tsx:45`) |
| `/verify-email`, `/forgot-password`, `/reset-password` | the matching pages in `src/pages` | none |
| `/privacy`, `/terms` | `PrivacyPage`, `TermsPage` (both use `LegalLayout`) | none |
| `/checkout` | `CheckoutPage` | none |
| anything else | `NotFoundPage` | |
| (global) | `TermsUpdateGate`, which opens `TermsUpdateDialog` (`App.tsx:111`) | |

`RouteFallback` (`App.tsx:62-71`) hardcodes Tailwind arbitrary colours `bg-[#f7f4ee] text-[#171716]`. That is one of only three places in the app that use Tailwind utilities.

### 1.2 Workspace modes (inside `/audit`)

All workspace state is held in query params, parsed by `src/audit/useAuditRoute.ts:34-45`: `mode`, `case`, `draft`, `entry` (`sample` | `upload`) and `project`. Findings keeps its own filters in `kind`, `q`, `decision` and `sort` (`Findings.tsx:83-90`).

`AuditApp.tsx` has **four render branches**. Each one mounts its own `<WorkspaceShell>`:

1. **Onboarding takes the whole screen** (`AuditApp.tsx:827-835`) and renders `Onboarding`. There is no shell.
2. **Plans before any audit exists** (`AuditApp.tsx:838-863`) renders a shell with `Plans`.
3. **No environment, running or entry** (`AuditApp.tsx:866-906`) renders a shell with `Launch`, or `SettingsView` with `env={null}`.
4. **Main workspace** (`AuditApp.tsx:927-1086`) renders a shell with one of the following:

| Mode | Component | File (lines) |
|---|---|---|
| `dashboard` ("Overview") | `Dashboard` | `views/Dashboard.tsx` (481) |
| `findings` | `Findings` | `views/Findings.tsx` (154) |
| `recoveries` | `Recoveries` | `views/Recoveries.tsx` (174) |
| `reports` | `Reports` | `views/Reports.tsx` (205) |
| `audits` | `Audits` | `views/Audits.tsx` (295) |
| `plans` | `Plans` | `views/Plans.tsx` (192) |
| `settings` | `SettingsView` | `views/Settings.tsx` (195) |
| `?case=<id>` (any mode) | `CaseDetail` (635 lines, 43 KB), or a `Locked` placeholder when the case is gated (`AuditApp.tsx:981-992`) | |

`CaseDetail` composes `RecoveryPanels` (462), `RecoveryJourney` (440), `EvidencePanel` (330), `CaseVisuals`, `CaseAssistant`, `VendorReplies`, `CaseDocuments` and the `Gmail*` components.

The mode union is defined twice: `WorkspaceMode` (`WorkspaceShell.tsx:34`) and `RouteMode` (`useAuditRoute.ts:5`). Page titles live in `TITLES` (`AuditApp.tsx:83`), page descriptions in `descriptions` (`WorkspaceShell.tsx:72`) and nav labels in `primary`/`secondary` (`WorkspaceShell.tsx:105-115`). That is three tables for the same seven pages.

### 1.3 Overlays: what opens each one

| Overlay | Implementation | Opened by |
|---|---|---|
| Command palette ("Find") | Hand-rolled `role="dialog"` with no focus trap (`WorkspaceShell.tsx:229-233`) | Sidebar Find button (`:176`), Ctrl/Cmd+K, or a bare `F` key (`:136-137`) |
| Audit switcher menu | Hand-rolled absolutely positioned div (`WorkspaceShell.tsx:203-209`), closed by an outside `mousedown` (`:153-160`) | Topbar crumb button (`:200`) |
| Mobile nav drawer | The same `<aside>` slid in with CSS (`reclaim.css:876-892`), plus a scrim button (`WorkspaceShell.tsx:170`) | Menu button (`:197`), shown at 900px and below |
| Customize sheet | Radix Dialog with the `wk-sheet` class (`Customize.tsx:173-202`) | Sidebar Customize (`WorkspaceShell.tsx:184`) and topbar slider icon (`:218`) |
| Workspace tour | Custom overlay at z-index 400 (`WorkspaceTour.tsx:371`) | Auto-starts on the first Overview visit, or a `reclaim:tour` event from Settings |
| ImportDialog (wraps ImportPanel and ColumnMatch) | Radix (`components/audit/ImportDialog.tsx:41`) | `openImport()` in `AuditApp.tsx:198`: "Start an audit" in the topbar, Launch, Audits, Plans. It opens on mount for `?entry=upload` |
| Format help (nested inside ImportPanel) | Radix (`ImportPanel.tsx:484`) | `ImportPanel.tsx:440` and `:459` |
| ClearLedgerDialog | Radix | Settings, via `onClear` (`AuditApp.tsx:1062`) |
| LegacyImportDialog | Radix, always `open` (`LegacyImportDialog.tsx:27`) | Shown while legacy projects are present (`AuditApp.tsx:136`) |
| DecisionDialog | Radix | Decision buttons in CaseDetail (`CaseDetail.tsx:276` state, `:612`) |
| UpgradeDialog (plan) | Radix (`components/plan/UpgradeDialog.tsx:21`) | Audit limit (`AuditApp.tsx:203`), every `Locked` (`Locked.tsx:29`), a locked Findings row or the upsell (`Findings.tsx:130,139,149`), letter/AI/download gates (`RecoveryPanels.tsx:275,288,309`), PlanBilling (`PlanBilling.tsx:110`). It is mounted separately in at least 5 places |
| AiConsentSheet | Radix | `RecoveryPanels.tsx:294`, `VendorReplies.tsx:148`, `CaseDocuments.tsx:186` |
| Gmail send confirm / follow-up compose | Radix (`Gmail.tsx:224`, `:400`) | `Gmail.tsx:214`, and the follow-up in CaseDetail (`:376`) |
| AccountData (export/delete) | Radix (`AccountData.tsx:63`) | Settings (`Settings.tsx:170`) |
| Plans "stay on Free" confirm | Radix (`Plans.tsx:142`) | `Plans.tsx:43` |
| SyncNotice confirm | inline | `SyncNotice.tsx:56` |
| TermsUpdateDialog | Radix, always open (`legal/TermsUpdateDialog.tsx:27`) | `TermsUpdateGate` |

No popover, tooltip, dropdown or select primitive exists. Native `<select>` is used in toolbars (`Findings.tsx:123-124`), and `title=` attributes stand in for tooltips.

### 1.4 Plan gates

The source of truth is `server/plans.ts:51-63`, re-exported through `src/lib/plans.ts`. Growth and Flat share the same `PAID` limits object (`server/plans.ts:39-48`), so **Growth and Flat are identical in the UI**. The only difference between them is billing.

| Limit | Free | Growth / Flat | Where the UI enforces it |
|---|---|---|---|
| `findingsVisible` | 3 (lowest value) | all | `planGates.ts:11-22` → `AuditApp.tsx:922`; Findings rows redacted (`Findings.tsx:138-144`); locked case placeholder (`AuditApp.tsx:981`); Dashboard upsell (`Dashboard.tsx:241`); Find palette filters to visible findings (`AuditApp.tsx:942`) |
| `blocksRepeatUploads` | yes | no | `AuditApp.tsx:690`, copy in `Audits.tsx:196` |
| `aiDrafts` | no | yes | `RecoveryPanels.tsx:279,288,290` |
| `fullLetters` | **yes** | yes | `RecoveryPanels.tsx:81,275,309`. Free also has `fullLetters: true`, so the "Editable letters / Downloading letters are part of Growth and Flat" upsells cannot be reached |
| `gmailSending` | yes | yes | `RecoveryPanels.tsx:415` |
| `fullRecoveryWorkflow` | no | yes | Case history `Locked` (`CaseDetail.tsx:529-530`); partial amounts in `RecoveryJourney` |
| `advancedReports` | no | yes | Dashboard Top vendors `Locked` (`Dashboard.tsx:349,370`); Reports vendor table `Locked` (`Reports.tsx:88,138-139`) |
| `auditsPerMonth` | null (unlimited) | null | The `UpgradeDialog` limit copy at `AuditApp.tsx:901,1082` ("You've used X of ∞") never fires, because the limit is null |

Guests and local sessions:
- A guest gets `entitlementsFor('free', 0)` (`AuthContext.tsx:160,290`). With no context at all, `useEntitlements` falls back to **growth** (`AuthContext.tsx:412`).
- Guests cannot see Connected accounts or AI settings (`Settings.tsx:82,92`), CaseAssistant (`CaseAssistant.tsx:14`) or AccountData (`AccountData.tsx:14`).
- UpgradeDialog and Plans send guests to `/signup?next=/checkout…` (`plan/UpgradeDialog.tsx:51`, `Plans.tsx:47`).
- The shell plan chip shows `local`, `guest` or the plan name (`WorkspaceShell.tsx:124,174`).

`Locked` (`components/plan/Locked.tsx`) renders its children blurred behind `aria-hidden` and `inert`, and puts a notice card on top. Callers must redact data themselves (`Dashboard.tsx:348`, `Reports.tsx:143-147`). The Dashboard vendor teaser still renders real bar widths proportional to the hidden amounts (`Dashboard.tsx:356`), which is a small information leak.

---

## 2. Component inventory

### 2.1 Reusable primitives that exist today

These are CSS-class primitives, not React components. **There is no React component for a button, card, table, field, tabs, menu or empty state.** Every view writes raw markup against `wk-*` classes.

| Primitive | Uses in TSX | Notes |
|---|---|---|
| `wk-btn` with `data-variant` (outline 47, primary 44, ghost 35, dark 5, danger 5) and `data-size` (sm 86, lg/narrow/wide 1 each) | 130 | Defined in both `workspace.css` and `reclaim.css` (51 rule lines). `dark` and `primary` are two competing primary buttons: the topbar "Start an audit" uses `dark` (`AuditApp.tsx:956`) and almost everything else uses `primary` |
| `wk-panelcard` | 115 | Dashboard and Recoveries cards |
| `wk-callout` 39, `wk-alert` 13, `wk-upsell` 2, `wk-empty` 5 | | Four notice patterns |
| `wk-card` 18, `wk-card-flat` 8, `wk-section` 34, `wk-panel` 34 (dialogs) | | |
| `wk-link` 12, `wk-linklike` 21, `wk-more` 5 | | Three link-button styles |
| `wk-table` | 11 real `<table>`s | See section 5 |

React components that are actually reused:
- `StatusChip` and `ToneBar` (`views/StatusChip.tsx`).
- `KindChip` (`views/KindChip.tsx`).
- `Strength` (`views/Strength.tsx`).
- `CountUp`.
- `CoverageNote`.
- `Locked`.
- `UpgradeDialog` (plan).
- `Switch`, exported from `Customize.tsx:22` and used by `AiSettings` and `CheckoutPage`. It lives in a feature file.
- `CustomizeControls`.
- `Mark` / `MarkGraphic`.

### 2.2 Duplicated or overlapping components

- **Two UpgradeDialogs.**
  - `components/plan/UpgradeDialog.tsx` (97 lines) is live and built on Radix.
  - `components/billing/UpgradeDialog.tsx` (396 lines) is dead. It has its own `role="dialog"` (`:110`), `rc-btn` classes and a `mint` button variant (`:380`).
- **Two tours.**
  - `workspace/WorkspaceTour.tsx` (406 lines, plus `tour.css`) is live.
  - `components/tutorial/TutorialTour.tsx`, `tutorial.css` (149 lines) and `tutorialState.ts` are dead.
  - Leftover `.wk-tour-icon`, `-tip` and `-dots` rules remain in both `workspace.css` and `reclaim.css`.
- **Chips.** There are four parallel "badge" systems with separate colour maps:
  - `StatusChip` (`.wk-status[data-status-tone]`) covers case status, with 5 tone families in `reclaim.css:57-62`.
  - `KindChip` (`.wk-chip[data-kind]`) covers the finding class, with pastel kind tokens in `reclaim.css:47-53`.
  - `.wk-fcode[data-kind]` is the 2-letter finding code (`Findings.tsx:141`). It is keyed by `categoryOf()`, which has **4** values (recoverable/review/security/opportunity), while `KindChip` is keyed by `finding.class`, which has **3**.
  - `Strength` shows evidence strength.
  - On top of that, `workspace.css:13-16` declares "No pills", while the live sheet draws pill chips.
- **Charts: about 20 bespoke chart components in 9 files, with no chart primitive and no library.** All are hand-rolled SVG or div-width bars.
  - `PaymentsChart.tsx`: `PaymentsChart`, `FlaggedShare`, `DecidedRing` (Dashboard).
  - `OverviewBento.tsx`: `FlagTape`, `KindDonut`, `PaymentHeatmap` (Dashboard).
  - `AuditCharts.tsx`: `FindingsStrip`, `MonthlyBars`, `VendorSpark` (Reports, FindingsVisuals).
  - `AuditVisuals.tsx`: `CoverageMatrix`, `AuditTape`, `FlagBar` (Audits).
  - `FindingsVisuals.tsx`: `FindingsTimeline`, `KindTally` (Findings).
  - `ReportVisuals.tsx`: `CheckMix`, `VendorShare` (Reports).
  - `CaseVisuals.tsx`: `CaseHero` (CaseDetail).
  - `RecoveryFlow.tsx`: `RecoveryFlow`, `FollowUpTape` (Recoveries).
  - `MiniPie.tsx`: `MiniPie` (Recoveries).
  - There are **three separate circular charts**: `KindDonut`, `DecidedRing` and `MiniPie`. There are at least **six "tape" or bar variants**: FlagTape, AuditTape, FollowUpTape, FlagBar, KindTally and `.wk-famt-bar`.
  - Each chart family has its own grow keyframe: `wk-grow`, `wk-grow-y` (`reclaim.css:781,1357`), `au-grow` (`audits.css:54`), `rc-grow` (`recoveries.css:25`) and `wk-rp-grow` (`reports.css:56`). That is five copies of `scaleX(0)` or `scaleY(0)`.
  - The Dashboard alone mounts 6 of these charts.
- **Theme controls.** There are three appearance UIs, backed by **two independent state instances** (section 4):
  - the topbar toggle (`WorkspaceShell.tsx:215`);
  - the Customize cards (`Customize.tsx:49-60`), which `Settings.tsx:76` renders again;
  - a second "Appearance" radiogroup on the same Settings page (`Settings.tsx:94-110`).
- **Money formatters.** See section 5.4.

### 2.3 Dead or unused code (verified by grep for imports outside tests)

| File(s) | Lines | Evidence |
|---|---|---|
| `src/components/ui/*` (badge, button, card, dialog, input, select, separator, table, tabs) and `src/lib/utils.ts` | ~600 | Nothing imports `components/ui`. They are the only users of `@radix-ui/react-select`, `react-separator`, `react-slot`, `react-tabs`, `class-variance-authority`, `clsx` and `tailwind-merge` |
| `src/components/billing/UpgradeDialog.tsx` and `CardField.tsx` | 518 | CardField is imported only by the dead UpgradeDialog, and nothing imports the UpgradeDialog |
| `src/billing/useEntitlement.ts`, `src/billing/entitlement.ts` | | Imported only by each other, the dead UpgradeDialog and `entitlement.test.ts` |
| **Correction to HANDOFF.md:80**: `src/components/billing/UpdateCardForm.tsx` is **live** | | Imported by `CheckoutPage.tsx:9` |
| `src/components/tutorial/*` | ~330 | `TutorialTour` is not imported anywhere |
| `src/components/app/GuestBanner.tsx` | | Not imported |
| `src/workspace/WorkObject.tsx` and `objects.ts` | ~145 | Not imported |
| `src/workspace/vercel.css` | 124 | **Never imported.** Every rule is scoped to `.wk-vercel` (`vercel.css:4`), which no TSX uses |
| `src/styles/theme.css` | 70 | Never imported. `.reclaim-theme` is referenced only by `index.css:53,60` |
| `src/components/landing/*` (LandingPage, DitherBackground, MagneticLink, SideRays, plus 6 CSS files: landing.css 8,246, landing-light 3,167, landing-reference 1,358, landing-system 839, landing-motion 816, side-rays) | ~16k | `/` renders `SiteLanding`, and `LandingPage` is imported only by its test. Outside workspace scope, but it inflates any grep of the CSS |
| `index.css:51-62` `html:has(.reclaim-page / .route-dark / .reclaim-theme)` | | These classes exist only in the dead LandingPage and theme.css |
| Unreferenced classes (string search of all TS/TSX) | | `workspace.css` 30 of 152 classes (for example `wk-ladder*`, `wk-pipeline*`, `wk-auth-*`, `wk-drift*`, `wk-form-grid`, `wk-textarea`, `wk-figure`); `reclaim.css` 15 of 331 (for example `wk-kbd`, `wk-dot`, `wk-totals-3`, `wk-evidence-scroll`, `wk-mobile-bar`, `wk-tour-*`) |

---

## 3. Design tokens

### 3.1 The three stylesheet systems

| Sheet | Imported by | Scope | Role today |
|---|---|---|---|
| `workspace.css` (1,069 lines) | `WorkspaceShell.tsx:31`, every dialog in `components/audit`, `plan/UpgradeDialog`, `TermsUpdateDialog`, `CheckoutPage.tsx:12`, `LegalLayout.tsx:5` | `.wk` and `html[data-theme='light'] .wk` (`workspace.css:26,106`) | The original "monochrome, Barlow/Inter/JetBrains, dark-default" system |
| `reclaim.css` (1,515 lines) | `WorkspaceShell.tsx:32`, `ImportDialog.tsx:5`, `ImportPanel.tsx:21`, `LegacyImportDialog.tsx:6` | `html[data-surface='workspace'] .wk` (`reclaim.css:22`). `data-surface` is set by `PreferencesProvider` (`preferences.tsx:125`) | The live "Vercel-style" layer, with light as its default |
| `vercel.css` (124 lines) | nothing | `.wk-vercel` | Dead |

**Which one wins.** Inside the workspace, `reclaim.css` wins on both specificity and order: `html[data-surface] .wk` (0,2,1) beats `.wk` (0,1,0). It redefines every shared token: `--bg`, `--surface`, `--line`, `--text*`, `--accent*`, `--radius`, `--sidebar-w`, `--gutter` and the fonts. 57 of `workspace.css`'s 152 classes are restyled again in `reclaim.css`.

**Where the losing values still show.** `data-surface` exists only while the shell is mounted, so the following surfaces get the **workspace.css values**: `/checkout`, `/privacy`, `/terms`, and `TermsUpdateDialog` when it opens over a non-workspace page. They render in a different palette and different fonts. Some examples of the drift:

| Token | workspace.css | reclaim.css |
|---|---|---|
| light `--bg` | `#fff` | `#fafafa` |
| dark `--surface` | `#1a1a1a` | `#0b0b0b` |
| light `--accent-ink` | `#007a39` | `#00803a` |
| `--sidebar-w` | 244 | 248 |
| `--gutter` | 35 | 32 |

`index.css:68-84` paints `html` `#fff` and `#000` to match `workspace.css`, while the live light canvas is `#fafafa`.

**Conflicts.**
- `@keyframes wk-rise` and `wk-fade` are defined in both `workspace.css:608,874` and `reclaim.css:773-774` with different curves and offsets. The last one loaded wins globally.
- The header comments contradict each other and the code:
  - `workspace.css:9-20` says "No pills" and "No shadows".
  - `reclaim.css:4-8` says Barlow Condensed is "set in capitals".
  - The live tokens are Geist with `text-transform: none` (`reclaim.css:72-74,180`), plus pastel pill chips and `--shadow-rest`.
- `reclaim.css` has 11 `!important` declarations (for example `.wk-collapse-btn { display:none !important }` at `:833`).
- `.wk` carries both the tokens and the app-grid layout (`display:grid; grid-template-columns: var(--sidebar-w) …; min-height:100dvh`, `workspace.css:78-90`). Every portalled dialog therefore adds `className="wk wk-overlay"` or `"wk wk-panel"` and then has to undo the grid (`workspace.css:495-515`).

### 3.2 Font families

Eight families are loaded:
- `@fontsource-variable/manrope` and `newsreader` (`index.css:1-3`).
- Six Google families in `index.html:13`: Geist, Geist Mono, Barlow Condensed, Inter, JetBrains Mono, Schibsted Grotesk.

Where each one is actually used:
- **Workspace (live):** Geist for both `--f-display` and `--f-text`, Geist Mono for `--f-mono` (`reclaim.css:72-74`).
- **Checkout, legal and out-of-workspace dialogs:** Barlow Condensed, Inter and JetBrains Mono (`workspace.css:73-75`).
- **Auth pages:** Inter and Barlow Condensed (`authSplit.css:23-24`).
- **Onboarding:** Geist, with Schibsted Grotesk for headings (`onboarding.css:14,24,42`).
- **Body default:** Manrope (`index.css:41`). It is overridden by every `.wk` surface. Manrope and Newsreader are really used only by the marketing `site.css`.
- **Tailwind:** `fontFamily.sans` is Inter (`tailwind.config.js`).

### 3.3 Type scale

- **27 distinct px font sizes** in the workspace, auth and onboarding CSS, counting the `font:` shorthand: 10, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 16, 17, 18, 19, 20, 22, 23, 24, 26, 28, 30, 31, 32, 38, 40, 44 and 58.
- On top of those: 4 `clamp()` sizes, about 15 `calc(var(--r)*n)` sizes in `authSplit.css`, and 5 rem sizes in the dead `tutorial.css`.
- **Ten steps between 10px and 15px.** The UI text band has no scale.
- By declaration count: 13px (93), 12px (59), 12.5px (46), 14px (35), 13.5px (26) and 11px (24).
- **33 inline `fontSize`** values in TSX: 13 (×14), 13.5 (×6), 12.5 (×5), 15 (×4), 14 (×2), 18 and 20. Examples are `Locked.tsx:21-22`, `Settings.tsx:60,106` and `AuditApp.tsx:988`.

### 3.4 Font weights

8 distinct values: 500 (79), 550 (9), 400 (6), 650, 700, 450, 600 and 640. The workspace effectively uses 500 everywhere and 550 for emphasis. The odd weights (450, 640, 650) are in the dead or auth sheets.

### 3.5 Colour

| Count | Value |
|---|---|
| Distinct hex values, live workspace CSS | 100 |
| Distinct `rgb()` values, live workspace CSS | 56 |
| `color-mix()` calls | 28 |
| Distinct hex values, all app CSS including dead sheets | 151 |
| Custom properties defined | 88 |

Colour handling inside the workspace is well tokenised. After the token blocks, `reclaim.css` has only 13 hardcoded hex values, mostly in the theme-preview swatches (`:610-618`). The real problems are elsewhere:
- **Duplicate token sets** (section 3.1).
- **Six accent palettes × two themes** (`reclaim.css:119-147`). Each accent comes with an `-ink`, `-soft` and `-ring`, hand-picked per theme.
- **Swatch hex values repeated in TSX** (`Customize.tsx:14-19`).
- **A hardcoded amber**: `color-mix(in srgb, #f59e0b …)` at `reclaim.css:1256`, which duplicates `--st-action-dot`.
- **The Tailwind brand palette is unused**: `ink`, `recoverable`, `review`, `opportunity`, `paper` and `hairline` in `tailwind.config.js`. So are the shadcn HSL tokens (`index.css:11-30`), apart from `bg-paper` on `body`.

### 3.6 Radii

**29 distinct `border-radius` values** across 212 declarations:
- Most common: `var(--r-sm)` 44, `50%` 32, `var(--r-md)` 17, `var(--radius)` 16, `999px` 12, `4px` 12.
- Also present: 2px, 3px, 1px, 5px, 9px, 10px, 12px, 16px, `6px 6px 2px 2px`, plus rem and calc values.

`reclaim.css:17` declares a 6/8/14/20 scale, but raw 2, 3, 4, 5, 9, 10, 12 and 16px values sit beside it. `--radius` resolves to 14px in both sheets by different routes.

### 3.7 Shadows

**28 distinct `box-shadow` values** across 60 declarations:
- 11 are `var(--shadow-rest)` and 6 are `var(--shadow-pop)`. The rest are one-offs: inset hairline rings of 1px and 1.5px, focus rings of 3px, and `workspace.css:727,760` `0 18px 40px -18px …`.
- `tutorial.css:18` uses a `0 0 0 9999px` spotlight. The file is dead.
- `--shadow-card` is deliberately `none` (`workspace.css:63`) but still referenced (`:220,268,667`).

### 3.8 Spacing off a 4px grid

**150 declarations** of padding, margin, gap or inset use values that are not multiples of 4 (ignoring 1 and 2px):
- `10px` ×94, `6px` ×24, `30px` ×6, `3px`, `14px`, `-6px`, `21px`, `34px`, `-26px`, `27px`, `19px`, `17px`, `11px`.
- The worst offenders are `reclaim.css` (95) and `workspace.css` (31). Examples: `workspace.css:194` (nav), `:912` (27px), `:919,927` (21px); `reclaim.css:1084` (`bottom:-26px`, a sticky-footer hack).
- There are 44 distinct px spacing values in total. Density tokens exist (`--pad`, `--gap`, `--row`, `--control`, `reclaim.css:85-91,150-157`), but most rules ignore them.

### 3.9 z-index

12 distinct values with no scale or tokens:

| Value | Used for |
|---|---|
| 1 | ×9 |
| 10 | `workspace.css:252` |
| 30 | menu, `reclaim.css:245` |
| 50 / 51 | mobile scrim and drawer |
| 60 / 61 | dialog overlay and panel, sheet |
| 100 | command palette, `reclaim.css:652` |
| 200 / 210 | dead tutorial |
| 400 | tour, `tour.css:3` |

The command palette (100) sits above modal dialogs (61). The tour (400) sits above any UpgradeDialog it triggers. Nested Radix dialogs all share 60/61 and stack by DOM order.

### 3.10 Motion

- **68 distinct `transition` values** across 100 declarations. Durations mix raw `.12s`, `.14s`, `.16s`, `.18s`, `.2s`, `.22s`, `.25s`, `.26s`, `.3s` and `440ms` with the tokens `--t-fast`/`--t-med`/`--t-slow` (160/220/400ms, `reclaim.css:82-84`).
- **No `transition: all`** anywhere.
- `reclaim.css:790` stacks six transitioned properties on a shared button rule.
- `tour.css:11` transitions `top`, `left`, `width` and `height`, which triggers layout on every frame.
- **27 `@keyframes`, two of them duplicated** (`wk-rise`, `wk-fade`).
- **Three infinite animations:**
  - `wk-spin` 800ms (`reclaim.css:1052`).
  - `wk-indeterminate` 1.2s (`reclaim.css:1057`).
  - `wk-tour-pulse` 1.6s (`tour.css:16`), an outline-offset pulse that is covered by reduced motion.
- No `animate-pulse` and no Tailwind animation is used. `tailwindcss-animate` is installed only for the dead `ui/*`.

---

## 4. Theming

How it works:
1. `index.html:18-36` resolves `reclaim.theme.v1` (or the OS setting) onto `<html data-theme>` before first paint.
2. `theme.ts` resolves `system`, `light` and `dark`, and fades changes with `startViewTransition` (`theme.ts:58-94`). The fade respects reduced motion.
3. `reclaim.css` maps `data-theme` together with `data-accent` and `data-density` (all on `<html>`) onto `.wk` tokens.

Problems:
- **Two independent `useTheme()` instances.**
  - One is in `AuditApp.tsx:108`. It feeds `Settings.tsx`'s Appearance radiogroup (`:94-110`).
  - The other is in `PreferencesProvider` (`preferences.tsx:111`). It feeds the topbar toggle and `CustomizeControls`.
  - `useTheme` keeps the choice in local `useState` and has no `storage` or event sync (`theme.ts:100-134`).
  - Result: on Settings, the two Appearance controls on one page disagree as soon as either is used. After a topbar toggle, the radiogroup shows a stale value.
- **`PreferencesProvider` lives inside `WorkspaceShell`** (`WorkspaceShell.tsx:82-88`). Anything rendered as a sibling of the shell in `AuditApp`, such as ImportDialog, UpgradeDialog or ClearLedgerDialog, gets the fallback preferences (`preferences.tsx:145-151`). For example, `useHeadlineMoney` ignores the cents preference there.
- **Surfaces that ignore the theme entirely:**
  - Onboarding is always paper (`onboarding.css:2-16`).
  - Auth pages are always light (`authSplit.css:6-30`).
  - The marketing site has its own system.
  - Checkout, legal pages and dialogs outside the workspace read `data-theme` but resolve through the `workspace.css` palette.
- **The shell is not a persistent layout.** The four `AuditApp` branches each create their own `<WorkspaceShell>` at a different child index; branch 3 puts `legacyDialog` first (`AuditApp.tsx:870`). Moving from "Launch" to "main workspace" after the first audit can remount the shell, including `PreferencesProvider`, the sidebar state and the tour. `<main key={mode}>` (`WorkspaceShell.tsx:222`) also remounts the whole body on every mode change.

---

## 5. Tables and data display

### 5.1 Structure

There is a real `<table className="wk-table">` in 11 places:
- Audits (`Audits.tsx:96`, where `<th>` has **no `scope`**).
- Reports ×3 (`:103,141,156`).
- CaseDetail ×2 (`:170,509`).
- Plans comparison (`:111`).
- ColumnMatch, ImportPanel, CaseDocuments and AiSettings. Only these four use `scope="col"`.

The main list, Findings, is a **div grid of `<button>` rows** (`Findings.tsx:134-150`):
- `.wk-grid-head` and `.wk-grid-row`, with a fixed 6-column template hardcoded in a "shared" class (`reclaim.css:490`). Findings is the only user.
- There is no `role="table"`, `row` or `columnheader`. Each row is one button whose `aria-label` replaces its content.
- On mobile, columns are hidden with `nth-child` (`reclaim.css:836-837,863-864`).
- Recoveries uses lane and queue rows, and Dashboard uses `wk-queue-row` and `wk-bars-row` buttons.
- So there are four row patterns, none of them shared.

### 5.2 Sorting, filtering, pagination

- **Findings is the only view with sort and filter.** It has a `<select>` with 4 sorts (`Findings.tsx:124`), a status `<select>` (`:123`), category "tabs" (`:119`) and a text search (`:122`), all synced to the URL (`:83-90`).
- No column-header sorting anywhere, and no `aria-sort`.
- Reports and Audits tables are static.
- **No pagination and no virtualization anywhere.** The only capping is `slice(0, 7)` in the Find palette (`WorkspaceShell.tsx:118`) and `slice(0, 6)` in the locked teaser (`Reports.tsx:143`).
- **No `useMemo` in any of the six main views.** Every render recomputes the selectors (`opportunities`, `ladder`, `checkCoverage` and so on).
- Findings does O(n²) work per render:
  - `EvidenceCell` calls `evaluateEligibility(finding, …, all.map(...))` per row (`:142`).
  - `plotItems` money runs `all.find(...)` per item (`:130`).

### 5.3 Data source

Views receive `env: LedgerEnvironment` from `AuditApp` and derive everything through pure selectors: `src/workspace/selectors.ts` (589 lines, 20 exports) and `src/ledger/views.ts` (253 lines). Entitlements are read directly with `useEntitlements()` in each view.

### 5.4 Money formatting: at least 7 formatters

| Formatter | Behaviour | Users |
|---|---|---|
| `workspace/money.ts` `formatMoney`, `findingMoney`, `recordMoney`, `moneyText` | Currency-aware. Optional whole dollars. Unknown-currency fallback is `"1,200.00 USD"` | `findingMoney` in 5 files |
| `preferences.tsx:160` `useHeadlineMoney` | Wraps `formatMoney` with the cents preference | 6 views |
| `lib/format.ts:250` `formatCurrency` | Always 2 decimals. Fallback is `"USD 1,200.00"`, **with the code in front, the reverse of money.ts** | **15 files**, the majority. Examples: `Findings.tsx:151` (the footer uses it while the rows use `findingMoney`), CaseDetail, RecoveryPanels |
| `views/amounts.ts` `formatCauseValue` | Picks between headline money and `formatMoney` | Dashboard, Reports |
| `lib/plans.ts:28`, `CheckoutPage.tsx:17` | Local `toLocaleString` lambdas | Pricing |
| `ledger/caseState.ts:253` | Inline `toLocaleString` in a validation message | |
| `recovery/quickbooksEvidence.ts:29-31`, `ColumnMatch.tsx:315,337` | Inline `Intl.NumberFormat` | |
| `findingsExport.ts:29`, `EvidencePanel.tsx:39`, `RecoveryJourney.tsx:67,81,96,107`, `RecoveryPanels.tsx:83` | `.toFixed(2)` for inputs and CSV | |

The same screen can show `$1,200` (headline, no cents), `$1,200.00` (formatCurrency) and `€…` (formatMoney).

### 5.5 Tabular numerals

The CSS has 59 `tabular-nums` declarations: `reclaim.css` 34, `workspace.css` 6, views 19. They are tied to `.wk-num`, `.wk-table-money`, `.wk-cell-money` and the figure classes. **No TSX applies a tabular class directly**, so any amount that does not land in one of those classes, such as inline text in notes and callouts, gets proportional digits.

---

## 6. Accessibility

**Focus.**
- There is a global `:focus-visible` outline: `workspace.css:148` and `reclaim.css:178`, `2px var(--accent-ink)`.
- Removed outlines with a replacement: `.wk-input:focus` (`workspace.css:638`, gets a ring) and `.wk-search input` / `.wk-select select` / the command input (`reclaim.css:484,656`). These rely on the wrapper showing focus, and there is no `:focus-within` rule.
- `tour.css:30` sets `outline:none` on the tour card.
- `onboarding.css:42` sets `outline:none` on the h1, which is focusable for announcements.

**Dialogs.**
- The Radix dialogs are fine.
- The **command palette** is hand-rolled (`WorkspaceShell.tsx:229`):
  - It has `aria-modal` but no focus trap, so Tab leaves it.
  - Results are plain buttons with no `listbox` or `option` roles and no `aria-activedescendant`.
  - Arrow-key handling sits on `window`, not on the input.
- **Mobile drawer.**
  - The `<aside>` is not a dialog.
  - Focus is not moved into it or trapped there.
  - The background stays in the tab order. Only the scroll is locked (`:147-152`).
- **Switcher menu.** It has `aria-expanded` but no `aria-haspopup` or menu semantics, no arrow keys, and it closes on mouse only (Escape works through the global handler).

**Tabs.**
- `role="tablist"` / `role="tab"` without `tabpanel`, `aria-controls` or arrow keys in Findings (`Findings.tsx:119`).
- RecoveryJourney sets **both `aria-selected` and `aria-pressed` on `role="tab"`** (`RecoveryJourney.tsx:236-237`), which is an invalid combination.

**Keyboard.**
- No component has its own `onKeyDown`. All shortcuts come from the global listener in the shell.
- The single-key `F` shortcut (`WorkspaceShell.tsx:137`) is guarded against inputs but not against screen-reader browse mode.

**Headings.**
- The shell renders `<h1>` for every mode except dashboard and case (`WorkspaceShell.tsx:223`). Dashboard and CaseDetail render their own `h1`, and Launch has one.
- Sections use `h2` with `.wk-display .wk-h2`.
- `CustomizeControls` uses `h3` (`Customize.tsx:48`). When it is embedded in Settings it nests under an `h2`. Inside the sheet it follows the sheet's `h2`.

**Charts.** Every chart is a `role="img"` with an `aria-label` summary. That is consistent, but none has a data-table fallback.

**Contrast (from token values).**
- Light `--text-muted #737373` on `--bg #fafafa` is about 4.5:1, which only just passes. It is used for 12.5px labels and table headers, also on `--surface-sunk #f8f8f9`.
- 10–11px mono labels exist (`reclaim.css:1388`, `.wk-tape b` 10px; `reclaim.css:1405-1409` 11px).
- Six accent fills always carry black text, which is fine. The accent `-ink` variants are hand-tuned per theme and no contrast test exists.

**Reduced motion.**
- There are 20 `@media (prefers-reduced-motion)` blocks, and every view CSS file has one.
- JS checks reduced motion in `CountUp.tsx:3`, `theme.ts:48` and `Onboarding.tsx:48`.
- Gap: `CaseDetail.tsx:586` uses `scrollIntoView({behavior:'smooth'})` unconditionally.

**Copy-dependent selectors.** The tour finds 17 of its targets by heading text (`{ heading: '…' }`) and 35 by CSS selectors such as `.wk-ov .wk-total[data-total="ready"]` and `section[aria-labelledby="case-decision"] .wk-decide-btn:nth-of-type(n)`, across 76 steps. Renaming a heading or a class silently breaks the tour.

---

## 7. Responsiveness

- **14 distinct breakpoints:** 1280, 1180, 1100, 1023, 900, 901 (min), 860, 700, 640, 620, 599, 560, 520, 480. There are no breakpoint tokens and no container queries. One `cqi` font size appears at `workspace.css:301`.
- **Mobile nav.** At 900px and below the sidebar becomes an off-canvas drawer (`reclaim.css:827-892`). The collapsed-sidebar mode is undone at that width (`:828-830`).
- **Per-view coverage:**
  - Each view CSS file has 1180px and 640px rules, except `reports.css`, which has no 640px rule.
  - Dashboard, Settings, Plans, RecoveryPanels, RecoveryJourney and EvidencePanel have no stylesheet of their own and depend on scattered `reclaim.css` rules (for example `.wk-ov-grid` at `:822`, `.wk-evq-grid`).
- **Tables.**
  - `.wk-table td { white-space: nowrap }` (`reclaim.css:343`) relies on `.wk-table-wrap { overflow-x:auto }` (`workspace.css:373`). That rule is relaxed only at 640px (`reclaim.css:991-993`).
  - The Plans comparison table and the Reports vendor table (6 columns plus a sparkline) scroll horizontally on phones.
- **Onboarding.** `grid-template-columns: minmax(420px, 41.67%)` (`onboarding.css:10`) collapses at 900px.
- **Sizes are fixed px by design** (`workspace.css:21-22`). Only density changes `--fs` (14 to 13).

---

## 8. Technical constraints on a redesign

- **State.**
  - All audit, finding and recovery state lives in `AuditApp`'s `useState`: `project`, `environment` and `projects`, mirrored into refs (`AuditApp.tsx:118-144`).
  - It is persisted to localStorage through `ledger/projects` and synced to the server through `projectSync`.
  - `AuditApp.tsx` is 1,087 lines (55 KB) with 63 hook calls and 25 `handle*` callbacks.
  - There is no store and no data context besides `AuthContext` and `PreferencesContext`.
- **Prop drilling.** `CaseDetail` takes **32 props**, 21 of them `on*` mutation callbacks (`AuditApp.tsx:995-1026`). Moving or splitting case panels in a redesign means threading those callbacks again, or introducing a context or store first.
- **Routing.** The routing is hand-rolled (`App.tsx` path table, query-string modes). Findings filters are written to the URL *after* navigating (`AuditApp.tsx:910-917`), because Findings reads them only on mount.
- **Business logic in view files.**
  - Views import 6–15 domain modules each. For example, CaseDetail imports `ledger/caseState`, `recovery/model`, `eligibility`, `financials`, `playbooks`, `vendorStatus`, `claimLinks` and `gmailApi`.
  - `RecoveryPanels` calls the AI draft and Gmail APIs directly.
  - `Findings` runs `evaluateEligibility` per row.
  - The selectors are pure and testable, which is good. Moving the eligibility, status and money derivation into them is a prerequisite for clean presentational components.
- **File size is understated by line counts.** Several views pack JSX onto very long lines:

| File | Lines | Bytes | Lines over 250 chars | Longest line |
|---|---|---|---|---|
| `EvidencePanel.tsx` | 330 | 30 KB | 26 | 797 chars |
| `CaseDetail.tsx` | 635 | 43 KB | 12 | |
| `Findings.tsx` | 154 | 12.7 KB | 11 | |
| `RecoveryJourney.tsx` | 440 | 30 KB | 9 | |
| `WorkspaceShell.tsx` | 235 | | | 678 chars |
| `Dashboard.tsx` | 481 | 30 KB | | |
| `RecoveryPanels.tsx` | 462 | 26 KB | | |
| `WorkspaceTour.tsx` | 406 | 30 KB | | |
| `ImportPanel.tsx` | 525 | | | |
| `selectors.ts` | 589 | | | |

- **No shared layout, table, panel or form primitive in React.** Page header, section, card, panelcard, toolbar, table, grid-row, callout and empty state are CSS-class conventions only.
- 203 inline `style={{…}}` objects in workspace and component TSX. The most are in Audits (20), Gmail (18), PlanBilling (17) and QuickBooksSource (14).
- Tailwind is configured but essentially unused in the product. It appears only in `App.tsx` RouteFallback, `ReclaimLogo` and `ErrorBoundary`. Preflight still resets globally, and `* { @apply border-border }` (`index.css:35`) applies to every element.
- **Tests are coupled to copy and DOM shape.** There are 353 `getByText`/`getByRole` calls in the test files, plus the tour's selector and heading targets, plus the `data-testid` hooks used by the tour (`audits-explainer`, `plans-free`, `connected-accounts`). A redesign will break these in bulk.

---

## 9. The 20 most significant design-system problems (prioritised)

1. **Two token systems override each other.** `workspace.css:26-139` (dark default, Barlow/Inter/JetBrains, `#000`/`#fff`) and `reclaim.css:22-157` (light default, Geist, `#fafafa`) define the same variable names with different values. Which one applies depends on `html[data-surface]`, which only the mounted shell sets. Checkout, legal pages and out-of-shell dialogs render in a different design language. *Redesign impact:* there is no single source of truth to replace, and both must be merged or deleted first.
2. **Theme state is duplicated and desyncs.** Two `useTheme()` instances (`AuditApp.tsx:108`, `preferences.tsx:111`) drive two Appearance controls on the same Settings page (`Settings.tsx:76` and `:94-110`), plus the topbar toggle (`WorkspaceShell.tsx:215`). *Impact:* visible bug, and a theme provider needs to sit above the shell.
3. **No React component layer for primitives.** There are 130 hand-written `className="wk-btn"` buttons, 115 `wk-panelcard`, 39 `wk-callout` and 34 `wk-panel`, with variants passed as `data-*` strings. The shadcn kit in `components/ui/*` exists but is unused. *Impact:* every view must be touched by hand to restyle, and nothing enforces consistent variants.
4. **No type scale.** 27 px sizes, including 10 steps between 10 and 15px. Plus 33 inline `fontSize` values (for example `Locked.tsx:21-22`, `Settings.tsx:60`). *Impact:* hierarchy is decided per rule, so a new scale needs a sweep of CSS and TSX.
5. **Eight font families loaded; three different stacks across the product.** Geist in the workspace (`reclaim.css:72-74`); Barlow, Inter and JetBrains on checkout and legal (`workspace.css:73-75`); Schibsted on onboarding (`onboarding.css:24`); Manrope and Newsreader only on marketing (`index.css:1-3,41`). *Impact:* performance cost, and brand inconsistency between onboarding, workspace and checkout.
6. **The shell is not a stable layout.** Four `AuditApp` branches each mount their own `WorkspaceShell` (`AuditApp.tsx:842,871,927`), and `PreferencesProvider` is nested inside it (`WorkspaceShell.tsx:82-88`). *Impact:* the shell remounts on state transitions, and sibling dialogs cannot read preferences. A redesigned app frame needs to sit at the top.
7. **The main data list is not a table and not a reusable grid.** The Findings rows are buttons in a div grid (`Findings.tsx:134-150`), with a 6-column template hardcoded in a "shared" class (`reclaim.css:490`) and mobile handled by `nth-child` hiding (`:836-864`). The other 11 tables are raw `<table>` elements with inconsistent `scope`. *Impact:* a redesign needs a real DataTable primitive (columns, sort, density, responsive).
8. **No sorting UI, pagination or virtualization; heavy unmemoised derivation.** No `useMemo` in the main views. `evaluateEligibility` runs per row over all findings (`Findings.tsx:142`), and `all.find` runs per plotted item (`:130`). *Impact:* large ledgers will lag, and any richer table redesign makes it worse.
9. **At least seven money formatters with conflicting fallbacks.** `formatCurrency` puts the code first (`lib/format.ts:254`, 15 files), while `formatMoney` puts it last (`workspace/money.ts:32`). Headline and table cents differ, and there are inline `toLocaleString` and `toFixed` calls. Even `Findings.tsx:144` and `:151` mix two formatters. *Impact:* inconsistent figures in a finance product, so one money component is needed.
10. **About 20 bespoke chart components, no chart primitive.** Three different donuts or rings (`KindDonut`, `DecidedRing`, `MiniPie`), six tape or bar variants, and five copies of a grow keyframe (`reclaim.css:781,1357`, `audits.css:54`, `recoveries.css:25`, `reports.css:56`). *Impact:* a visual redesign would rewrite each one separately, so consolidating into 3–4 chart primitives is worth doing first.
11. **Four overlapping badge systems.** `StatusChip` (5 tones), `KindChip` (3 classes), `.wk-fcode` (4 categories) and `Strength`. Kind tokens and status tokens are separate colour maps (`reclaim.css:47-62`), and `KindChip` and `.wk-fcode` disagree on the category key (`Findings.tsx:141`). *Impact:* the colour semantics are unclear, so one Badge with a semantic tone enum is needed.
12. **About 2,000 lines of dead UI, plus about 16k lines of dead landing code.** `components/ui/*`, `billing/UpgradeDialog`+`CardField`, `useEntitlement`, `TutorialTour`+`tutorial.css`, `GuestBanner`, `WorkObject`+`objects.ts`, `vercel.css`, `styles/theme.css`, `components/landing/*`. Also 45 unreferenced classes in the live sheets. *Impact:* misleading search results, and 7 npm dependencies kept alive only by dead code.
13. **Design-intent comments contradict the code.** "No pills / No shadows / Barlow in capitals" (`workspace.css:9-20`, `reclaim.css:4-8`) versus pill chips, `--shadow-rest` and Geist with no transform (`reclaim.css:47,96,180`). *Impact:* anyone redesigning from the comments will be misled, so they should be rewritten or removed.
14. **The z-index has no scale.** 12 raw values. The command palette (100) sits above modals (61), and the tour (400) sits above dialogs it opens (`reclaim.css:652`, `tour.css:3`, `workspace.css:498-511`). *Impact:* layering bugs once more overlays are added.
15. **The hand-rolled command palette, switcher and drawer lack focus management.** `WorkspaceShell.tsx:203-209,229-233`, `reclaim.css:876`. No focus trap, no listbox semantics, no `aria-haspopup`. *Impact:* the redesign should build these on Radix (already a dependency) rather than restyle them.
16. **Radius, shadow and spacing scales are declared but bypassed.** 29 radii (versus the declared 6/8/14/20 at `reclaim.css:17`), 28 shadows, 150 off-grid spacing declarations (`10px` ×94), and density tokens (`--pad`, `--gap`, `--row`) that most rules ignore. *Impact:* density and compact mode only half work, and the new scale needs a mechanical sweep.
17. **Duplicate global keyframes and 11 `!important` declarations.** `wk-rise` and `wk-fade` are defined in both sheets (`workspace.css:608,874`; `reclaim.css:773-774`), with load order deciding which wins. *Impact:* fragile cascade, so motion tokens should be defined once.
18. **`.wk` couples tokens to the app-grid layout.** `workspace.css:78-90`. Every portal has to add `wk` and then undo the grid (`workspace.css:495-515`). *Impact:* separate a token-scope class from the layout class.
19. **Plan-gate UI is scattered and partly unreachable.** Gate checks sit inline in 7 files. `fullLetters` is true on Free, so three upsells never show (`RecoveryPanels.tsx:81,275,309`). The `auditsPerMonth` copy shows "of ∞" (`AuditApp.tsx:901`). Growth and Flat have identical limits. `UpgradeDialog` is mounted separately in at least 5 places. *Impact:* the redesign should define one `<Gate feature>` component and one upgrade surface.
20. **Redesign blast radius: prop drilling, tests and tour coupling.** `CaseDetail` takes 32 props, 21 of them callbacks (`AuditApp.tsx:995-1026`). There are 353 text and role queries in tests. 52 tour targets are bound to headings and class selectors (`WorkspaceTour.tsx`, for example `section[aria-labelledby="case-decision"] .wk-decide-btn:nth-of-type(n)`). *Impact:* plan a data and context layer and stable `data-tour` anchors before restyling, or every layout change breaks the tour and tests.

---

*Not checked:* runtime rendering (the primary agent covered it in the browser), the marketing `landing-site/` folder, the server, and the computed cascade for individual elements; specificity winners were reasoned from selectors, not measured. Contrast ratios are estimated from token hex values, not measured on rendered pixels.
