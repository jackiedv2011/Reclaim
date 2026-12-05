# Reclaim V4: independent review after the unify pass

2026-12-04. Reviewer did not build V4. Everything below was measured or seen on the running preview (`http://localhost:5543/`) at 1512×945, DPR 1.2698, light mode, unless noted. Phone: 390×844 at DPR 2. Images are in `review/unified/`. No source code was changed.

Scripts (in the reviewer's scratchpad, not the repo): a route walk with console capture, a probe of every interactive control's computed style across 15 routes, a probe of every green colour and every `.tag`, a probe for clipped text, empty boxes and overlapping text on 29 routes, a contrast probe, and a phone probe for the Reject menu.

## Verdicts

| Check | Verdict | One line |
|---|---|---|
| 1. Reads as one product | **MINOR** | One shell, one type scale, one button set and one tag set hold across every screen. About ten local inconsistencies remain. The worst is one approval shown with three different statuses. |
| 2. Each screen still reads as its reference | **PASS** | All 16 layouts survived. Recoveries and the recovery page lost Linear's left-hand status glyphs because SYSTEM required it, so they read slightly more generic. |
| 3. Anything broken | **MINOR** | No console errors on any route, both themes, or phone. Every click tried worked and every menu is on screen. Six visual breakages remain: a dead strip, truncated tags, colliding labels and empty favicon slots. |
| 4. Dark mode and phone | **MINOR** | Dark mode is coherent on all five routes. The primary button fails contrast at 3.63:1. The phone page passes, and the Reject menu sits at x 16–256 inside the 390 screen. |

## Ranked defects

Sizes are in CSS px. A "Fix" names the file or class where the cause could be found.

| # | Route | What is wrong | Size | Fix |
|---|---|---|---|---|
| 1 | `#/approvals`, `#/approvals?id=a-harbor`, `#/recoveries`, phone `#/approve/a-harbor` | **One state, three readings.** Harbor Dairy shows "Waiting 2 days" as a caution tag in the list, "Ready to request" as a neutral tag in the detail's Status row and on the phone, and "Ready to request" in Recoveries next to the sentence "Waiting on Marco · 2 days". The recovery page also shows "On track". | 3 screens | `screens/Approvals.tsx:141` builds its own `<Tag tone="caution">Waiting {a.days} days</Tag>`. Use the same `StatusGlyph`/`liveOf(...).status` as line 158, and put "waiting 2 days" in the `--t-small` sentence after the tag, as SYSTEM §10 says. Decide whether a request waiting on Marco is "Ready to request" or a status of its own, and use that everywhere. |
| 2 | dark: `#/home`, `#/recoveries/r-coastline`, `#/vendors/sierra` (every primary) | **Primary button fails contrast in dark mode.** The text is white on `#6c7cf0`, which is 3.63:1. It needs 4.5:1. | every primary | `styles/system.css:115` and `:131` set the dark `--accent: #6c7cf0`. Keep `#5266e6` for the button fill (4.77:1) and keep the lighter value only for `--accent-ink`. |
| 3 | `#/findings/f-sc-unusual`, `#/findings/f-pp-dup` | **Dead strip under the full-window finding page.** Both panes stop at y 881, which leaves an empty white band 64 px tall across the whole width (`ev-broken.png`, `zoom-finding-page-bottom.png`). | 1512×64 | `styles/v4-findings.css:100`: `.mf-review { height: calc(100vh - var(--band)) }` subtracts the top band on a page that has none. Use `100vh` there and on `.mf-pane`. The grid then gets a spurious 103 px second row. |
| 4 | `#/recoveries/r-sierra` | **Money that came back is not green.** "Returned $3,400.00" in the Progress card is ink-1. The same amount is green on Home and on the vendor page. | 1 figure | `styles/recoveries.css:122`: `.rc-prog .legend b { color: var(--ink-1) }` (0,2,1) beats `.rc-prog .returned` (0,2,0) at line 75. Add `.rc-prog .legend b.returned { color: var(--returned) }`. |
| 5 | `#/payments?open=…` (panel open) | **Status tags ellipsized.** The Finding column is 96 wide and cuts "Unusual amo…", "Bank details …", "Duplicate pa…", "Invoice numb…". A tag should never truncate. Vendor names are also cut ("Mission Street Bake…"). | 12 cells, 5–46 px short | `styles/records.css:8`: `.ell` wraps the tag. Give the Finding column a minimum width that fits the longest tag (about 140) and drop Bill and QuickBooks id first when the panel opens, as the closed table already does. |
| 6 | `#/vendors` | **Name cut by its own tag.** "Golden State P…" sits beside "Bank changed Nov 18". The Open select "2 findings · 1 recov…" is also clipped. | 43 px and 6 px short | Shorten the tag to "Bank changed" and put the date in its title. Widen the Open column by about 10 px. |
| 7 | `#/findings?open=…`, `#/payments?open=…`, `/` Ask panel | **Three panel placements.** The drawer floats inset below the band (top 92, r12, float shadow). The payment panel floats over the band from y 15. The Ask panel is flush, full height and square. SYSTEM §11 asks for one panel (`ev-panels.png`). | 3 variants | Put the drawer's top, right and bottom insets on `.panel` in `system.css`, and remove the local offsets from the payment panel (`.rec-panel`/`.v4-sp` in `records.css`) and from `.v4-askp`. If the Ask panel should stay docked, write that exception into SYSTEM §11. |
| 8 | `#/findings`, `#/insights`, ⌘K, `#/ask`, drawer proof | **Money drawn two ways.** Home, the tables and the drawer headline raise the cents (`$3,502.⁰⁰`). The Findings KPI strip (`$3,502.00`, 26 px, not `--t-figure`), the Insights "Paid to vendors" list, the palette, Ask answer tables and proof tables print flat `.00`. | 5 places | Use the `<Amount>` component in the Findings KPI strip (`screens/Findings.tsx`), the Insights vendor list, `CommandPalette.tsx` and the Ask table. Choose whether table cells raise cents and apply it everywhere. |
| 9 | several | **Same action drawn differently** (`ev-one-meaning-two-ways.png`). **"Preview Marco's page"** is a secondary pill with an eye icon (`Approvals.tsx:51`) but ghost text with no icon (`RecoveryPage.tsx:284`). **"Open recovery"** is a ghost link (`Approvals.tsx:45`, `:186`) but a secondary pill (`Approvals.tsx:161`). **"Import payments"** has three icons: plus (`Home.tsx:90`), download (`Findings.tsx:92`) and list (`Payments.tsx:72`). **Ask Reclaim** is `>_` in the nav and the floating button, but a sparkle in Settings (`Settings.tsx:190`). The sparkle also marks "Bank details changed" on Insights and findings in the Vendors Open column. **Recoveries** is ⇄ in the nav but a download arrow on the vendor tabs and Highlights card, and **Findings** is a list in the nav but a magnifier on the vendor tabs. | 6 pairs | Keep one drawing per meaning in `components/Icon.tsx` (SYSTEM §9) and one button kind per action. |
| 10 | across the app | **Text links in two colours.** Accent ink is used for "View", "3 of 3 passed", "Add the invoice" and "Open". ink-2/ink-3 text is used for "Open in QuickBooks", "Mark reviewed", "View all" (vendor page), "View all 7" (Insights), "Spend chart" and "Open recovery". | about 10 links | Pick one. SYSTEM gives `--accent-ink` to links, so move the neutral ones to `.mf-link`/accent ink, or make them `.btn ghost`. |
| 11 | `#/findings/:id` vs `#/findings`, drawer, vendor page, approvals | **Verdict drawn two ways.** "Holds up" and "Can't tell" are tags everywhere except the finding page's review card, where they are a dashed-underlined word ("Holds up."). | 1 component | Use `<Tag>` with the verdict tone in `FindingPage.tsx`'s review card. Keep the dashed underline only as the tooltip affordance, as the drawer does. |
| 12 | `#/ask?t=…` | **Empty slots.** The sources stack is three blank grey 16 px circles and reads as a toggle switch (`zoom-ask-sources.png`). | 34×16 | `styles/ask-ws.css:69–71` `.favs`. Remove it, or put real glyphs in it (doc, db, payment). |
| 13 | `#/recoveries/r-bayview` | **Axis labels collide and clip.** "Nov 27" is drawn twice at the right edge and shows as "Nov 27N…". Start and end are the same day, so the scope curve also stretches across the whole chart (`zoom-bayview-axis.png`). | about 50 px | `screens/RecoveryPage.tsx:217`: skip the first label when it is the same day as the end, or when `askedAt / W > 0.85`. Draw a point instead of the ramp when the span is 0 days. |
| 14 | `#/recoveries` | **Counts disagree.** The tab reads "With vendor 2" but the group reads "With vendor 1" (the tab also counts Partly returned). | 1 number | Count the same way in `screens/Recoveries.tsx`, or rename the tab. |
| 15 | drawer `#/findings?open=f-pp-dup` | **The reason for the disabled Confirm is out of sight.** The Quick-check checklist now sits fully below the fold (body 902/720 scroll). The footer says "Finish the checks to confirm" with no way to reach them. Before the unify pass the checklist peeked above the footer. | 182 px below the fold | Make "2 of 3 confirmed" a link that scrolls to the checklist, or move the checklist above Proof. |
| 16 | `#/ask?t=…`, drawer with Ask docked | **Two primaries in one view.** "Apply filter" (or "Open as finding") and the composer's send button are both `.btn.primary`. With Ask docked, the drawer's Confirm and the Ask send button are both primary. | 2 views | Make the composer send button `btn icon`, filled with accent only while it holds text. |
| 17 | `#/approvals?id=a-harbor` | The "The email" and "Details" chevrons hang 26 px left of the content column. This was fixed on the phone but not on desktop. | 26 px | Use the phone rule (chevron after the heading text) on the desktop detail. |
| 18 | `#/approvals?tab=decided` | The "Check result" column shows "Approved", which is a decision, not a check result. | 2 cells | Rename the column to "Decision" on this tab, or show the check verdict. |
| 19 | `#/approvals` | **Title drift.** Page titles sit at y 88 (Findings, Vendors), 92 (Insights), 96 (Payments) and 112 (Approvals, also 33 px further right). The Recoveries list, the recovery page and Ask use a 14/500 bar title instead of 26/400. The bar titles are Linear's and Perplexity's intended layout, but the y and x drift is not. | 8–24 px | Align the Approvals and Payments heading padding with Findings in their screen CSS. |
| 20 | `#/recoveries/r-*` | **Avatars used for documents.** The latest-update line shows letter circles "F" (Follow-up), "R" (Request) and "C" (CM-1182). SYSTEM §8 says avatars are for people and vendors. | 1 per page | Use the doc Icon instead. |
| 21 | `#/findings/f-sc-unusual` | **A second source chip.** "Invoice copy" is a bordered white chip, while every other source is a `.src` grey fill (`zoom-src-chips.png`). | 1 chip | If it means "missing", write that variant into SYSTEM §2. Otherwise use `.src`. |
| 22 | `#/findings` with `/` docked | The toolbar wraps, leaving "Run checks" and the list icon alone on a second row 50 px tall. Cells are truncated to "Check 1…". | 50 px band | Let the tabs scroll, or collapse the tabs into the chip menu when the panel docks. |
| 23 | `#/vendors/sierra?tab=spend`, `#/payments?open=…` | **Frames inside frames.** The Spend card holds a second sunken box, and the payment panel holds a bordered "In findings" table plus a "QuickBooks Online record" card. | 2 places | Use rules or `--sunken` without a border inside cards. |
| 24 | `#/home` | The "To review" line is ellipsized to "…1 possible dupli…" in a 351-wide slot that needs 526. | 175 px short | Shorten the copy ("4 findings to review") or let it wrap. |
| 25 | `#/ask?t=new` | Asking a new question returns a stored thread headed "Asked by Dana · Yesterday, 4:05 PM". This is a prototype artefact, but it reads as a bug. | — | Stamp the time of the new question. |
| 26 | `#/vendors/sierra` (every tab) | The left column's rule stops about 100 px above the bottom of the page. | 100 px | Make the column `min-height: 100%`. |
| 27 | SYSTEM conflict, not a builder defect | **Green is not only for money back.** "Holds up" and "Approved" use the `--positive` green tag on 6 routes (Findings, drawer, vendor page, Approvals list, detail and phone). SYSTEM §Colour allows this, but the founder's rule is "green only for money that came back". All other green is money returned (`colors.txt` probe: Home "$3,400.00", vendor "$3,400.00 returned"). | 6 routes | Decide in SYSTEM. If green is for money only, map `positive` to `--neutral` or `--accent-tint` for verdicts. |
| 28 | `#/findings`, vendor page | **Verdict ranking looks inverted.** "Doubtful" is a neutral grey tag while "Can't tell" is amber, so the more negative word looks calmer. | — | Check the tone map in the verdict tag. |

## Check 1: does it read as one product?

The answer is yes, with exceptions. Every desktop page except Settings and the finding page sits in the same Mercury shell. The census and my control probe agree on five button kinds: primary, secondary, ghost, danger and icon, all 32 tall pills at 14/500. Tabs are the same pill row everywhere (Findings, Recoveries, the recovery page, Approvals, the vendor page, the payment panel and the phone). Filter chips are 32 tall, r8 and bordered everywhere. Tags are 20 tall, r4 and tint-filled, and contain no icons; no tag is nested inside a chip. Avatars are the same grey circle for people and vendors. Field rows use a label column of about 132 and a 44 pitch in the drawer, the finding page, the recovery rail, the email and the payment panel. The toast and the palette use the same white card with the float shadow. One system leftover is not counted by the census: the band's "Ask Reclaim" outlined accent pill, which is a sixth button look on all 13 shell routes.

Where one meaning is drawn two ways (count: 10):

1. Harbor's status (defect 1).
2. Money format (defect 8).
3. Returned money colour (defect 4).
4. The verdict as a tag or as a word (defect 11).
5. "Preview Marco's page" (defect 9).
6. "Open recovery" (defect 9).
7. "Import payments" icon (defect 9).
8. The Ask icon (defect 9).
9. Text link colour (defect 10).
10. Panel placement (defect 7).

Evidence: `ev-one-meaning-two-ways.png`, `ev-panels.png`.

**One primary per view.** This holds on every route except Ask (defect 16). Findings, Payments, Vendors, Recoveries, Approvals and Insights have no primary, which is allowed.

**Leftover reference styling.** No odd fonts, colours or radii remain, and the census agrees. Two frames sit inside frames (defect 23). The Linear inset canvas is gone from Recoveries.

## Check 2: layouts against their references

Images `sbs-*.png` show three columns: reference, pre-unify verbatim (`compare/*/v4.png`) and now.

| Screen | Reference | Survived? | Notes |
|---|---|---|---|
| Home | Mercury 24 | Yes | Welcome row, action pills, the two 424 cards and the lower cards are intact. Closer to Mercury than before: the pink "automate" band became sunken grey. |
| Findings | Mercury 01 | Yes | The D2 tabs moved out of the chip menu into pill tabs (SYSTEM allowed this). The per-row verdict dropdown became a tag, and the round chevron button became a bare chevron. The table proportions match. |
| Drawer | Mercury 02 | Yes | Header, amount, timeline and field rows are intact. The checklist dropped below the fold (defect 15). |
| Finding page | Mercury 34 | Yes, better | It is now full window like Mercury 34, not inside the shell. The only fault is the dead strip (defect 3). |
| Payments and panel | Mercury 03 | Yes | Bordered ledger, info card and panel with tabs are intact. |
| Vendors | Mercury 01 | Yes | Unchanged structure. |
| Vendor page | Attio 34 | Yes | Record column, icon tabs, Highlights grid, Activity, Notes and Tasks are intact. |
| Recoveries | Linear 02/04 | Mostly | The grouped bands, ID, title, chevron and subtitle rows read as Linear. The status glyph before each title is gone and the status is now a tag on the right, as SYSTEM §10 requires. This is a little more generic than Linear. |
| Recovery page | Linear 19 | Yes | The main column plus rail, Properties and Resources rows, Latest update, step chart and People/Emails pills survived. The step diamonds became "Done/Now" tags, so it reads less like Linear's milestone list. |
| Approvals list | Ramp 29 | Yes | 64 rows, two-line vendor/requester, a sunken filter band and an Actions column. Ramp's green "Approve" became a secondary "Nudge". |
| Approval detail | Ramp 39 | Yes | Avatar, amount line, big title, tabs, recommendation box, disclosures and a centred sticky footer. |
| Phone approval | Ramp 39 | Yes | Danger "Reject" and primary "Approve and send" at 44. |
| Ask panel | Attio 27 | Yes | A flush 360 panel with a header row, suggestions and a composer. |
| Ask page | Perplexity 05 | Yes | A 56 header with title, badge and actions, a 710 answer column, a sources/questions rail and a floating composer. Perplexity's dark "Share" slot is now a secondary button. |
| Insights | Mercury 25 | Yes | Brush timeline, three KPIs, insight list beside the chart, and lower cards. The bars are now grey with an accent series, as the chart rule requires. |
| Settings | Linear 36 | Yes | Its own frame, a 640 column, grouped rows with icon tiles. |

## Check 3: broken things

- **Console:** no errors or warnings on 29 desktop routes, 5 dark routes, the Ask run, the toast and the phone.
- **Clicks:** the following all worked: a row click opens the payment panel, a row opens the approval detail, the Spend tab, `/` docks Ask, ⌘K opens the palette, Discard shows a "Follow-up discarded · Undo" toast, a typed question answers, and Reject → reason menu → "Other…" form.
- **Menus:** the phone Reject menu is at x 16–256 and y 651–783 at 390×844. The "Other…" form is at x 20–252. Both are on screen.
- **Empty glyph slots:** `StatusGlyph` with `word={false}` has no callers, so no vendor circle or recoveries diamond renders empty. The only empty slots found are the Ask favicons (defect 12).
- **Clipped or overlapping text:** defects 3, 5, 6, 13, 24 and the minor clips in 22. No visible text overlaps; the probe's hits were all inside clipped or overlaid containers.

## Check 4: dark mode and phone

Dark mode was checked on `#/home`, the drawer, `#/recoveries/r-coastline`, `#/insights` and `#/settings` (`dark-*.png`). The tokens map cleanly, the returned green is lifted, the flag bars turn pink, and the cards, tags and chips stay legible. The only failure is the primary button's contrast (defect 2). The Progress chart's grey scope curve is faint in dark mode but readable.

The phone page `#/approve/a-harbor` (`phone-*.png`) has no horizontal scroll (scrollWidth 390), a 16 gutter and 44 tall actions. The Reject menu sits on screen. The "Ready to request" status conflict (defect 1) shows here too.

## Files

- `review/unified/light-*.png`: the light-mode walk
- `review/unified/dark-*.png`: dark mode
- `review/unified/phone-*.png`: the phone page and Reject menu
- `review/unified/sbs-*.png`: reference, verbatim and now, side by side
- `review/unified/ev-*.png`: evidence boards for checks 1 and 3
- `review/unified/zoom-*.png`: zoomed crops
