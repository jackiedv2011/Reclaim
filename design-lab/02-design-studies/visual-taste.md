# Visual taste: why these products feel good

Phase 2 synthesis (2026-12-03). This file does not repeat the five studies. It pulls out the few decisions that run through all of them and explain the *feel* of Mercury, Linear and Attio (with Stripe and Ramp as supporting cases), and turns them into one consistent draft foundation for V3.

**Sources.** Every claim traces to a study section and an evidence file. Study names are shortened:
- **SPC** `spacing-and-layout.md` (evidence `evidence/spacing/`)
- **TYP** `typography.md` (`evidence/typography/`)
- **COL** `color-and-surfaces.md` (`evidence/color/`)
- **CMP** `component-craftsmanship.md` (`evidence/components/`)
- **INT** `interaction-design.md` (`evidence/interaction/`)
- **AI** `ai-layer.md` (`evidence/ai/`)

Notation follows `AGENT-BRIEF.md`: **M:** measured (the method is in the cited study), **E:** estimate. Reference sizes are CSS px of the captures, which are **1512** wide (Mobbin at 1.2698, calibrated in Phase 3; see "Scale correction" below); a value written "new (was old)" gives the Phase 2 reading at an assumed 1.333 as *old*. V3 sizes are CSS px at a 1440 viewport. V2 values come from source CSS.

**Weighting.** Per the D3 note, Mercury, Linear and Attio carry the visual argument. Stripe is used where it is the clearest case of a shared rule. Ramp is used for workflow (verdicts, queues, sticky decisions, approvals), not for its visual identity.

**The one-sentence answer.** These products feel crafted because every visual value is *chosen relative to something else in the same product* (a step relative to the canvas, a line relative to the step, a weight relative to a size, a row relative to its tallest control, an AI mark relative to a state), while V2's values were each picked per component from a library default. The principles below are the specific relations.

---

## Scale correction (Phase 3, 2026-12-03): what changed

Phase 3 calibrated every Mobbin screen the studies cite (`01-reference-library/SCALES.md`): **all are 1.2698 image px per CSS px (a 1512 viewport), none 1.333.** Every Mobbin CSS value in this file is corrected inline as **"new (was old)"**, where *old* is the Phase 2 reading at an assumed 1.333 and *new* is ×1.05 or the recreation's token. Mercury 24 and 25, recorded as 1.333 in their recreation notes, are 1.2698 too (their sidebars are pixel-identical to Mercury 02 and 01). What that changes in the conclusions:

1. **Row heights (P8, C16).** The studies' 34 / 42 / 48 are *list and table rows* (Attio grid, Linear issue list and Stripe payments, Mercury transactions), measured over 10–14 rows. They become **36 / 44 / 50**. Linear's 28 in the recreations is a different element (sidebar items and the project page's diff rows); the studies' Linear nav pitch (27.8, now 29.3) is that 28 row plus a 1 px gap, so the two sources agree. Consequences: V3's **44** one-line row now *equals* Linear and Stripe instead of sitting 2 px above them; V3's dense **36** equals Attio, Stripe's ledgers and Mercury Books exactly; Mercury's ledger row is **50** (40 px selects), so V3's **48** with a 32 px button keeps P8's logic (tallest item + air) but no longer matches Mercury's number; Linear's two-line inbox is **57**, so the E: 56 two-line row is now 1 px from a reference rather than 2. P8's claim holds and is stronger. Its side remark that references "cluster on a 4 px grid" weakens: Mercury's 50 row and 7 drawer inset and Linear's 29 nav pitch are off the grid.
2. **Nav pitch (C17).** Dense becomes 29–30 (was 28) and airy becomes Mercury's **40 = 36 pill + 4 gap** (was 38 = 34 + 4). The reason given for 36, "rather than Mercury's 38 to stay on the 4 grid", is gone: Mercury's 40 is on the grid. 36 still has its other reason (nav pill = 32, the page-button height), but 40 vs 36 is now an open choice (**R → T**). V2's 31 is 1–2 px from the dense position, so "31 is neither" is true of its origin (padding), not its size.
3. **Drawer (C6, SPC §5).** Mercury's drawer is **394** wide with a **7** inset (was 374 and 8). V3's 400 is now within 6 px of Mercury rather than "between Mercury and V2"; the fact-grid reason for 400 stands.
4. **AI workspace column (C21).** The 1.333 "correction" made in Phase 2 is withdrawn: composers are Perplexity **720** (the recreation's token), Claude ≈ **736–756**, Mercury ≈ **619** (were 672–686, 701–720, 590). 680 is still inside the range; Perplexity's 720 is the one exact reference value, so 720 is the alternative to test.
5. **Body size.** Attio's UI text is **14** (Inter 14, −0.006 em; was 13), so Linear is the only 13 px reference; Mercury ~15, Stripe and Ramp ~14. V3's 13 px body now rests on Linear alone (TYP §10's "13 vs 14" question is sharper, not settled).
6. **Unchanged:** every colour, contrast, percentage (sidebar 14–18%, drawer 26–28%, docked panel 23–24%) and ratio (cents 73%, two-line ≈ 1.3× one-line); the 24 gutter (Mercury's recreation token is 24 at 1.2698); the page-title decision C4 (references ~23–27 now, still below 28).

---

## Principles

### P1. Hierarchy comes from size and position; weight is almost never used

**Claim.** The references rank text by *where* it sits and *how big* it is. Weight stays at 400 for nearly everything, including titles and money. A second weight (500) appears only for structure: a selected nav item, a group header, a button.

**Evidence.**
- M: Mercury sets its page title, balance and table cells in the same regular weight (darkness proxy 0.333 title vs 0.327 cell). TYP §3 Mercury, `evidence/typography/02-mercury-table.png`.
- M: Linear's 13 px issue titles are 400–450; only group headers and section names are heavier. TYP §3 Linear, `04-linear-list.png`.
- M: Attio is 14 px (was 13 at an assumed 1.333) / 400 everywhere except 500 column headers. TYP §3 Attio, `06-attio-table.png`.
- M: Ramp's vendor page is a ~40 px regular title over a flat 14 px / 400 world, and labels and values differ by colour only. TYP §3 Ramp, `09-ramp.png`.
- Stripe is the counter-case: it bolds, but strictly by role (headings, labels, amounts) and never inside user data. TYP §3 Stripe.
- M: V2 declares 500 64 times and 600 ten times. The selected row turns 500, so the text reflows on selection. TYP §8 Fault 2, `11-v2-vs-linear-mercury-table.png`.

**Clearest in.** Mercury (one weight), Linear (one size jump), Attio (one size, weight only for headers).

**For Reclaim.** 400 is the default for all content, including titles and every money figure. 500 is allowed for exactly four things: the selected nav item or tab, buttons, group or section labels at 13–15 px, and status tags. No 600 or 700. A selected row is shown by its fill, never by weight.

### P2. Few sizes, far apart

**Claim.** A type scale reads as hierarchy only when its steps are big enough to see. The references use four or five sizes with jumps of 15–40%, and one display size per page. Sizes 1 px apart read as "slightly off", not as rank.

**Evidence.**
- M: Linear uses 12 / 13 / 15 / 23 (was 22). Mercury uses ~12 / ~15 / ~20 / ~25–27 (was ~12 / ~14 / ~18 / ~23–26). Ramp uses 12 / 14 / 20 / 40. TYP §1 item 2, §8 Fault 3.
- M: V2 uses 12 distinct sizes, six of them between 10 and 15 px. A 14 px company name over 13 px nav, or a 15 px section heading over 13 px rows, differ by 7–15%. TYP §8 Fault 3.
- M: every reference page has a title, top-left, and it is the largest text on the page: Mercury ~25 regular (was ~23), Stripe ~26 bold (was ~25), Ramp ~40 regular. V2 Findings and Home have no title. The largest text on Findings is the drawer amount at the right edge. TYP §8 Fault 1, `13-v2-vs-refs-page-title.png`, SPC §8 F4.

**Clearest in.** Linear (one jump, 13 → 23 (was 22), only on the object you are looking at), Mercury.

**For Reclaim.** Five sizes: 12, 13, 15, 20, 28, plus an optional 40 for an entity name on a full page. Every page opens with a 28 px title at top-left. Prose the person must *read* (AI verdicts, emails) is 15 px. Lists the person *scans* stay 13 px.

### P3. Surfaces are separated by tiny fill steps, confirmed by faint lines, never by boxes

**Claim.** The references separate the sidebar, canvas, selected rows and group bands with fill steps of 1.5–3.5% lightness, and confirm them with hairlines at about 1.10 contrast. A step that small is felt as a change of material rather than seen as a grey panel. A strong line with no step (V2) is what reads as "a CSS border on a div".

**Evidence.**
- M: Mercury sidebar `#fbfcfe` on a white canvas, a 1.5% step, with a `#f1f1f3` hairline (1.10). COL §1, `evidence/color/v2-compare/01-shell-surfaces.png`.
- M: Linear frame `#f3f3f3` around an inset canvas `#fcfcfc` (r 13.5 by fit, was 12.9; the Linear 19 recreation uses 12), a 3.5% step. Group headers are `#f3f3f3` bands with no rules at all. COL §2, `evidence/components/table-linear-annotated.png`.
- M: Attio sidebar `#fbfbfb`, a 1.6% step, edge 1.11. COL §3.
- M: every in-page divider in every reference falls between 1.07 and 1.16 contrast. COL §7.2.
- M: V2's sidebar is `#ffffff`, identical to the canvas. One `#ececec` line (1.17–1.18) does all the separating. COL §8 item 2.
- The same relation holds for grouping inside the page. Linear has no row rules, and Ramp's and Stripe's key/value rails have none. Mercury rules only between drawer *sections*. V2 rules table rows, drawer facts, activity entries, Home rows and the Returns list, so no rule marks a real boundary. SPC §7 "Proximity vs dividers", SPC §8 F8, `evidence/spacing/sbs-3-drawers.png`.

**Clearest in.** Mercury (1.5% plus a hairline), Linear (3.5% bands, no rules), Attio (1.6%).

**For Reclaim.** The sidebar sits on a 2.5% step (`#f8f9f8`) with one `--line-subtle` edge. Selection and hover are fills, not lines. Rules appear only between rows of clickable records and between sections. Never a rule *and* a box around the same group.

### P4. The greys carry the brand's temperature

**Claim.** None of the references uses a stock grey ramp. Each tints its neutrals a few levels toward its own hue. On surfaces the shift is invisible (R−B of 3–5), on text it is felt (14–20). That tint is what makes the accent look native rather than pasted on.

**Evidence.**
- M: Mercury's greys lean cool and violet: text `#131419` / `#515055`, column headers `#8b8a8f` (3.4:1, re-measured in `review-phase2.md` §1 row 13; TYP's `#727177` was wrong), sidebar R−B −3. Its dark theme keeps the same blue temperature, and the Send fill stays exactly `#5367e7`. COL §1, TYP §6, `evidence/typography/14-text-colour-tiers.png`.
- M: Stripe's ink is navy (`#0a111d`, `#2b3642`), so a white page with no purple in view still reads as Stripe. COL §4.
- M: Ramp's greys lean olive and warm toward its chartreuse (`#2e2e27`, `#707062`). COL §5.
- Linear is the one neutral product (R−B 0). It compensates with the inset-canvas frame and colour-coded status glyphs. COL §2.
- M: V2 text uses Tailwind *neutral* (`#171717` / `#525252` / `#737373` ×102) and its fills use Tailwind *zinc* (`#f4f4f5` / `#e4e4e7` / `#d4d4d8`): two stock families of slightly different temperature. CMP §16.1 calls this "the single biggest component-library tell". COL §8 item 1, TYP §8 Fault 5.

**Clearest in.** Mercury (cool through both themes), Stripe (navy ink). Linear shows how to succeed without a tint.

**For Reclaim.** One neutral ramp, tinted a hair toward the brand green (hue ~135), with the green-black ink doing most of the work. The tint is a hypothesis to test by eye (see Conflicts C14). Never a raw library value.

### P5. The accent is a scarce signal with one meaning

**Claim.** On a typical screen the brand accent covers 0.05–0.3% of the pixels: one filled button, one selected label, or one chart line. It means "the next thing to do" and nothing else. No reference uses its accent as its success colour. Good-news greens are muted inks.

**Evidence.**
- M: median accent share is Mercury 0.05%, Linear 0.00%, Ramp 0.21%, Stripe 0.24%, Attio 0.27%. It rises above 2% only on chart screens and empty states. COL §7.6.
- M: each product has one filled button per view: Mercury's indigo Send, Attio's blue Save, Ramp's chartreuse New bill. CMP §6, `evidence/components/buttons-sheet-1.png`.
- M: success greens are muted and separate from the accent: Mercury money-in `#39795d`, Stripe Succeeded `#3a6229`. COL §7.7.
- M: V2 is already *inside* the budget (0.02–0.19%). Its fault is meaning, not quantity: `#00fd74` is the Start button, the Approve button, the logo *and* the Undo text on a black toast. The green on black is the brightest pixel on the Findings page, and it is a link, not a button. COL §7.6, §8 item 7, CMP §16.8, INT §5.

**Clearest in.** Mercury and Linear (accent almost absent), Ramp (one loud fill per screen, always with dark text: the closest analogue to Reclaim's `#00fd74`, which is 1.37:1 on white and so can only ever be a fill).

**For Reclaim.** `#00fd74` is a fill only: on the one primary action per view, on the brand mark, and as the small marker of money proven back (COL §9.6 c; see "What Reclaim does that no reference does"). Money proven back uses the ink green `#00803a`. Toast actions are never green text.

### P6. Elevation is a ladder: a stronger edge and a longer shadow the higher a layer floats

**Claim.** In-page things get no shadow. A drawer gets a crisp ~5 px shadow. A menu gets ~16–27 px (was 15–26). A modal gets ~47 px (was 45). Peak darkness stays at 7.5% or less below a modal. Floating layers get a *stronger* border (1.13–1.29) so the shadow can stay short. Radius grows with the surface the same way.

**Evidence.**
- M: Mercury's drawer shadow reaches about 5 px (was 4.5) at a 4% peak. Its menu reaches about 22 px (was 21) at 7.5%, with a 1.26 border. COL §1, §7.3.
- M: Linear's menu is `#ffffff` on a `#fcfcfc` canvas, so brightness alone lifts it and a 3% shadow is enough. COL §2.
- M: V2 inverts the ladder. The Ask popover uses a `shadow-2xl`-like shadow reaching at least 70 px at a 15–18% peak. The drawer's shadow is about 35 px wide. Every V2 shadow is pure black. COL §8 item 4, `evidence/color/v2-compare/03-floating-layers.png`, `04-drawer-edge.png`.
- M: radii in the references grow with surface height: badges 3–4, inputs and nav 5–7.5, cards ~10, menus and drawers 11–16, modals 17 (were 5–7, 11–15 and 16). V2 uses 2, 4, 5, 6, 7, 8, 10 and 12 plus 50%. Buttons alone use 6, 7 and 8. COL §7.4, CMP §16.2.

**Clearest in.** Mercury (drawer vs menu), Linear (white-on-off-white lift).

**For Reclaim.** Four elevation levels and a five-step radius ladder (foundations below). Shadows are tinted with the ink, never pure black.

### P7. The whole window shares one datum, so the shell reads as one object

**Claim.** In the references, the sidebar and the main area share a horizontal line (one top band with one hairline, or one centre line), and the page title, toolbar and first table column share one vertical line. The eye reads the page as one built thing. Without those shared lines, the parts look placed side by side.

**Evidence.**
- M: Mercury's 64 px top band (was 60) has one hairline across *both* columns. Attio's hairline runs 0 → 1919 image px. Linear and Stripe put the workspace name and the header on one centre line (Linear 30 both, was 28.5). SPC §1, `evidence/spacing/sbs-1-top-band.png`.
- M: V2 has no top band. The company row is centred at 27.8 and the search at 30.8, a 3 px miss with no rule to explain it. SPC §8 F1.
- M: Mercury's title, filter chips, summary strip and checkbox all sit at x 24 (was 23), and Stripe's title, tabs, pills and checkbox at 40 (was 38). V2 Findings puts search and tabs at 40 and table text at 51: an 11 px near-miss that reads as a mistake. SPC §7, `evidence/spacing/sbs-5-left-edges.png`.
- M: gutters are symmetric in the references (Stripe 41/40, was 39/38). V2 Findings is 40 left and 28 right. SPC §3.
- Linear's version is the strongest: the sidebar *is* the frame and the canvas is one inset rounded object (inset 8, r 12–13.5; was r 12.9). COL §2, SPC §1.

**Clearest in.** Mercury and Attio (one hairline across the window), Linear (inset canvas).

**For Reclaim.** One 48 px top band spanning the window, with everything in it centred on y = 24. Equal 24 px gutters (C18). The title, tabs, toolbar and first column's content share the page edge.

### P8. Row height is sized to what the row holds, and repeats exactly

**Claim.** Row pitch is not a taste setting. It falls out of the tallest thing in the row: a 13 px line alone wants about 44 (was 42 at an assumed 1.333), a 40 px inline select wants 50 (was "a 38 px select wants 48"), a second text line wants ~56–57 (was 56). Each product picks its pitch and repeats it to within one image pixel over 10–13 rows.

**Evidence.**
- M: Mercury rows are 50 (was 47.6, E: 48, at an assumed 1.333) because they carry 40 px inline selects (was 38) and 28 px logos. Linear and Stripe are 44 (was 42) with nothing taller than 25 in the row. Attio is 36 (was 34) because it is an editable grid. Two-line rows: Linear's inbox measures 57 (was 54; SPC §4). Ramp's two-line rows read 56 at the indexed 2x but ~68 at the ~1.65x the AI study measured, so Ramp gives the ratio (two lines ≈ 1.3× one line), not the size (`review-phase2.md` §2.3). CMP §1 "How the parts relate", SPC §4, TYP §5.
- M: the repeat varies by at most 1 image px over 10–13 rows (Mercury 63/64, Stripe 56, Attio 45/46). SPC §6.
- M: the same relation holds for spacing in general. References lean to a 4 px grid with an 8 px rhythm (at the calibrated scale Mercury's 50 row, its 7 drawer inset and Linear's 29 nav pitch are off the grid, so this is a tendency, not a rule). V2 has 24 distinct spacing values, only 32% of them on the 4-grid, with 10 and 6 the commonest. Its nav pitch of 31 falls out of `6 + 18.2 + 6 + 1`, not a decision. SPC §2, §6, §8 F2.
- V2's 44/45 px Findings row is inside the band and now equals Linear's and Stripe's 44 (SPC §4, TYP §5). Its problem is that nothing in the row justifies the height: a single 13 px line with no anchor or control. CMP §16.5.

**Clearest in.** Mercury (50 for a ledger with controls, was 48), Linear (44, was 42; no rules, perfectly even), Attio (36, was 34; a grid).

**For Reclaim.** Row height = the tallest item plus air: 44 for a one-line row with a 20 px monogram, 48 for a row carrying a 32 px button (Home), E: 56 for two lines (Linear inbox 57, was 54, rounded to the grid; unconfirmed until a second two-line list is measured). All layout spacing from 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64.

### P9. Each row has an anchor on the left and a hard money edge on the right; money is set like money

**Claim.** In finance references the eye finds its place by a fixed shape at the left of every row (a logo, a monogram, a glyph column) and reads magnitudes down a hard right edge. Figures are regular weight, tabular, and (in Mercury) carry raised cents, so a column scans as magnitudes and a summary figure lands in one fixation.

**Evidence.**
- M: Mercury rows open with a 28 px logo circle at a fixed x. Amount and header end on the same pixel (x 1012/1013 img). Cents are 73% size and top-aligned, in rows *and* in the balance. CMP §1, TYP §3 Mercury, `evidence/typography/03-mercury-cents.png`, `evidence/components/table-mercury-annotated.png`.
- M: Linear's anchor is a column of fixed-width glyphs (priority, ID, status circle). CMP §1, `table-linear-annotated.png`.
- M: Stripe's amounts are tabular: `$0.75` and `$1.00` both 38.6 px wide (was 36.8) with one right edge. TYP §4.
- M: V2 rows have no anchor. Every column is the same 13 / 400 near-black and the verdict column is nearly the same grey as the data. CMP §16.5, `evidence/components/v2-vs-table.png`.
- M: V2 Home sets four D2 figures as identical 26 / 500 stat cards with full-size cents. That is the most common dashboard pattern there is, and it makes figures that must never be added (D2) look like a sum waiting to happen. TYP §8 Fault 4, `evidence/typography/10-v2-vs-mercury-money.png`.

**Clearest in.** Mercury (logo + raised cents), Linear (glyph columns).

**For Reclaim.** A 20 px vendor monogram (2 letters, rounded square) anchors every vendor row. Amounts are 13 / 400, tabular, right-aligned to their header. Figures of 20 px and above get raised cents at 0.7 em. Table and proof amounts keep full cents, because a bookkeeper matches them character by character.

### P10. Normal is silent; only the exception gets structure

**Claim.** The references never badge a normal row. Absence means fine. A passive fact gets coloured *words*. Only a state the person must act on gets a tinted container, and the single most dangerous state gets the strongest line on the page.

**Evidence.**
- M: Mercury shows no badge on successful payments, only a pink "Failed" (50×20) beside the name, with the amount struck through. CMP §1, §8.
- M: Attio puts all its colour into data (pastel chips at fill lightness 89–95%, ink 20–23% in the same hue, 7.5–11.4:1), none into chrome. COL §3.
- M: Ramp's fraud verdict is the one tinted, bordered box on the page: fill `#fdf7f1`, a 1 px border at 5.9:1, ink at 7.0:1. Overdue elsewhere is red text only. COL §5, `evidence/color/v2-compare/05-status-colour.png`.
- M: V2 has no tinted fill anywhere. Its most dangerous finding (bank details changed) is a 12 px red triangle with black text, in a borrowed Material red `#b3261e`, and the same triangle marks "Unusual amount" and "Shared invoice number". COL §8 item 6, CMP §16.6.
- Airwallex is the counter-example: a badge on every row, so nothing stands out. CMP §15.

**Clearest in.** Mercury (one pink badge only on failure), Attio (colour spent on data), Ramp for the one-box danger rule.

**For Reclaim.** Normal findings carry no badge. Risk-track findings get a small tinted tag. Only "Bank details changed" gets the bordered tinted verdict box. No warning triangles.

### P11. AI output takes the shape of the thing it produces, and its mark is a state

**Claim.** In the products where AI feels native, the AI's output occupies a slot the object already has (a field value, a status, a review section, a draft) and ends in the same buttons a person would press. The provenance mark is one small device that means "not yet confirmed", and it disappears when a person acts. Verdicts are labelled by what they say, not by who said it.

**Evidence.**
- Ramp's "Suggested action" column is two fixed states as chips, with no glyph. Its record view titles the verdict "Review recommended", with no AI mark. AI §2, §3, `evidence/ai/compare-verdict-column.png`.
- Linear's pending suggestions have a dashed outline that turns solid with ✓ on accept. Rillet's "AI Draft" becomes approved on Approve. Mercury's ✦ sits only inside a value the AI filled and clears with ×. AI §3, `evidence/components/v2-vs-ai-glyph.png`.
- Mercury Insights writes the reading of a chart *beside* the chart, with entity chips and one footer disclaimer. AI §2, `evidence/ai/compare-ask-answer.png`.
- M: V2 stamps one filled four-point star in four sizes (10, 11, 12, 14 px) on five kinds of element (header, button, credit, verdict, input). It never goes away, so it cannot mean "not yet checked". The verdict column is named after the speaker ("Reclaim's read"), holds free text, and 2 of 9 rows show "—". The ⌘K answer floats over the chart it explains, with a ≥70 px shadow. AI §9, CMP §16.3, `compare-verdict-record.png`.
- No reference shows a confidence percentage (Rillet's grey word "High confidence" is the weakest element in its drawer). AI §4. This matches D7.

**Clearest in.** Linear (dashed → solid), Mercury (✦ in the value, Insights sentences), Attio (draft as an object; docked Ask panel). Ramp for verdict structure.

**For Reclaim.** Verdicts are a short fixed vocabulary per Check in their **own** column, drawn with the same chip grammar as other states but never merged into D2's Status column (verdict = AI opinion, Status = workflow state; `review-phase2.md` §4). Sortable and filterable. The vocabulary is a founder question (@@C19 below). One 12 px Reclaim-drawn glyph (or a dashed chip outline) means "machine output not yet confirmed" and disappears on confirm. Drafts that will leave Reclaim are shown in full. Answers about a page are written into the page or into a docked panel, never an overlay over the data.

### P12. The decision sits next to the verdict and never scrolls away

**Claim.** In every review surface the reference puts the recommendation first and the decision directly under it, in a footer that is always on screen, with the key shown on the button. Confirmation strength matches irreversibility: undo after for triage, a review surface for anything that leaves the building.

**Evidence.**
- Ramp's bill review: verdict section first, then a sticky Reject / Approve ⌘↵. Ramp 39 (approver): recommendation and findings, then a sticky footer. INT §9, §10, `evidence/interaction/triage-queue.png`, `evidence/ai/compare-approval-phone.png`.
- Mercury's drawer: amount, then timeline, then fields, then a pinned composer. CMP §2, `evidence/components/v2-vs-drawer.png`.
- V2's decision buttons are **not pinned**. They sit at the bottom of the content via `margin-top:auto`, so they are visible only while the content is short: at 100vh the drawer's buttons sit at 838–876 in a 900 px viewport and Marco's Approve at 691 in 844, but any longer content (a five-item Quick check, a longer email, a real phone's ~660–750 px of usable height) pushes them off. The studies' 938 and 847 readings came from the 1000 px artboard height, not from the layout (`review-phase2.md` §2.1, `evidence/review/v2-fold-artboard-artefact.png`). The Quick check also sits between the verdict and the decision. INT §13 item 1, AI §9.
- Hover is a whisper (Linear Δ ≈ 6 levels), selection is louder (Δ 7–11), and the current item in a queue is loudest (Ramp Δ ≈ 30). V2 defines no hover and no focus at all. INT §1, `evidence/interaction/selected-hover-rows.png`.

**Clearest in.** Ramp (workflow), Mercury (drawer reading order), Linear (state loudness, Undo as a real button in its toast).

**For Reclaim.** Every drawer, review page and phone approval has a sticky footer holding the one primary decision with its key hint. The verdict section is the first thing in the drawer. Triage uses Undo, not dialogs.

### P13. Pages have a top, a width and an end

**Claim.** A crafted page has a name at its top-left, a width chosen for its content, and a floor. Overview and detail pages cap their reading column. Lists stay fluid. Every list closes with a footer that says it is complete.

**Evidence.**
- M: Mercury Home caps its column at 969 (was 922) and centres it. Linear and Stripe detail pages cap the main column at 804–881 (was 766–839) with a fixed rail. V2 Home rows stretch 1139 px, leaving a 248 px gap between "Confirm bank change" and its vendor, and the KPI row and the list have different right edges. SPC §3, §8 F5, `evidence/spacing/sbs-4-width-discipline.png`.
- M: Mercury ("10 Transactions ‹ ›"), Stripe ("1 – 13 of 13 results"), Attio ("13 count") and Ramp ("1–7 of 7 bills · $634,235.35 total") all close their tables. V2 Findings stops after 9 rows with 29% of the height empty. Home and Recovery stop at 54% and 63% of the height with nothing anchoring the bottom. SPC §4, §7, §8 F7, `evidence/spacing/sbs-6-list-endings.png`.
- Every reference names the page at the start of the reading path (P2). V2 Findings opens with a search box. SPC §8 F4.

**Clearest in.** Mercury (969 column, was 922; footer), Linear (804 + 318 detail, was 766 + 303).

**For Reclaim.** Home max 960, centred. Detail and recovery pages: main 720 + gap 48 + rail 280. Running text max 640. Every table ends in a 44 px footer with its count; whether a money figure joins it is a founder question (D-2).

---

## How the principles fit together

The thirteen principles are one idea seen from different angles: **spend contrast only where it carries meaning, and make every value a relation to its neighbour.** Weight (P1), size (P2), fill (P3), temperature (P4), accent (P5), elevation (P6), alignment (P7), pitch (P8), shape (P9), status (P10), AI marks (P11), decision placement (P12) and page bounds (P13) are each a budget, and the references spend each budget on one thing. V2 spends weight on everything, fill on nothing, its line and shadow on every component, its AI glyph on every surface, and no budget at all on alignment, page names or endings. That is why it is quiet and still generic: it is *uniformly* medium.

---

## Where the studies disagree

The backbone is the independent review's thirteen cross-study contradictions (`review-phase2.md` §3, numbered **C1–C13** here exactly as there), then the further conflicts this synthesis found (**C14–C21**), then the conflicts with settled decisions (**D-1 to D-5**, from review §4). Each gets one answer. **R** = resolved here (Phase 4 still validates by render). **T** = needs a Phase 4 side-by-side before the token is fixed. **F** = a founder question.

Two rules from the review govern every answer: **no value chosen by averaging two references** (review §2.4), and **Ramp absolute sizes are uncertain** (indexed 2x, measured ~1.6–1.7x), so Ramp contributes ratios and workflow only (review §2.3).

### The review's thirteen contradictions

| # | Topic | Positions | Answer and reason | Status |
|---|---|---|---|---|
| C1 | **Column header** | TYP: 12 / 400, tertiary grey. COL: `--ink-1`, dark (Attio and Stripe). CMP: 12 / 500, secondary | **12 / 400 / `--ink-2`** (8.8:1). Re-measured, Mercury's headers are `#8b8a8f` at 3.4:1, so Mercury is a quiet-header product, and COL §7.5 shows quiet headers work only beside strong figures (raised cents, logos). Reclaim's tables will have the monogram but full-size cents (C13), so fully quiet headers would merge with helper text, as V2's 4.7:1 grey did. Dark headers need weight to stay distinct from 13 px cells, which breaks P1. `--ink-2` sits between the two schools for a reason of its own: Reclaim's cells are `--ink-1` 400 and its helper text is `--ink-3`, and the header must be distinguishable from both by colour alone | R, then T (C1 in the Phase 4 render) |
| C2 | **Text greys** | TYP: `#141716 / #4d5450 / #6b726e / #a3aaa6`. COL: `#121613 / #454c47 / #646b66 / #979d98`. CMP: cool `#6b6b70 / #9a9aa0`, with a tertiary at ~2.7:1 used for information | **COL's values.** COL owns colour values (review §9.1), they are the only set with computed contrast, and they sit in the reference secondary band of 5–8.5:1 (TYP's tertiary at 4.9 is next to V2's 4.7). Reject CMP's: cool slate would borrow Mercury's temperature, and 2.7:1 for information fails P4 and COL §7.5. Whether the green tint survives is C14 | R (values); T (tint) |
| C3 | **Weight of data** | TYP: 400 for all content and money, no 600. CMP: amount 13 / 500, finding type 13 / 500, chart figure 500, monogram 10 / 600, empty-state title 14 / 500 | **400 for all data**, including amounts, finding types, chart figures and empty-state titles. The monogram letters are 10 / **500** (the one sub-12 px use; it is a mark, not text). Mercury, Linear, Attio and Ramp bold no data cell (TYP §7). No 600 anywhere | R |
| C4 | **Page title** | SPC: 20 / 500 in a 56 row. TYP: 28 / 400 | **28 / 34 / 400** in a 56 px title row. TYP owns type (review §9.1). The references measure ~27 (Mercury, re-measured; was ~26), ~26 (Stripe; was ~25) and ~23 (Linear's issue title; was ~22); 20 sits only 1.5× above 13 px rows, and 500 contradicts P1. 20 stays the section-heading size | R |
| C5 | **Radii** | SPC: 12 drawer, 6 pill. COL: ladder 4 / 6 / 10 / 12 / 16 / full. CMP: 6 and 12 only; tags "full" in §17 but "6" in §16.6 | **COL's ladder**: 4 tags and checkboxes, 6 controls and rows, 10 the rare card, 12 menus, drawers and toasts, 16 modals, full for avatars and dots. Radius grows with surface height in every reference (COL §7.4); two radii cannot express that. Tags are 4 (Stripe 4.0, was 3.8; Mercury ~3). Buttons are C15 | R |
| C6 | **Drawer** | SPC: 400, footer 56. COL: level 1, 4–5 px ink-tinted shadow. CMP: 420, footer 64, `0 8px 24px rgb(0 0 0/.08)` | **400 wide, 56 footer, COL level 1.** The width has its own reason, not an average: the drawer's job is a two-payment comparison grid, label column 96 + two value columns of 128 (wide enough for "Check 1047" and "$2,180.00" at 13 px plus air) + 2 × 24 padding = **400** (at the calibrated scale Mercury's drawer is 394, was 374, so 400 also sits within 6 px of Mercury). The shadow is Mercury's measured ~5 px (was 4.5) at 4%; CMP's 24 px black blur is a menu-level shadow on a drawer, the inversion P6 warns against. Footer 56 = a 32 px button + 12 + 12. 64 adds nothing for a 32 px control | R |
| C7 | **Toast** | COL: inverse (dark) surface. CMP: white, border, r 12, bottom-left. INT: two types, no look chosen | **White, level 2, r 12, 44 high, bottom-left of the main area**, Undo as a 24 px bordered button, ×. The dark pill is V2's library toast and caused the green-text-on-black fault (P5). Bottom-right would sit over the drawer's footer, where the next decision is. Two types (INT §5): reversible ("Undo", 6–8 s) and send-delay ("Sending to Harbor Dairy in 30 s · Undo", persists until sent) | R |
| C8 | **Selected / current row** | COL: a 3–5% fill, never coloured in content. CMP: fill + 2 px ink bar. INT: current item Δ 25–30, "warm or accent-tinted" | **`--surface-selected` (Δ ≈ 11) + a 2 px `--ink-1` bar** at the row's left edge for the current item. Never coloured (COL §7.1 rule 4). INT's Δ 25–30 comes from a single Ramp video frame (review §6); the bar gives the queue the extra loudness without a heavy or tinted fill, and keeps multi-select (checkboxes + floating bar) visually distinct | R |
| C9 | **AI verdict column** | CMP §17: keeps "Reclaim's read (grey phrase)" and puts the AI mark on the Ask Reclaim entry point. AI: delete "Reclaim's read"; never a mark on buttons, inputs or headers | **Delete "Reclaim's read".** Verdicts get their own column (not D2's Status, see D-1), headed by what it holds (E: "Check result"), with a short fixed vocabulary per Check. The AI mark appears only on unconfirmed machine output; the Ask Reclaim entry point is named in words, no glyph. The verdict vocabulary itself is a founder question | R (structure); **F** (vocabulary) |
| C10 | **Search bar** | CMP §16.7: "Search or ask" is a fault. AI §9: fine as an entry point | Both are right about different things. One bar as the entry point is fine (Mercury 41 does it). The faults are the sparkle in place of the magnifier and the ambiguity of what Enter does. **Search field with a magnifier, placeholder "Search"; Ask Reclaim as a labelled hand-off row in the results** ("Ask Reclaim about "sierra"…"), like Mercury's Command | R |
| C11 | **Mercury drawer header** | CMP: "close only" (from 02). INT: prev / next, expand, close (from 03) | Mercury has both: 02 is a transaction peek, 03 a Books record in a queue. Reclaim's drawer is a queue (D4), so **"1 of 9" + ↑↓ left, expand + close right** (Mercury 03, Linear 09's "2 / 5"). V2's header was right; "four icon buttons" is withdrawn as a V2 fault | R |
| C12 | **Mercury tertiary ink** | TYP `#727177`; COL `#8b8b8f`; review re-measured `#8b8a8f` | **`#8b8a8f` (~3.4:1)** for Mercury's column headers. TYP's value is wrong; it changes no V3 token, but it reclassifies Mercury as quiet-header (C1) | R |
| C13 | **Table cents** | TYP: full size in tables. CMP: same size, tertiary ink | **Full size, same ink as the dollars** in tables and proof. A bookkeeper matches `$2,180.00` against a bank line character by character; greying the cents marks them as less true. Raised cents (`.7em`) only at ≥ 20 px (summary figures, drawer amount) | R |

### Further conflicts found in synthesis

| # | Topic | Positions | Answer and reason | Status |
|---|---|---|---|---|
| C14 | **Green-tinted neutrals vs pure neutral** | TYP and COL draft green-grey; COL §9.8 Q1 notes no reference has a green-tinted precedent | Keep the tint as the hypothesis (P4: every reference but Linear tints toward its brand). If the render shows any mint cast on surfaces, fall back to Linear's pure neutral for surfaces and keep only the green-black ink `#121613` | T, then F |
| C15 | **Button shape (6 px vs pill)** | COL §9.5 and CMP §17 draft 6 px; both list the pill as the alternative | **Recommend a full pill** for buttons and segmented tabs (Mercury, Linear), with 6 px for inputs, menu items and rows. 6 px is V2's dominant radius (×40) and the shadcn default, so keeping it keeps a known library tell (review §8.1: the distinctive levers should not all be parked). Pills also separate action from 4 px state tags at a glance | **F** (show both in Phase 4) |
| C16 | **Row heights (44 / 48 / 56)** | SPC and TYP: 44. CMP: 44 or 56. Mercury measures 50 (was 48 at an assumed 1.333) | Apply P8: **44** one-line (13 px text + 20 px monogram; Linear and Stripe are exactly 44, were read as 42, with nothing over 25). **48** for rows carrying a 32 px button (Home), by P8's tallest-item rule; Mercury's 50 carries 40 px selects (were 48 and 38), so 48 is no longer Mercury's number. **E: 56** two-line (Linear inbox 57, was 54; the Ramp-derived 56 is unconfirmed, review §2.3). **36** dense for Payments only (= Attio, Stripe's ledgers and Mercury Books, all 36 at the calibrated scale). One table never mixes pitches. *Phase 3:* the studies' 34/42/48 are table and list rows, not Linear's 28 sidebar/diff rows (see "Scale correction" item 1) | R (56: T) |
| C17 | **Sidebar width and nav pitch** | SPC: 224 wide; nav pitch 32 "between Linear 28 and Mercury 38" | **Width 224**: the switcher must hold "Copper Kettle Café" + chevron at 13 px and nav counts need a right column; 208 leaves ~140 px for the name. **Nav pitch 36, not 32**: SPC §2 shows that pitch is a position, dense (29–30, was 28; a long index) or airy (40, was 38; a short menu). Reclaim's nav is 7 destinations, a menu, so it takes the airy position: a **32 px pill + 4 px gap**, which also makes the nav pill the same height as page buttons (32), one control height across the shell. ~~36 rather than Mercury's 38 to stay on the 4 grid~~ *Phase 3:* Mercury's pitch is 40 = 36 pill + 4 gap, already on the grid, so that reason is gone; 36 rests on the 32 control height alone and 40 is the alternative | R (width); **T** (36 vs 40) |
| C18 | **Page gutter** | SPC: 32, "between Mercury 24 and Stripe 40" | **24**, Mercury's position, for a reason of its own: the gutter, the drawer padding (24), the gap between groups (24) and the card padding become **one repeated unit**, which is what SPC §6 found every reference does (Mercury 24 / 48). A tight gutter only reads as a margin when the title, toolbar and first column share it (SPC §3), and P7 already requires that. Equal left and right | R |
| C19 | **Drawer: overlay or reflow** | SPC Q2: Mercury overlays, V2 reflows | **Overlay** (Mercury), so rows stay still during auto-advance (D4). Findings column order keeps vendor, type, amount and verdict in the left ~800 px, visible beside a 400 px drawer at 1440 | T |
| C20 | **Shell model** | COL Q3: Mercury step or Linear inset canvas | **Mercury step** (2.5% sidebar + a 48 band, P7). The floating drawer already uses "object on a frame"; an inset canvas plus an inset drawer would double the frame | R |
| C21 | **AI workspace column width** | AI §7 converted at 1.27x (≈719 and 754) | ~~At Mobbin's 1.333x the composers measure ≈ 672 (Perplexity) and ≈ 701 (Claude), Mercury ≈ 590~~ *Phase 3:* the captures are 1.2698, so AI §7's first conversion was right: Perplexity **720** (recreation token), Claude **≈ 736–756**, Mercury **≈ 619** (were 672, 701 and 590 at an assumed 1.333). Use **680**, still inside the measured range; 720 (Perplexity exactly) is the alternative to test | R (T: 680 vs 720) |

### Conflicts with the settled decisions

| # | Decision | Conflict | Answer | Status |
|---|---|---|---|---|
| D-1 | **D2** fixed statuses | AI rule 4 put verdicts "in the Status chip grammar"; "Possible duplicate" is already a finding *type* | Verdicts live in their own column with their own vocabulary (C9), never in D2's Status column and never reusing a finding-type word | **F** (vocabulary) |
| D-2 | **D2** never add figures | SPC, INT and CMP proposed the footer "9 findings · $3,962.00 flagged for review". From the sample data, $3,962.00 = 2,180 + 1,240 + 43.60 + 38.40 + **460 (Bayview, not in the list)**; the nine rows also carry $12,653.00 Payments to verify and $96.80 Prevention (review §2.2) | **Footer shows the count only** ("9 findings"). If money is shown, one figure per track with its D2 name, never one figure beside a count it does not total. The exact wording goes to the founder | **F** |
| D-3 | **D9** green = primary action | CMP §18 Q3 suggests an ink-black primary with green kept for money returned | This reopens D9. Synthesis keeps `#00fd74` as the one fill per view (Ramp shows a ~1.2:1 accent works as a single fill with dark text). **Explicit founder question:** "Keep the bright green primary button (D9), or test an ink-black primary with green reserved for money back?" | **F** |
| D-4 | **D9** Geist | TYP §10: Geist + neutral greys reads as the Vercel/shadcn default; suggests Inter Display titles | This reopens D9. V3 builds in Geist; P1–P4 remove most of the default signal. **Explicit founder question:** "If the Phase 4 render still reads generic, may page titles use a display face (for example Inter Display), or does Geist stay everywhere?" | **F** |
| D-5 | **D8 / D6** | AI §10 "Auto-apply (non-money actions)"; INT §2 blurred ghost rows | Auto-apply must explicitly exclude dismissing findings, contacting vendors and changing contacts or bank details (D8). Ghost rows are for empty *data* only, never to preview a paid AI feature (D6) | R |

**Founder questions, in one list:** C9 / D-1 (verdict vocabulary), C15 (pill vs 6 px buttons), C14 (green tint, after the render), D-2 (footer wording), D-3 (black primary vs D9 green), D-4 (display face for titles vs D9 Geist).

---

## What Reclaim does that no reference does

The review's sharpest risk (§8.1, §8.3) is that every correction above *subtracts*, and subtraction alone yields the median of Linear, Mercury and Stripe in the Vercel face. V2 was already quiet; the founder called it generic, not loud. So the scarce budgets of P1–P13 must be spent somewhere, and the place is what only Reclaim has:

1. **The money-back moment.** Reclaim is the only product here whose core event is money *returning*. The accent (`#00fd74`) gets one meaning beyond the primary action: the fill that marks money proven back (a segment of a recovery's progress bar, the dot on a returned credit). The green-ink figure (`#00803a`) is the one coloured number on any page. Recommended, to test in Phase 4.
2. **Proof as a ledger.** The drawer's two-payment comparison (Paid · Bill · Amount · Method, First vs Second) is Reclaim's signature object. Set it like a statement: tabular, full cents, the matching values aligned to one edge so the duplicate is visible as two identical columns. No reference has this.
3. **Recovery as a visible sequence.** Requested → Vendor agreed → Returned → Outstanding is a fixed path (D2). A labelled progress line (Ramp's 3-step bar is the workflow precedent) with the returned segment in the accent turns the Recovery page from a stat strip into a story.
4. **Choose the distinctive levers, don't park them.** Raised cents on summary figures (adopted), pill buttons (recommended, C15), Reclaim's own drawn icon set and AI glyph (CMP §16.11, §16.3: needs an owner in Phase 6), 20 px vendor monograms as the row anchor.

---

## Draft V3 foundations

**Draft.** One consistent set merging the five studies' draft rules, with the conflicts above applied. Every value names its source: the study section that proposed it, then the reference measurement behind it. Phase 4 recreations and Phase 5 checks validate these before `06-design-principles/` adopts them. Values marked † depend on an open conflict. Ramp contributes no absolute size here (scale disputed, `review-phase2.md` §2.3); no value is an average of two references (review §2.4).

### Type

| Token | Value | Source |
|---|---|---|
| Face | Geist; Geist Mono only for machine IDs (not invoice numbers, not shortcut hints) | D9; TYP §9 rule 1, §4 "IDs" |
| Weights | **400** default; **500** only for selected nav or tab, buttons, group or section labels at 13–15 px, status tags. No 600 or 700 | TYP §9 rule 2; C3, C5; Mercury 0.333 vs 0.327 darkness (TYP §3) |
| `meta` | 12 / 16, 400, `--ink-3` (column headers use `--ink-2`, C1) | TYP §9; Linear and Ramp 12 |
| `body` | 13 / 20, 400 | TYP §9; Linear 13 (width-fitted); Attio is 14 at the calibrated scale (was 13), so Linear alone |
| `body-strong` | 13 / 20, 500 | TYP §9 |
| `reading` | 15 / 24, 400 (AI verdicts and reasons, emails, descriptions) | TYP §9; Linear description 15 on 23.6 (was 22.5) |
| `heading` | 20 / 28, 400, −0.01 em (section headings, Home figures) | TYP §9; Mercury strip figures ~20 (recreation 01; was 17–18) |
| `title` | 28 / 34, 400, −0.015 em (every page; detail amounts) | TYP §9, C4; Mercury ~25, Stripe ~26 (were ~23, ~25) |
| `entity` | 40 / 44, 400, −0.02 em (vendor or recovery full page, optional) | TYP §9; Ramp ~40 |
| Allowed sizes | 12, 13, 15, 20, 28, 40. Nothing else | TYP §9 rule 3 |
| Money | `tabular-nums` everywhere. Amount columns right-aligned with right-aligned headers. Figures ≥ 20 px use raised cents (`.7em`, `vertical-align:.3em`). Table and proof amounts keep full-size cents. Minus is U+2212. Each D2 figure is set alone with its 13 px `--ink-2` label, never as a matching row of big numbers | TYP §9 rule 4; Mercury cents 73% top-aligned (TYP §3) |
| Case | Sentence case everywhere. No uppercase, no tracked labels | TYP §9 rule 6 |

### Colour: neutrals, lines, accent, status

| Token | Value | Contrast | Source |
|---|---|---|---|
| `--canvas` | `#ffffff` | | COL §9.1; all references |
| `--surface-sidebar` | `#f8f9f8` † | 2.5% step | COL §9.1; Mercury 1.5%, Attio 1.6%, Linear 3.5% |
| `--surface-sunken` (search, group band, input fill) | `#f2f4f2` † | 1.11 | COL §9.1; Linear band `#f3f3f3` |
| `--surface-hover` | `#f8f9f8` † | Δ ≈ 6 | COL §9.1; INT §1 Linear hover Δ ≈ 6 |
| `--surface-selected` | `#f3f5f3` † + 2 px `--ink-1` bar at the row's left edge for the current item | Δ ≈ 11 | COL §9.1, CMP §17, C8; Mercury `#f7f7f9` |
| `--surface-nav-active` | `#eaedea` † | 1.12 on sidebar | COL §9.1; Mercury `#edeff3` |
| `--ink-1` | `#121613` † | 18.3 | COL §9.2, C14, C2; references 17–20 |
| `--ink-2` | `#454c47` † | 8.8 | COL §9.2; references' secondary 5–8.5 |
| `--ink-3` | `#646b66` † | 5.5 | COL §9.2 |
| `--ink-4` (placeholder, empty value only) | `#979d98` † | 2.8 | COL §9.2; Mercury and Attio 2.9 |
| `--line-subtle` (row rules, sidebar edge, top band) | `#edefed` | 1.16 | COL §9.3; in-page 1.07–1.16 |
| `--line` (inputs, outlined buttons) | `#e4e7e4` | 1.25 | COL §9.3 |
| `--line-float` (menus, popovers, drawers, toasts) | `#d9ddd9` | 1.37 | COL §9.3; floating 1.13–1.29, Stripe dock 1.37 |
| Accent fill | `#00fd74`: the one primary action per view, the brand mark, and the small fill marking money proven back (a progress segment, a dot). Text on it `#08130c` (13.8). Budget ≤ 0.3% of screen pixels | 1.37 on white (fill only) | COL §9.6, D9, D-3; reference median 0.05–0.33% |
| Money-back ink | `#00803a`: returned or matched figures only | 5.06 | COL §9.6, D9 |
| Status (tinted structure for states needing action) | risk `#fdf2ef` / `#9a2b1d` (7.0); warning `#fbf4e2` / `#7a5410` (6.2); returned `#e8f9ee` / `#0a6533` (6.6); neutral `#f1f3f1` / `#454c47` (7.9). A 1 px `#9a2b1d` border only on the bank-details-changed verdict | | COL §9.6; Stripe and Attio fill L 89–98%, Ramp fraud box |
| Passive facts | the status ink as text only (an overdue date, "Unusual amount" in a column) | | COL §9.6, §7.7 |
| Charts | one money series as a ramp `#0a6533` → `#e8f9ee`; history bars `#e4e7e4` → `#979d98`; flagged bars in risk ink; no black bars | | COL §9.6, CMP §17; Mercury monochrome indigo |
| Dark | sidebar `#090b0a`, canvas `#0e100f`, raised `#161917`, line `#232724` (1.26), ink `#f2f4f2` / `#a6aea8` / `#7d857f`; accent fill unchanged | | COL §9.7; Mercury keeps `#5367e7` |

### Shape and elevation

| Token | Value | Source |
|---|---|---|
| Radius 4 | status tags, checkboxes | COL §9.5, C5; Stripe 4.0 (was 3.8), Mercury badge ~3 |
| Radius 6 | inputs, search, nav items, menu items, row fills, vendor monogram | COL §9.5, CMP §16.2; Linear nav 5.9, Mercury input 5.9–7.4 (were 5.6 and 5.6–7) |
| Radius 10 | cards (rare: only a section that truly needs a container) | COL §9.5; Mercury card 10.3 (was 9.8) |
| Radius 12 | menus, popovers, drawers, toasts | COL §9.5, SPC §9; Mercury drawer 13.0, Linear menu 10.5–11.5 (were 12.4 and 10–11) |
| Radius 16 | modals | COL §9.5; Stripe modal 16.8 (was 16) |
| Radius full | buttons and segmented tabs †(C15), avatars, dots | CMP §17, C15; Mercury and Linear pills |
| Level 0 | in-page tables, sections, cards: no shadow, `--line-subtle` or nothing | COL §9.4; all references |
| Level 1 (drawer) | `--line-float` edge + `-2px 0 6px -2px rgb(16 24 18 / .06)` (≈4–5 px reach, peak ≤ 4%) | COL §9.4, C6; Mercury drawer ~5 px (was 4.5) at 4% |
| Level 2 (menu, popover, toast, Ask answer card) | `--line-float` + `0 8px 24px -8px rgb(16 24 18 / .12), 0 1px 2px rgb(16 24 18 / .04)` (≈20 px reach, peak ≈ 7%) | COL §9.4; Mercury menu 22 px (was 21) at 7.5% |
| Level 3 (modal) | scrim `rgb(14 20 16 / .24)` + `0 24px 48px -16px rgb(16 24 18 / .20)` | COL §9.4; Stripe modal ~47 px (was ~45), tinted scrim |
| Shadow colour | always the ink (`16 24 18`), never pure black | COL §8 item 4, §9.4 |

### Spacing and layout

| Token | Value | Source |
|---|---|---|
| Spacing scale | **4, 8, 12, 16, 24, 32, 48, 64**. 2 and 6 only inside controls | SPC §9; Mercury 24/50, Linear 8/28/44 (were 24/48 and 8/28/42) |
| Rhythm | related lines 4; items in a group 8–12; between groups 24; between page sections 32–48. **24 is the repeated unit** (gutter, drawer padding, group gap) | SPC §9, C18; Mercury 24 / 50 (was 24 / 48) |
| Sidebar | **224** wide; item pitch **36** (32 pill + 4 gap: the airy, menu position for 7 destinations), padding-x 8, icon 16, icon gap 8, group gap 24, group label row 28; settings and user pinned at the bottom | SPC §9, C17 |
| Top band | **48**, spanning sidebar and main, hairline at 48, all content centred on y = 24 | SPC §9; Mercury 64 (was 60), Attio 48, Linear centre line |
| Page gutters | **24 left = 24 right** | C18; Mercury 24 (the same unit as its card and drawer padding) |
| Page head | title row **56** (title 28/34, actions right on the same centre); tab or toolbar row **40**; ≤ 136 below the band | SPC §9, C4; Linear 131 (was 125) |
| Shared edge | title, tabs, toolbar and the first column's content on the page edge (first cell padding-left 0, or a monogram column starting at the edge) | SPC §9; Mercury x 24, Stripe x 40 (were 23 and 38) |
| Max widths | lists fluid; **Home 960** centred; detail and recovery **720 + 48 + 280**; running text **640**; AI workspace column **680** | SPC §9, AI §7, C21; Mercury 969, Linear 804 + 318, composers 720 / ≈ 736–756 at the calibrated 1.2698 (were 922, 766 + 303 and ≈ 672 / 701 at an assumed 1.333) |

### Rows, tables and panels

| Token | Value | Source |
|---|---|---|
| Table header | **36**, `meta` size, `--ink-2`, sentence case, no fill | SPC §9, CMP §17, C1 |
| Row, one line | **44** (13 px text, 20 px monogram) | C16; Linear and Stripe 44 (was 42 at an assumed 1.333) |
| Row with a control | **48** (carries a 32 px button) | C16; Mercury 50 with 40 px selects (was 48 with 38 at an assumed 1.333) |
| Row, two lines | E: **56** (unconfirmed) | C16; Linear inbox 57 (was 54 at an assumed 1.333); Ramp ratio only (scale disputed) |
| Row, dense (Payments only) | **36** | TYP §9 rule 8; Attio 36, Stripe ledgers 36, Mercury Books 36 (were 34 at an assumed 1.333) |
| Cell padding-x | **12**; first column padding-left 0 | SPC §9 |
| Row rules | `--line-subtle`, full-bleed from the sidebar edge to the drawer or window edge; no zebra, no vertical rules, no wrapper card | SPC §9; Mercury, Ramp full-bleed |
| List footer | **44**: the count only ("9 findings"); any money figure waits for the founder's wording †(D-2); pinned to the viewport bottom when the list is short | SPC §9; Mercury, Stripe, Ramp |
| Vendor monogram | **20** in tables, **32** in headers; 2 letters at 10 / 500, radius 6, neutral tint | CMP §17; Mercury 28 circles |
| Drawer | **400** (= fact-grid label 96 + two value columns of 128 + 2 × 24 padding; min 360, max 480), starts under the top band, inset **8** right and bottom, radius 12, padding **24**, level 1; overlays the list †(C19) | SPC §9, C6; Mercury 394 wide, inset 7 (were 374 and 8 at an assumed 1.333) |
| Drawer header | **48**: "1 of 9" and ↑↓ left, expand and close right | CMP §17 |
| Drawer body | verdict section first; fact grid label column 96, pitch **28**, no row rules; one hairline + 24 between sections | SPC §9, AI rule 6; Ramp kv 28 |
| Sticky footer | **56**, one filled primary with its key hint, secondary outline, text action | C6, INT rule 3 |

### Controls and states

| Token | Value | Source |
|---|---|---|
| Buttons | heights **28** (rows, toolbars) and **32** (page and panel actions); label 13 / 500; padding-x 10 / 12; one filled button per view; danger = risk-ink text, outline only | CMP §17; Linear 31.5, Mercury 32 (were 30 and 31) |
| Icon button | 28 square, 16 glyph | CMP §17 |
| Inputs and search | **32**, white, `--line`, radius 6; search has a magnifier (not an AI glyph) and two 18 px keycaps; focus ring 2 px of ink at 15% | CMP §16.7, §17 |
| Tags | **20** high, 12 / 500, radius 4, tinted fill, no border; at most one per row | C5, CMP §17 |
| Status dot | 6 px + word for list states | CMP §17; Attio 8.5 px dot (was 8) + word |
| Checkbox | 14, radius 4, 1 px border; checked = ink fill, 1.5 px white check; visible on hover or in selection mode | CMP §16.10; Linear 15 on hover (was 14) |
| Icons | one drawn set: 16 grid, **1.25** stroke, round caps and joins, 12–13 live area, `--ink-3` idle, `--ink-1` active, centred on cap height; gap 8 in nav, 6 in buttons | CMP §16.11, §17; Mercury 1.2, Linear 1.3 (were 1.15 and 1.25) |
| AI mark | one Reclaim-drawn glyph at **12 px** (or a dashed 1 px chip outline), only on unconfirmed machine output; removed on confirm | AI rules 2, CMP §16.3 |
| Toast | white, level 2, radius 12, **44** high, bottom-left of the main area, 16 icon, 13 / 500 message, Undo as a 24 px bordered button, ×, 6–8 s paused on hover; send-delay toast persists ("Sending in 30 s · Undo") | C7, INT rule 4, D11 |
| Menu | 220–260 wide, radius 12, 4 padding, items 30, 16 icon box, shortcut `meta` right | CMP §17; Linear 32 pitch (was 30.5) |
| Palette | 640 wide, input 44, results 36–40 grouped, keyboard footer; "Ask Reclaim" is a labelled hand-off row | CMP §17, AI §2 |
| Row states | hover `--surface-hover` (Δ ≈ 6); selected or current `--surface-selected` + 2 px ink bar; multi-select by checkboxes and a floating "N selected" bar | INT rules 1–2, C8 |
| Motion | content swaps in place; no slide on triage advance; reduced-motion respected. No timings until measured | INT §12 |

**Phase 4 must render side by side:** C15 (pill vs 6 px buttons), C14 (green tint vs neutral surfaces), C19 (drawer overlay with auto-advance) and C1 (header ink).
