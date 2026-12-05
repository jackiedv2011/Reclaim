# Phase 2 review: independent critique of the six design studies

Reviewer: independent critic (did not write any of the studies). Date: 2026-12-03.
Scope: `spacing-and-layout.md`, `typography.md`, `color-and-surfaces.md`, `component-craftsmanship.md`, `interaction-design.md`, `ai-layer.md`, their evidence, against the standard in `AGENT-BRIEF.md` and the founder's brief (measured *why*, V2 comparisons, local evidence, Mercury / Linear / Attio weighted, not over-reliant on Ramp).

Review evidence and scripts: `02-design-studies/evidence/review/` (`scripts/rm.py` is an independent PIL/NumPy helper that does not import the study tools; `scripts/m_*.py` and `scripts/v2_*.cjs` reproduce every number below; `v2-fold-artboard-artefact.png` is the one new image).

## 0. Verdict

| Study | Verdict | Why, in one line |
|---|---|---|
| Spacing and layout | **Pass with fixes** | Every number I re-measured matched; but its own logic is broken in the nav-pitch rule, its title spec conflicts with typography, and its list-footer figure is wrong against the sample data |
| Typography | **Pass with fixes** | The deepest "why" writing in the set and well calibrated; one wrong Mercury ink, its text-tier hexes conflict with colour, and two rules lean on Ramp frames whose scale is disputed |
| Color and surfaces | **Pass** (minor fixes) | Best-measured study; values reproduced exactly. Needs reconciling with the other studies (header ink, text tiers, toast, selection) and one near-duplicate token |
| Component craftsmanship | **Pass with fixes** | Rich and mostly right, but it is the source of most cross-study contradictions (weights, radii, header style, drawer shadow, the AI column), and one unsupported V2 width |
| Interaction design | **Pass with fixes (borderline)** | Mostly a catalogue with UX truisms as the "why"; the headline V2 fault (decisions below the fold) is a render-frame artefact as stated; one wrong V2 width; no measurements beyond fills |
| AI layer | **Pass with fixes** | Strongest argument in the set, but Ramp carries the model; one unjustified scale; the verdict-as-status rule collides with D2; it shares the fold artefact |

Phase 2 is **not done** until the required fixes in section 9 are made. None of the studies needs to be redone.

## 1. Re-measurement table

23 claims checked (at least two per study). Method: my own scripts on the original library files (Mobbin band removed, 1.333 image px per CSS px), V2 source grep, and Playwright on `v2-renders/html/`. "Match" = within the study's stated tolerance.

| # | Study | Claim | Claimed | Re-measured (method) | Result |
|---|---|---|---|---|---|
| 1 | Spacing | Mercury 02 sidebar width | M: 205 (273 img) | rule at x 273 img = **204.8** (`rules_x`) | Match |
| 2 | Spacing, Type, Comp | Mercury 02 row pitch | M: 47.6 (63–64 img) | 10 rules, mean **63.45 img = 47.59**; header 52 img = 39 | Match |
| 3 | Spacing | Mercury drawer width and inset | M: 374 (1411→1910), inset 7.5 | edges at **1411 / 1910** = 374.3; top 82→92 and bottom 1190→1200: **7.5** | Match |
| 4 | Color | Mercury drawer shadow | ~4.5 CSS reach, peak ~4% | ramp 254→245 over **5–6 img px (3.8–4.5 CSS)**, peak −10/255 | Match |
| 5 | Spacing, Type | Linear row pitch | M: 42 (56 img) | Linear 04: title tops every **56.0 img** (5 rows); Linear 05 mean **55.6 img = 41.7** | Match |
| 6 | Spacing, Type | Attio 01 row pitch | M: 34.3 (45.75 img) | 12 rules, span pitch **34.30** | Match |
| 7 | Spacing, Comp | Stripe 09 row pitch | M: 42 (56 img) | 13 rules at **56.0 img = 42.0** | Match |
| 8 | Color | Mercury sidebar / canvas / selected row | #fbfcfe / #ffffff / #f7f7f9 | modes **#fbfcfe / #ffffff / #f7f7f9** (100% of patch) | Match |
| 9 | Color, Interaction | Linear frame / canvas / hover | #f3f3f3 / #fcfcfc / #f6f6f6 | **#f3f3f3 / #fcfcfc / #f6f6f6**; hover band 55 img tall | Match |
| 10 | Color | Ramp 01 sidebar | #f5f3f1 / #f4f3f0 | mode **#f4f3f0** | Match |
| 11 | Type | Mercury cents size | 73% of dollars, top-aligned | figure-height ratio **0.75** (strip), **0.72** (drawer), **0.74** (row); tops equal | Match |
| 12 | Type | Mercury cents lift | ~0.20 em | baseline 4 img higher on a ~16 px figure = **~0.18 em** | Match |
| 13 | Type | Mercury column-header ink | #727177 | darkest 4% of "Amount", "To/From", "Date": **#8b8a8f–#8e8d92** (colour study says #8b8b8f) | **Miss** (~25 levels; 4.8:1 vs 3.4:1) |
| 14 | Type | Linear list title size | 13 px | flat-cap "I" = 12 img = 9.0 CSS → **12.4 px** (±1) | Match |
| 15 | Type | Mercury 02 page title | E: ~26 (spacing) | cap 25 img = 18.75 CSS → **~26 px** | Match |
| 16 | Type, Color, Comp | V2 weights, sizes, greys, radii | 500 ×64, 600 ×10; 12 sizes; #737373 ×102; 8 radii + 50% | grep of the five `.dc.html`: **identical counts** | Match |
| 17 | Color | V2 drawer shadow | ~35 CSS, peak 7% | 70 img = **35 CSS**, peak 237 (**7%**) | Match |
| 18 | Color | V2 Ask popover shadow | ≥70 CSS, peak 15–18% | **76 CSS**, peak 218 (**14.5%**) at x 1400 img | Match |
| 19 | Interaction, AI, Comp | V2 Confirm top in 1440×900 | M: 938 | **938** as authored. With the artboard's `min-height:1000px` set to `100vh`: **838–876, visible** | Number matches; **conclusion is an artefact** (section 2.1) |
| 20 | Interaction, AI | V2 Approve top in 390×844 | M: 847 | **847** as authored; **691** with 100vh (583 at 390×700) | Same as 19 |
| 21 | Spacing vs Interaction vs Comp | V2 drawer width | 399 / "~33%" / "400–558 (flex)" | `aside` box **400 × 1000** → 27.8% | Spacing matches; **interaction and component miss** |
| 22 | AI | Composer widths | Perplexity 399–1312 img ≈ 719 CSS, Claude 664–1622 ≈ 754, "at E: 1.27x" | edges **407–1303 / 675–1609 img** (close), but both files are 1920 px Mobbin captures = 1.333x: **~672 / ~701 CSS** | **Miss in conversion** (unjustified 1.27x; range is 590–720, not 590–750) |
| 23 | Spacing | Mercury drawer section rules | full-width rules at y 481, 688, 1013 img | 481 and 1013 span the drawer; **688 is the Notes textarea's top border** (starts at x ~1443, not the drawer edge) | **Miss** (2 section rules, not 3) |

**Summary: 18 of 23 match outright.** The misses: one wrong ink (13), two wrong V2 widths (21), one wrong scale conversion (22), one mislabelled rule (23). The biggest problem is not a number but an interpretation (19–20).

## 2. Findings that change conclusions

### 2.1 "Decisions below the fold" is a frame-height artefact (interaction, AI, component, lessons-learned)

The V2 mockups are authored on 1440×1000 and 390×1000 artboards (`canvas.json`; root `min-height: 1000px`). The studies rendered them in 900 and 844 px viewports and measured the buttons at 938 and 847. Those numbers are right, but the drawer uses `margin-top:auto`, so its actions sit at the bottom of whatever height the page has. With `100vh` the Findings buttons sit at 838–876 inside a 900 viewport and Marco's Approve at 691 inside 844, both fully visible (`evidence/review/v2-fold-artboard-artefact.png`). `compare-approval-phone.png` itself shows ~380 px of empty space above the button.

The real V2 fault is weaker and different: **the actions are not sticky**, so they stay visible only while the content is short. A longer email or a five-item Quick check would push them off. The V3 rule (sticky footers) stays right; the stated evidence for it is wrong. Also, on a real phone the browser chrome leaves ~660–750 px, where the authored page does overflow; that is the better argument for Marco.

Fix: reword the fault in `interaction-design.md` §9/§10/§13, `ai-layer.md` §9, `component-craftsmanship.md` §2/§16.9, the captions of `v2-vs-drawer.png`, `compare-verdict-record.png`, `compare-approval-phone.png`, and the 2026-12-03 lesson ("Static renders hide fold problems") so it says "not sticky; off-screen when rendered at the 1000 px artboard height". Also "the verdict has no reasons" on the phone page is overstated: it has one reason sentence and "Quick check done by Dana".

### 2.2 The proposed list footer contradicts the sample data and risks D2 (spacing F7 and rules, interaction §11 and rule 10, component §17)

Three studies propose "9 findings · $3,962.00 flagged for review" as the footer of the Needs-review list. From `00-reclaim-context.md`: Flagged for review $3,962.00 = 2,180 + 1,240 + 43.60 + 38.40 + **460 (Bayview, not one of the 9)**. The nine rows also include Payments to verify (2,315 + 9,950 + 388 = $12,653.00) and Prevention (72 + 24.80 = $96.80). So the footer pairs a count of nine rows with a figure that belongs to five findings, only four of them in the list. A reader will take it as the list's total, which is the "figures added together" reading D2 forbids. Fix: show the count only, or one figure per track with the track named, and send the wording to the founder (already open question 3 in spacing).

### 2.3 Ramp's scale is unresolved but Ramp-derived numbers became rules

Spacing and components treat Ramp 29/30 as 2x; `ai-layer.md` and the lessons file say the 2560 px video frames are ~1.6–1.7x; spacing's own note has the Ramp sidebar at 190 (video) vs 214 (docs). At 1.65x, Ramp 29's two-line row is ~68 CSS, not 56; its row Approve button ~34, not 28; New bill ~48, not 40. Rules built on these: spacing "two-line row 56", component "row 56", "button heights 28 and 32" (partly), typography `entity` 40 (from Ramp 06, a docs PNG, which may be right). Fix: calibrate one Ramp video frame against a docs PNG of the same screen, or mark every Ramp-derived absolute as E: and source the 56 from Mercury/Linear two-line lists instead.

### 2.4 Spacing's sidebar rule repeats the fault it diagnoses

Spacing §2 argues V2's 31 px nav pitch is weak because it sits between the dense (28) and airy (38) positions: "V2's 31 is neither." Its rule then picks **32, "between Linear 28 and Mercury 38"**. The gutter (32, between Mercury 24 and Stripe 40) and the drawer (400, between Mercury 374 and V2) are chosen the same way. Averaging references produces the median product. Fix: choose a position (dense or airy) and say why it fits Reclaim's 7-item nav (an airy, Mercury-like menu is the obvious fit: 7 destinations, not an index).

## 3. Contradictions between studies

Phase 6 cannot build tokens until these have one answer each.

| # | Topic | Spacing | Typography | Color | Components | Interaction / AI |
|---|---|---|---|---|---|---|
| C1 | Column header | — | 12/400, **tertiary grey** ("keep V2's") | **ink-1, dark** (Attio/Stripe school) | 12/**500**, **secondary** | — |
| C2 | Text greys | — | #141716 / #4d5450 / #6b726e / #a3aaa6 (green-grey) | #121613 / #454c47 / #646b66 / #979d98 (green-grey) | ~#6b6b70 / ~#9a9aa0 (cool, untinted); tertiary ~2.7:1 used for information | — |
| C3 | Weight of data | — | 400 for all content and money; never bold a cell; no 600 | — | amount 13/**500**, finding type 13/500, chart figure 500, monogram 10/**600**, empty title 14/500 | — |
| C4 | Page title | **20 / 500** in a 56 row | **28 / 400** | — | — | — |
| C5 | Radii | 12 drawer, 6 pill | — | ladder **4 / 6 / 10 / 12 / 16 / full** | **6 and 12 only**; tags "radius full" in §17 but "radius 6" in §16.6 | — |
| C6 | Drawer | 400, footer 56 | — | level-1: 4–5 px ink-tinted shadow | **420**, footer **64**, shadow `0 8px 24px rgb(0 0 0/.08)` (pure black, 3x longer) | — |
| C7 | Toast | — | — | inverse surface (ink-1 background) | **white**, border, radius 12, bottom-left | two types, no look chosen |
| C8 | Selected / current row | — | — | 3–5% fill, **never coloured in content** | fill + 2 px ink left bar | current item Δ 25–30, "**warm or accent-tinted**" |
| C9 | AI verdict column | — | — | — | keeps "**Reclaim's read** (grey phrase)" in the Findings column order; AI mark "on the Ask Reclaim entry point" | AI: **delete** "Reclaim's read"; mark **never** on buttons, inputs, headers |
| C10 | Search bar | — | — | — | V2's "Search or ask" well is a **fault** (§16.7) | AI §9: "**fine** as an entry point" |
| C11 | Mercury drawer header | — | — | — | "close only" (from 02) | prev/next, expand, close (from 03) |
| C12 | Mercury tertiary ink | — | #727177 | #8b8b8f | — | — (re-measured: #8b8a8f) |
| C13 | Table cents | — | full size in tables | — | "same size, **tertiary ink**" | — |

## 4. Conflicts with the settled decisions

| Decision | Draft rule or open question | Problem |
|---|---|---|
| **D2** one vocabulary | AI rule 4: verdicts as "fixed states per Check" ("Real duplicate", "Possible duplicate", "Likely fine", "Call vendor") rendered **in the Status chip grammar** | D2 fixes the statuses (Needs review … Dismissed). "Possible duplicate" is already a finding *type* in the sample data. Putting verdicts in Status mixes AI opinion with workflow state. A separate verdict column with its own short vocabulary, approved by the founder, is needed |
| **D2** never add figures | List footer "9 findings · $3,962.00" | Section 2.2 |
| **D9** green = primary action | Components open question 3: an "ink-black primary with green reserved for money returned" | Reopens a settled decision; move it to an explicit founder question or drop it |
| **D9** Geist | Typography open question: Inter Display for titles | Same; it is properly flagged, but it should not be carried as a V3 option without a founder decision |
| **D8** AI never dismisses findings | AI §10: Settings "Show / Auto-apply (only for non-money actions)" | Dismissal is not a money action but D8 forbids it; the auto-apply list must exclude Dismiss and contact changes explicitly |
| **D6** no fake or blurred AI previews | Interaction §2: Mercury-style blurred ghost rows for empty Payments | Fine for data, but the rule should say "never for paid AI features" so Phase 6 does not reuse it for locked AI |
| **D3** note: Mercury, Linear, Attio substantial | AI and interaction models are Ramp-led (section 5) | Balance, not a hard conflict |

## 5. Coverage and balance

### 5.1 The 13 experiences

| Experience | Covered by | Status |
|---|---|---|
| Shell and navigation | Spacing §1–2, color §7.1, component icons | Covered |
| Home | Spacing F5 (max-width), typography money | **Partial**: no study of what Home shows or how; Mercury 16/24, Attio 16 only used for width and type |
| Findings table | All six | Covered (over-covered) |
| Finding detail drawer | All six | Covered |
| Recovery workspace | AI §9 draft card, component timelines, spacing max-widths | **Partial**: no measured full-page record layout (Attio 11–15, Linear 09, Stripe 10 exist and are only used for widths) |
| Approval inbox | Interaction §10 (Marco phone, Dana's "Nudge" line) | **Gap**: Dana's Approvals list not studied; no phone reference measured at all (Ramp 39 is desktop) |
| Payment records | Component §4 one sentence; typography "dense 36" | **Gap**: nothing on a 1,284-row ledger (column config Stripe 32, pagination, grouping Mercury 05, Mercury Books 34-px grid) |
| Vendor profiles | Spacing (Ramp 06), typography `entity` 40 (Ramp 06), AI generated reading | **Partial, Ramp-only**: Mercury 32/33 recipient panels and Attio record pages unused |
| Spending analytics | Component §10, color §7.8 | **Thin**: chart ink and colour only; no layout of an analytics page (Attio 20–25, Mercury 26/28, Stripe 06/16) |
| Proactive insights | AI §2 (Mercury 25) | **Thin**: one screen |
| Contextual AI | AI §2 docked panel | **Partial**: no widths, padding or composer measurements for docked panels (Attio 27, Glean 03/04, Stripe 20/25) |
| Full AI workspace | AI §7 | Covered (composer widths need the scale fix) |
| Settings | AI §10 one row | **Gap**: Mercury 37/38/40, Linear 23–25/32, Attio 31–33, Stripe 28/29, Claude 15 unused |

Also missing across all studies: focus rings, hover beyond rows, motion (acknowledged), dark mode outside colour, plan-gated and locked states (D6).

### 5.2 Balance

Mentions per study (case-insensitive name counts, a rough proxy):

| Study | Ramp | Mercury | Linear | Attio | Stripe |
|---|---|---|---|---|---|
| AI layer | **41** | 29 | 16 | 13 | 6 |
| Interaction | **27** | 20 | 17 | 7 | 4 |
| Components | 43 | 68 | 45 | 30 | 31 |
| Spacing | 33 | 57 | 38 | 25 | 39 |
| Typography | 26 | 44 | 23 | 15 | 32 |
| Color | 32 | 39 | 27 | 19 | 27 |

- The visual studies weight Mercury and Linear properly. **The AI and interaction studies are Ramp-led**: the drawer verdict model (Ramp 30), the approver model (Ramp 39), the sticky footer, the triage queue (Ramp 28/30/35) and the two-state verdict column (Ramp 29) all come from Ramp, mostly from compressed video frames. Linear's Triage Intelligence and Attio's record/AI patterns are present but secondary. That is the D3 note's risk exactly: Ramp's workflow is right to borrow, but V3's AI surfaces will look like Ramp if the visual treatment is taken with it.
- **Stripe** is weighted almost as heavily as Linear in spacing and typography although the founder did not name it; several V3 values (gutter 40 → 32, dark headers) lean on it.
- **Attio** is under-used where it is strongest: records (11–15), AI attributes and Ask Attio drafting (19, 26–27), reports (20–25), settings (31–33). Interaction uses it 7 times.
- Notion and Airwallex are used as counter-examples, which is fine. Rillet is used well in AI. Claude, Perplexity, Cursor and Glean appear only in the AI study, which is appropriate, but their docked/side-panel screens are not measured.

## 6. Depth: where the studies describe "what" without "why"

- **Interaction design** is mostly tables of observed patterns followed by general UX arguments ("undo-after beats confirm-before", "a spinner hides whether the page is broken"). Those are true but not learned from the references; the only measurements are fill deltas and the fold (2.1). The "three loudness levels" rule (hover Δ 6, selected Δ 10, current Δ 25–30) is the one genuinely measured insight, and its Δ 25–30 rests on a single Ramp video frame (Ramp 30).
- **AI layer** argues well ("AI output is a property of the work object") but most marking sizes are E:, and the Ramp verdict-block model is a single compressed frame. "Approve is sticky" (Ramp 30, 39) is inferred from a still frame and is stated as fact in two evidence captions.
- **Single-screenshot generalisations:** Mercury drawer construction and "close-only header" (02 only, contradicted by 03); Mercury Home max-width 922 (24 only); Linear's dark group bands "picking up their status hue" (03 only, 2–6 levels on JPEG); Attio row 34 (01 only); Mercury "one weight" (darkness proxy on one title and one table); Ramp `entity` 40 (06 only).
- **Components §1–§13** often stop at "what" for secondary components (tabs, filters, menus, toasts): heights and anatomy are given, but the reason a size was chosen is asserted ("row height is set by the tallest inline control") from one product.
- Spacing, typography and colour explain the *why* well, and each states what breaks if a value changes. These are the model for the others.

## 7. Evidence check (15 images opened, plus the one made here)

| Image | Shows what the text says? | Problems |
|---|---|---|
| `spacing/sbs-1-top-band.png` | Yes | 2732×160 strip; labels overlap UI text ("search centre 30.8" over "Copper Kettle Café"); unreadable at normal zoom |
| `spacing/sbs-3-drawers.png` | Mostly | Mercury's second "section rule" is the Notes textarea border (row 23 of the table) |
| `spacing/sbs-5-left-edges.png` | Partly | Mercury checkbox edge (the point of the claim) is not boxed; V2's head edge at 40 is not drawn as a labelled line, so the 40 vs 51 near-miss is not visible; bottom labels clipped ("23 (") |
| `typography/03-mercury-cents.png` | Yes | Table note gives 11.25 vs 6.75 (60%) under a "~70%" heading; the dollar height includes `$`/`−` |
| `typography/14-text-colour-tiers.png` | Partly | Ramp "tertiary" is the rust state colour, not a text tier; Mercury tertiary disagrees with the colour study and with re-measurement |
| `color/v2-compare/01-shell-surfaces.png` | Yes | Good: legible, values match |
| `color/v2-compare/03-floating-layers.png` | Partly | V2 crop ends before the 70 px shadow it labels; Linear 06 crop does not clearly show the menu described |
| `color/swatches/v3-draft.png` | Yes | Shows `selected row` #f3f5f3 and `sunken` #f2f4f2 are 1 level apart: effectively one token with two meanings |
| `components/table-ramp-annotated.png` | Yes | Title says "2x frame shown at Mobbin scale": Ramp is not Mobbin and the 2x is disputed (2.3) |
| `components/v2-vs-drawer.png` | Yes as rendered | Caption states the fold artefact as a fact (2.1) |
| `components/icons-sheet-references.png` | Yes | Legible; two icons have no stroke value |
| `interaction/selected-hover-rows.png` | Yes | 5209×300 strip; illegible without zooming to 2.6x |
| `ai/compare-verdict-record.png` | Yes | Ramp panel text is tiny; label overlaps V2 amount; "Reject / Approve sticky" is inferred |
| `ai/compare-verdict-column.png` | Yes | Red label covers Ramp's "Suggested action" header; Rillet label truncated ("AI Draft = a sta"); Rillet text unreadable |
| `ai/compare-approval-phone.png` | Undermines its caption | The crop shows the empty gap that causes the "below the fold" reading; compares a phone page with a desktop page |
| `review/v2-fold-artboard-artefact.png` (new) | — | V2 Findings and Approval as authored vs with 100vh |

General: the wide single-row strips (`sbs-1`, `selected-hover-rows`, `compare-verdict-column`) should be re-laid out as stacked panels at ≤2000 px wide so labels stay legible.

## 8. Risk to V3: rules that would still produce a generic product

1. **Every distinctive lever is parked as an open question while the safe default is drafted.** Raised cents (open), pill buttons (open; draft 6 px), green-tinted neutrals ("fall back to pure neutral if visible"), Reclaim's own icon set and AI glyph (no owner), vendor monograms (neutral). Followed as drafted, V3 = white canvas, 1.10 hairlines, 13 px Geist at 400, 6 px radius, 44 px rows, 4-px grid: the median of Linear, Mercury and Stripe, set in the Vercel face. Typography itself says Geist + neutral greys reads as the Next.js starter.
2. **Averaged values** (nav 32, gutter 32, drawer 400–420): section 2.4.
3. **Subtraction without a signature.** Most V2 corrections remove things (weight, rules, glyphs, boxes). V2 was already "quiet"; the founder called it generic, not loud. No study names what Reclaim does that no reference does: the proof, the money-back moment, the recovery's progress. `visual-taste.md` (pending) must own this, and the V3 rules should not be frozen before it.
4. **Ramp's AI grammar copied visually** (tinted verdict box, chip column, sticky green Approve) would make the AI layer read as Ramp, against the D3 note.
5. **Contradictory tokens** (section 3): a Phase 6 builder resolving C1–C13 ad hoc is exactly how V2 got 7 radii and three greys families.

## 9. Required fixes before Phase 2 is done (priority order)

1. **Reconcile C1–C13** into one table of answers (header style, text tiers, weights, title, radii, drawer, toast, selection, AI column and mark, search bar, cents), owned by one study (colour for values, typography for type, components for anatomy), and edit the losing studies to point at it.
2. **Reword the "below the fold" fault** (2.1) in interaction, AI, components, three evidence captions and the lessons file: "not sticky; off-screen only at the 1000 px artboard height".
3. **Fix the D2 problems**: the list-footer figure (2.2) and the verdict-as-Status rule (section 4). Send both wordings to the founder.
4. **Remove or escalate the D9 reopenings** (ink-black primary, Inter Display) as explicit founder questions, not V3 options.
5. **Settle Ramp's scale** (2.3) and mark Ramp-derived absolutes E: until settled; re-source the 56 px two-line row.
6. **Replace the averaging rules** (2.4) with a stated position for nav pitch, gutter and drawer width.
7. **Correct the factual errors**: Mercury header ink in typography (#8b8b8f, 3.4:1, so Mercury is a "quiet header" product); V2 drawer width in interaction (27.8%, not 33%) and components (400, not 400–558); AI composer scale (1.333x: ~672 and ~701 CSS); the Mercury drawer has two section rules, not three; "no reasons" on the phone page.
8. **Fill two coverage gaps that Phase 6 will build on directly**: a measured Payments ledger section (density, column config, pagination; Mercury 05/11, Stripe 12/15/32, Attio 01) and docked AI panel dimensions (Attio 27, Glean 03/04, Stripe 20/25, Ramp 40).

## 10. Can carry into Phase 3

- Settings, analytics and insights page layouts; full vendor profile (Mercury 32/33, Attio 11–15); Dana's approval inbox; phone references for Marco (Phase 3 gap list already has approver-side approvals).
- Motion captures, focus rings, hover states beyond rows, AI failure and changed-verdict states (already in Phase 3 gaps).
- Re-laying out the illegible strip images and fixing the clipped labels (section 7).
- Single-screenshot claims (section 6) re-checked against a second screen where Phase 3 adds one.
- The Mobbin 1.333 calibration question (spacing open question 1); none of my re-measurements suggested it is wrong.

## What this review did not check

- Linear canvas radius, Stripe colours and radii, Attio chip colours, dark-mode values, accent-share percentages, icon stroke widths, Linear/Attio width fits (`interfit.py`), Ramp 30 verdict colours, and the spacing alignment-line counts.
- Whether `layout_measure.py`, `colorprobe.py`, `measure.py`, `typemeasure.py` are correct internally (I used my own helper instead).
- The evidence images not listed in section 7 (about 80).
- The pending synthesis files (`visual-taste.md`, `v2-critique.md`).
