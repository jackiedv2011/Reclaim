# V2 critique: annotated, against the references

Phase 2 synthesis (2026-12-03). This file collects every V2 fault found across the five studies, by screen, ranked by how much it hurts the feel. Each fault has a measurement, a reference that does it better, and the V3 correction. Corrections use the tokens in `visual-taste.md` ("Draft V3 foundations"). Principle numbers (P1–P13) and conflict numbers (C1–C21, D-1 to D-5) refer to that file.

**Images** (all in `evidence/critique/`, rebuilt by `py -3 02-design-studies/evidence/critique/make_critique.py` from `design-lab/`):

| Screen | Annotated V2 (numbers match the tables below) | Side-by-side with the reference |
|---|---|---|
| Main (Home) | `main-annotated.png` | `sbs-main.png` (Mercury 24) |
| Findings + drawer | `findings-annotated.png` | `sbs-findings.png` (Mercury 02) |
| Recovery | `recovery-annotated.png` | `sbs-recovery.png` (Linear 09) |
| Vendor | `vendor-annotated.png` | `sbs-vendor.png` (Mercury 25) |
| Approval (phone) | `approval-annotated.png` | `sbs-approval.png` (Ramp 39) |

**Sources.** V2 values are exact source CSS from `docs/redesign-audit/mockups/v2-quiet/` (rendered copies in `v2-renders/html/`), plus the review's Playwright renders at 100vh for Findings and Approval. Callout positions are in CSS px, read from the 2x renders. Study names: SPC spacing, TYP typography, COL colour, CMP components, INT interaction, AI ai-layer.

---

## Root causes: why V2 reads as generic

1. **Every value is a library default chosen per component, and none is tuned against its neighbour.** V2 uses Tailwind neutral greys for text and Tailwind zinc for fills, seven radii, six line alphas, 24 spacing values (32% on the 4 grid), a `shadow-2xl` popover and the stock dark toast. So nothing in V2 has a relation to anything else, and the product has no temperature of its own (Home 4, Findings 5 and 9, Vendor 1).
2. **Hierarchy is carried by weight instead of size and position.** V2 declares 500 64 times across 12 sizes that sit 1 px apart, and two of the three desktop work screens have no page title. Every screen is therefore evenly medium, with no entry point (Home 1, 3, 4; Findings 3, 4; Recovery 2, 6).
3. **There is no structure above, beside or below the components.** V2 has no top band, no title, no max-width and no list endings, and the head and body sit on three left edges. Components look placed on a page rather than built into one (Home 2, 3, 8; Findings 4, 10; Recovery 3, 8).
4. **The AI is treated as a voice to credit, not as work to review.** One stock star is stamped in four sizes on five kinds of element. The verdict column is named after the speaker. Drafts hide behind a button. The answer to a question floats over the data it explains (Findings 1–2, Recovery 1 and 4, Vendor 1 and 3, Home 6).
5. **The decisions the product exists for are not anchored.** The drawer's Confirm / Dismiss and Marco's Approve follow the content instead of being pinned (visible at 100vh only because today's sample content is short), and the AI verdict sits apart from them, separated by the Quick check. So the screens read as reports to look at, not workflows to act in (Findings 2 and 6, Approval 1 and 4).

What V2 already does right and V3 keeps: sentence case throughout; tabular figures and right-aligned amounts; human dates ("Nov 13"); grey counts beside tab labels; a sidebar width (220) and drawer width (400) inside the reference band; no zebra stripes or table cards; the accent kept inside the reference budget (0.02–0.19%); "Marco to approve · 2 days · Nudge"; and the copy "Sends from dana@copperkettle.cafe · 30 seconds to undo" (SPC §8, TYP §8, COL §7.6, INT §10).

---

## 1. Main (Home)

![V2 Home annotated](evidence/critique/main-annotated.png)

| # | Fault (plain words) | Measurement | Reference that does it better | V3 correction |
|---|---|---|---|---|
| 1 | The four money figures are a stock stat-card strip: equally big, equally bold, so they look like columns to add up (D2 says never) | M: 26 px / 500 / −0.02 em, full-size cents, labels 12 px `#737373` (source). TYP §8 Fault 4, `evidence/typography/10-v2-vs-mercury-money.png` | Mercury balance ~26 px / **400**, cents 73% raised; summary strip figures 17–18 / 400 under a 13.5 px secondary label (`sbs-main.png`) | Figures `heading` 20 / 400, tabular, raised cents (`.7em`, `.3em`). Labels 13 px `--ink-2`. Set each D2 figure as its own labelled fact, not a matched row; only Returned in `#00803a` (P1, P9) |
| 2 | The page has no width: rows stretch across the whole window, leaving holes inside each row | M: rows span 1139 px; a 248 px gap between "Confirm bank change" (ends x 420) and its vendor (x 668); the KPI row ends at 902 and the list at 1400. SPC §8 F5, `evidence/spacing/sbs-4-width-discipline.png` | Mercury Home: a 922 px column, centred | Home max 960, centred (24 gutters). Rows on fixed columns: title 1fr · vendor 200 · amount 112 right · status 120 · action 88. KPIs span the same 960 (P13) |
| 3 | No top band and no title: the sidebar and the content are two parts, and the first thing on the page is a search box with an AI sparkle | M: company row centre 27.8 vs search centre 30.8, no rule. No page title; first text is the 13 px placeholder. SPC §8 F1, TYP §8 Fault 1 | Mercury's 60 px band with one hairline across both columns; Linear's shared centre line (`evidence/spacing/sbs-1-top-band.png`) | A 48 px band across the window, centred on y 24, hairline at 48. A 28 px title ("Home" or the company name). Search gets a magnifier; Ask Reclaim is a labelled hand-off (P7, P2) |
| 4 | Every row title is semibold and every grey is a stock Tailwind grey, so the page is an even, slightly heavy grey with no character | M: row titles 13 / 500. Text `#171717` / `#525252` / `#737373` (Tailwind neutral, R−B 0); fills `#f4f4f5` / `#e4e4e7` (zinc). TYP §8 Faults 2 and 5, COL §8 item 1 | Mercury: one weight, cool greys `#131419` / `#515055`, headers `#8b8a8f` (`evidence/typography/14-text-colour-tiers.png`) | 400 for row titles. The tinted `--ink-1..4` ramp (P1, P4, C2, C14) |
| 5 | The row icons come from three vocabularies: a magnifier meaning "findings", a red warning triangle for risk, a sparkle for AI | M: 16 px Lucide-style glyphs, a 12 px red triangle `#b3261e`. CMP §16.6, §16.11 | Mercury and Linear: icons only in nav and menus, in one drawn set; rows anchored by logos or status glyphs | Row anchor = a 20 px vendor monogram or person avatar. Risk = a 4 px-radius tag, not a triangle. One drawn icon set, 1.25 stroke (P9, P10) |
| 6 | The AI star labels a feature ("Draft ready"), not an output waiting for a person | M: 10 px filled star, `#737373`. AI §9, CMP §16.3 | Mercury's ✦ only inside an AI-filled value; Ramp's verdicts carry no glyph (`evidence/components/v2-vs-ai-glyph.png`) | "Follow-up drafted" as plain status text; the glyph appears only on the draft itself until Dana edits or sends it (P11) |
| 7 | The sidebar is the same white as the page, so one line does all the separating | M: sidebar `#ffffff` = canvas; edge `#ececec` at 1.17–1.18. COL §8 item 2, `evidence/color/v2-compare/01-shell-surfaces.png` | Mercury: a 1.5% cool step `#fbfcfe` + a 1.10 line. Linear: a 3.5% frame | `--surface-sidebar` `#f8f9f8` + `--line-subtle` (P3) |
| 8 | The page has no floor | M: content ends at 54% of the height; 17% of rows contain text. SPC §7 density table | Mercury Home's cards fill the column to the bottom; lists end in a footer | Within the 960 column, Home ends with a quiet "Last synced from QuickBooks 6:00 AM · 1,284 payments" footer line, so short pages close (P13) |

Also measured but lower impact: nav pitch 31 falls out of padding (SPC §2; V3 takes the airy 36, visual-taste C17); nav icons sit 0.75 px below the label's cap centre (CMP §14); the "Start" (28 px) and drawer "Confirm" (38 px) primaries differ in height (CMP §16.12).

---

## 2. Findings + drawer

![V2 Findings annotated](evidence/critique/findings-annotated.png)

Base image: the review's 100vh render (`evidence/review/raw-Findings-100vh.png`), the same layout as `v2-renders/v2-Findings.png` but at the viewport height instead of the 1000 px artboard, so the drawer's buttons show where they really sit.

| # | Fault (plain words) | Measurement | Reference that does it better | V3 correction |
|---|---|---|---|---|
| 1 | The AI verdict column is named after the speaker and holds free text, so it reads as a comment column someone added | M: header "✦ Reclaim's read" 12 px `#737373` with a 10 px glyph. Cells 13 px `#525252`: "Clear", "Call to confirm", "Bulk order, likely fine". 2 of 9 rows "—". Not sortable or filterable. AI §9, `evidence/ai/compare-verdict-column.png` | Ramp "Suggested action": two fixed states as chips (workflow precedent). Linear Triage Intelligence: suggestions drawn like the properties they would set, dashed until accepted | Delete the column. A separate verdict column headed by what it holds (E: "Check result"), a short fixed vocabulary per Check, sortable and filterable; **not** D2's Status column (visual-taste C9, D-1; vocabulary is a founder question). Unconfirmed = a dashed chip outline (P11) |
| 2 | The drawer's verdict is one small line, the same size as the facts under it, with no reasons to check, and the Quick check sits between it and the decision | M: 13 px `#171717` with a 12 px `#525252` glyph and a grey "Why" link, under a 30 / 500 amount. AI §9, `evidence/ai/compare-verdict-record.png` | Ramp 30: verdict as the first section (a heading at 1.47× the body cap, a sentence, reasons with evidence chips, "6 checks passed"), the decision under it. Linear 30: "Why this looks like a duplicate", then "Mark as duplicate" | Verdict section first: a 15 px `reading` heading, one sentence with vendor and amount, 1–3 reasons each ending in a record chip (`INV-88213`, `ACH Nov 6`, `Check 1047`), "3 checks passed ›". Then the facts; the Quick check folds into the reasons (P11, P12) |
| 3 | The rows have nothing for the eye to hold, and selecting a row changes its weight | M: no logo, monogram or glyph column; every column 13 / 400 near-black; the selected row's first cell and amount turn 500 (text reflows). CMP §16.5, TYP §8 Fault 2, `evidence/components/v2-vs-table.png` | Mercury: a 28 px logo column, raised cents, one right edge. Linear: fixed-width glyph columns (`sbs-findings.png`) | A 20 px vendor monogram column at the page edge. Amount 13 / 400 tabular on the header's right edge. Selection = `--surface-selected` + a 2 px ink bar, never weight (P9, C3, C8) |
| 4 | No page title, and the head and the table start on different left edges | M: search and tabs at x 40, table text at x 51 (an 11 px near-miss); gutters 40 left / 28 right. SPC §8 F3–F4, `evidence/spacing/sbs-5-left-edges.png` | Mercury: title, filter chips, summary strip and checkbox all at x 23. Stripe: all at x 38 | A 56 px title row ("Findings", 28 / 400), a 40 px tab row, the first column's content on the page edge, 24 / 24 gutters (P7, C4, C18) |
| 5 | The drawer is a full-height third column, not a layer over the list, and its ruled facts make it read as a form | M: `aside` 400 × full height (27.8% of 1440) from y 0; left border + `-16px 0 40px -24px` black shadow (≈35 px wide, 7% peak); every fact row ruled (33 pitch). SPC §8 F6, COL §8 item 4, `evidence/spacing/sbs-3-drawers.png` | Mercury: a 374 px floating card, 7.5 px inset under the top bar, ~4.5 px shadow, rules only between its two sections | Keep 400 (derived from the comparison grid, C6). Start under the band, inset 8, radius 12, level 1 shadow (≈5 px, ink-tinted). Fact grid with a 96 px label column at 28 pitch and no row rules. The header ("1 of 9", ↑↓, expand, close) is right and stays (C11) |
| 6 | The decision buttons are not pinned. They follow the content, so they are visible only while the content is short | M (source + review Playwright): actions use `margin-top:auto`; at 100vh they sit at 838–876 in a 900 px viewport. A five-item Quick check or a longer verdict pushes them off. (The 938 px reading in the studies came from the 1000 px artboard, `review-phase2.md` §2.1, `evidence/review/v2-fold-artboard-artefact.png`) | Ramp bill review and Mercury's drawer keep the decision bar fixed at the bottom of the panel (E: inferred from stills) | A 56 px sticky footer: Confirm (primary, key C) · Needs info (I) · Dismiss (D, with a reason menu), directly under the verdict section's scroll area (P12, C6) |
| 7 | Proof is a dot-meter with no label, which reads like a star rating | M: Unicode ● at 13 px, 2 px letter-spacing, 6 px dots; rows 26 px (3 dots) vs 45 px (5 dots) wide; no accessible text. CMP §16.4 | Linear "0/4" sub-issues; Ramp "0 of 2 approvals" | "2 of 3" in 12 px `--ink-3` tabular; a 12 px check when complete (INT §13 item 7) |
| 8 | Risk is a red warning triangle in the data, the loudest mark in the table, and the most dangerous finding gets no more structure than the others | M: 12 px triangles, stroke 1.1, Material red `#b3261e`, on three rows (bank details, unusual amount, shared invoice). COL §8 item 6, CMP §16.6 | Mercury: one pink "Failed" badge, only on the exception. Attio: colour spent on data chips at fill L 89–95% | A "Risk" tag (20 px, 4 px radius, `#fdf2ef` / `#9a2b1d`) beside the finding type. A bordered tinted verdict box only for bank details changed, in the drawer (P10, C5) |
| 9 | The toast is the library toast, and its Undo is bright green text, the brightest thing on the page | M: dark `#171717` pill, 34 px high, radius 8; Undo `#00fd74` text; in document flow (`align-self:center; margin-top:12px`), no close, no timer. CMP §16.8, INT §5, `evidence/interaction/toasts-undo.png` | Linear 14: a white card, 1 px border, Undo as a bordered button, × | White, level 2, radius 12, 44 high, bottom-left of the main area, Undo as a 24 px bordered button, ×, 6–8 s timer (P5, C7) |
| 10 | The list does not end | M: no count or footer; the table stops at y 561. SPC §8 F7, `evidence/spacing/sbs-6-list-endings.png` | Mercury "10 Transactions ‹ ›"; Stripe "1 – 13 of 13 results"; Attio "13 count" | A 44 px footer with the count ("9 findings"), pinned to the viewport bottom when short. **Not** "9 findings · $3,962.00 flagged": that figure includes Bayview (not in the list) and covers only five of the nine rows (review §2.2). Any money figure here is a founder question (D-2) (P13) |

Also measured: no row hover and no focus styles in the source (INT §1); key hints only on Confirm (INT §7); a single "Filter" button with no chips or hidden count (CMP §4, INT §11); the native 16 px checkbox with `accent-color` (CMP §16.10); the search uses a sparkle where a magnifier belongs (CMP §16.7, C10).

---

## 3. Recovery (Sierra Coffee Supply)

![V2 Recovery annotated](evidence/critique/recovery-annotated.png)

| # | Fault (plain words) | Measurement | Reference that does it better | V3 correction |
|---|---|---|---|---|
| 1 | The AI's main job here (the follow-up email) is a button. The draft is never on screen before it would be sent | M: "✦ Draft" button 28 px high, 12 px, `#f4f4f5`, inside a "Reply to Sierra" field. AI §9, `evidence/ai/compare-draft-send.png` | Glean 10: the outgoing message shown in full under the action, Send the only filled control. Attio 19: the draft is a card, "review and edit before sending" | A Draft card at the top of Activity: recipient, subject, full body, attachments, then Send (primary) · Edit · Discard. The glyph sits on the card until Dana edits or sends it (P11, D8, D11) |
| 2 | The money row is another stat-card strip, with a sentence ("Next") jammed into it | M: four figures 22 / 500 tabular, labels 12 px `#737373`, gap 56; "Next: Credit on December invoice" in the same row (source). TYP §8 Fault 4 | Mercury's summary strip: 17–18 / 400 figures under 13.5 px secondary labels; Ramp's labelled 3-step progress bar for state | Recovery progress as a labelled sequence (Requested → Vendor agreed → Returned → Outstanding) with each figure 15–20 / 400 and its D2 label. "Next" becomes the page's single next action, not a column (P9) |
| 3 | Running text has no width limit | M: the activity column is 773 px; the quote line runs 770 px (~115 characters at 13 px). SPC §7 "Characters per line" | Linear 09: main column 766 with 15 px reading text; Mercury's drawer body ~49 characters (`sbs-recovery.png`) | Main 720 + gap 48 + rail 280; running text max 640; quotes in `reading` 15 / 24 (P13) |
| 4 | The AI appears only as after-the-fact credits, with the same star as the button | M: "✦ drafted by Reclaim" 10 px glyph `#737373`; "✦ Vendor agreed, in two credits · confirmed by Dana". AI §9 | Rillet: "Created by / Edited by" lines; Ramp 37: "Ramp: Approved transaction because it's in policy" as an ordinary activity line | Words, no glyph: "Suggested by Reclaim · confirmed by Dana" in the activity, like any other actor (P11, AI rule 12) |
| 5 | The activity reads as a table of events, not as a history | M: every entry hairlined; a date column at the left; no connecting line or period grouping. CMP §11 | Stripe 10: a dot timeline (hollow past, filled current) on a 1 px rule; Attio 11: grouped by period, diffs collapsible (`evidence/components/timelines-annotated.png`) | 7 px dots on a 1 px `--line-subtle` rule, actor + verb 13 / 500, time 12 `--ink-3` right-aligned, no row rules (P3) |
| 6 | The page title is *smaller* than the figures under it, so the page has no clear top; the one action floats on a different line | M: h1 20 / 500 vs figures 22 / 500 (source). Header `align-items:flex-end`, so "Record a return" centres at y 135 against the title's 115 | Ramp 06 vendor title ~40 px regular over a 14 px world; Linear 09 one ~22 px title (`evidence/typography/13-v2-vs-refs-page-title.png`) | `title` 28 / 400 (or `entity` 40 on a full recovery page) with actions on the title row's centre line (P2, P7) |
| 7 | The rail mixes two grouping systems: Returns is ruled line by line, Details uses none | M: Returns rows hairlined (the same `rgba(23,23,23,.06)` as everywhere); Details unruled at the same pitch | Ramp kv rail: pitch 28, no rules, sections separated by 46.5 px headings | One rail grammar: label 96 / value at 28 pitch, no row rules, one hairline + 24 between sections (P3) |
| 8 | No floor | M: content ends at 63% of the height. SPC §7 | Linear 09: the composer closes the activity | Activity ends with the Draft card or a composer; the rail ends with the finding link (P13) |

---

## 4. Vendor (Sierra Coffee Supply, Ask answer open)

![V2 Vendor annotated](evidence/critique/vendor-annotated.png)

| # | Fault (plain words) | Measurement | Reference that does it better | V3 correction |
|---|---|---|---|---|
| 1 | The answer floats over the chart it explains (and over the vendor's own header), casts a heavy black shadow, and leaves nothing behind | M: popover `box-shadow: 0 24px 60px -16px rgb(0 0 0/.25)`, measured reach ≥ 70 CSS px at a 15–18% peak; dismissed with esc. COL §8 item 4, AI §9, `evidence/color/v2-compare/03-floating-layers.png` | Mercury 25: the generated reading sits *beside* the chart, permanently, with entity chips and one disclaimer. Attio 27: follow-ups in a docked panel (`sbs-vendor.png`) | Write the reading into the page beside the monthly chart ("Average bill up 18% since June…", vendor and bills as chips). Follow-up questions open a docked right panel (level 1) that leaves the chart visible. No overlay (P6, P11) |
| 2 | The chart's November bar is solid black: the heaviest object on the page, with three greys and no legend to explain them | M: bars `#d4d4d8` Jan–Jun, `#a1a1aa` Jul–Oct, `#171717` Nov; $0 / $8k / $24k axis at 11 px; no values. CMP §10, COL §8 item 8, `evidence/components/v2-vs-chart.png` | Mercury: one hue as one ramp, faint grid, no y-axis line; the number above it is the answer | History bars `#e4e7e4` → `#979d98`; the flagged November bar in risk ink; the figure and comparison above the chart; values on hover (P5, P10) |
| 3 | The same intelligence appears twice in two styles | The overlay says the bills got bigger; "Worth a look" says "Average bill up 18% since June". AI §9 | Mercury 25: one reading per question, in one place | Merge: the reading beside the chart *is* "Worth a look", each item ending in a Review action (D12) (P11) |
| 4 | Sources are underlined grey words, not records | M: "44 bills · 45 payments · 2 open findings" as underlined 13 px `#737373` links. AI §9 | Perplexity: a source pill per claim; Ramp: evidence chips; Mercury: entity chips | Record chips (grey, `meta` size, radius 4) that preview the bills or payments on hover (AI §5) |
| 5 | Status is coloured words in a borrowed red, so passive facts and things to act on look alike | M: "Unusual amount" in `#b3261e` (Material 3 error); "Discount not taken", "Duplicate payment" in grey. COL §8 item 6 | Ramp: red text only for passive facts, a tinted box only for the fraud verdict; Stripe pills at fill L 94–98% | Passive facts in risk ink text. An open finding gets a 20 px tag that links to it (P10) |
| 6 | The payments table has no anchor, no footer, and its amounts drift to the far right of a fluid row | M: amount right edge at x 1051 with a ~290 px gap after Method; no count or footer; rows ruled at 57 px pitch. SPC §3–4 | Ramp 06 vendor: table 1022 wide, a grey footer "1–5 of 7 bills →"; Mercury: amount next to the entity | Amount column beside the bill number; a 44 px count footer ("45 payments this year"); the year's total paid already heads the page, so the footer carries no money figure (D-2); the table sits in the 720 main column (P9, P13) |

Not visible in this render because the overlay covers it: the vendor's own title row. V3 gives the vendor page an `entity` 40 px name with a 32 px monogram (TYP §9, CMP §17).

---

## 5. Approval (Marco, phone 390×844)

![V2 Approval annotated](evidence/critique/approval-annotated.png)

Base image: the review's 100vh render (`evidence/review/raw-Approval-100vh.png`), the same layout as the authored page at the phone's height.

| # | Fault (plain words) | Measurement | Reference that does it better | V3 correction |
|---|---|---|---|---|
| 1 | The verdict is one sentence behind a grey star. Marco has nothing to check it against | M: 15 px line ("Real duplicate. HD-20931 paid Nov 3 and again Nov 10.") with a 12 px `#525252` glyph; "Quick check done by Dana" in grey below; no record chips. AI §9, `evidence/ai/compare-approval-phone.png` | Ramp 39: a bold recommendation sentence, then findings with green and yellow dots (workflow precedent); Perplexity: a source pill per claim | "Real duplicate" as a 15 px heading, then two reasons with record chips ("ACH Nov 3", "Check 1044, Nov 10"), then "Quick check by Dana ✓" (P11) |
| 2 | The email is laid out as page text, not as the exact thing that will be sent | M: "To Accounts, Harbor Dairy Co." 13 px grey, subject 15 / 500, body 15 px, flush with the page; no From line or frame | Glean 10: the outgoing message in full inside an action card with its channel; Stripe 33: a review surface showing exactly what goes out | The email in a bordered draft card (radius 12, `--line`): From, To, Subject rows, body, attachments (D8, D11) |
| 3 | Three emphasised sizes stacked at the top, and the figure has no name | M: 13 px grey eyebrow, h1 20 / 500 vendor, amount 34 / 500 / −0.02 em (source); no D2 label on $3,600.00. TYP §8 Fault 6 | Mercury drawer: one small eyebrow, one large regular amount with raised cents | Amount `title` 28 / 400 with raised cents and its D2 label ("Ready to request"); vendor as a 15 px line under it. One size jump, no weight jump (P1, P9) |
| 4 | The decision is not pinned. It follows the content, so it is visible only while the email is short | M (source + review Playwright): `margin-top:auto`; at 100vh "Approve and send" sits at 691 in 844. A longer email, or a real phone with ~660–750 px usable under the browser chrome, pushes it off. (The 847 px reading in the studies came from the 1000 px artboard, `review-phase2.md` §2.1) | Ramp 39: Comment · Ask Ramp · Reject · Approve ⌘↵ in a footer bar (E: sticky, inferred from a still) | A sticky footer: Approve and send (primary, full width) over Reject ▾, with "Sends from dana@copperkettle.cafe · 30 seconds to undo" under it. Always on screen (P12) |
| 5 | Reject and Comment are equal-weight twins with no reason, and Approve shows no key | M: two 46 px outlined buttons side by side, no menu. INT §6, §10 | Airwallex 11: Reject / Require resubmission; Ramp: Reject ▾ in a red outline | Reject ▾ with short reasons ("Needs more proof", "Don't contact this vendor", "Other…"); Comment becomes a text link (INT rule 9) |

---

## Faults common to every desktop screen

These appear on Home, Findings, Recovery and Vendor alike, so V3 fixes them once in the shell and tokens:
- No top band; search with an AI sparkle and no magnifier (SPC F1, CMP §16.7).
- Sidebar the same white as the canvas, one 1.18 line (COL §8 item 2).
- Tailwind neutral text on Tailwind zinc fills (COL §8 item 1, CMP §16.1).
- Weight 500 as the default emphasis; sizes 1 px apart (TYP §8).
- Seven radii and six line alphas (COL §8 item 5, CMP §16.2).
- Off-grid spacing: 24 values, 32% on the 4 grid (SPC F2).
- Pages that stop at 54–70% of the height with no footer (SPC F7).

## Not checked

- Dark mode: V2 has no dark render, so none of these faults was checked in dark.
- Motion and focus: V2 is static and the library has no motion captures (INT §12).
- Hover states: these are inferred from the source (no `:hover` rule), not rendered.
- Callout positions are read from the 2x renders by eye (±3 CSS px). Measurements quoted in the tables come from the studies or from the source CSS, not from these callouts.

## Review corrections applied (from `review-phase2.md`)

- **Fold:** "decisions below the fold" is withdrawn as stated. The studies' 938 and 847 readings came from the 1000 px artboard. The fault is now "decision buttons are not pinned" (Findings 6, Approval 4). The Findings and Approval callouts use the review's 100vh renders.
- **Mercury header ink** is `#8b8a8f` (~3.4:1), not `#727177`.
- **V2 drawer** is 400 px (27.8% of 1440), not ~33% or 400–558.
- **D2:** the "9 findings · $3,962.00 flagged" footer is withdrawn (the figure includes Bayview and covers five of the nine rows). Verdicts never go into D2's Status column.
- **Mercury drawer header:** "four icon buttons" is withdrawn as a V2 fault, because Mercury 03 has the same set (visual-taste C11).
- **Ramp:** used for workflow precedents only. No Ramp absolute size appears as a V3 value.
