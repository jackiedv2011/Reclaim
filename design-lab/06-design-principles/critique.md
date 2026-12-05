# Reclaim V3 design system: independent critique

Phase 6a review, 2026-12-03. Reviewer did not author any of `06-design-principles/`. Read: `00-reclaim-context.md`, `02-design-studies/visual-taste.md` and `v2-critique.md`, `principles.md`, `tokens.md`, `tokens.css`, `components.md`, `token-sheet.html`. Looked at `token-sheet.png` (2880 × 10954, 2x) in seven half-size slices, then full-resolution crops and 1x downsamples; compared with the V2 renders (Findings, Recovery, Vendor) and the Mercury 02 and Attio 27 references (`04-coded-recreations/*/ref.png`). Every crop cited below is in `critique-evidence/` and was opened before being cited. Crops are rebuilt by a throwaway script (not kept in the lab); box coordinates are full-resolution sheet pixels.

---

## Verdict: build with changes

The system is a real step up from V2 in **structure**, and most of its rules are sound and traceable. It is not yet a step up in **identity**: with the green button and the placeholder mark removed, the Findings frame is Mercury 02 with Attio's panel beside it (`14-v2-v3-findings.png`). On top of that, the sheet's sample content has enough errors (wrong track counts, a factually misleading AI answer, a D5 contradiction) that a builder copying it would ship bugs.

Build the shell, tokens, table, drawer, proof ledger, draft object and settings rules now. **Two changes must land before any screen beyond Findings is built:** (1) give Reclaim a brand moment of its own (change 1), and (2) correct the sample data and the AI answer (changes 2 and 3), because the sheet *is* the spec people will copy.

---

## Problems, ranked by impact

### 1. Reclaim has no identity of its own yet; the one distinctive lever was switched off

**What.** The visual system is pure neutral greys, Geist, pills, a stock-looking 16 px icon set and one green fill. `visual-taste.md` ("What Reclaim does that no reference does") named four levers to *spend* so that subtraction would not produce "the median of Linear, Mercury and Stripe in the Vercel face": (1) green as the money-back moment, (2) the proof ledger, (3) the recovery as a visible sequence, (4) Reclaim's own icons and AI glyph. V3 delivered (2) well, (3) as a generic stepper, and turned (1) and (4) off: `tokens.md` founder question 3 defaults to "no green outside buttons", and the icon set has no owner.
- `14-v2-v3-findings.png`: V2 vs V3. The structure improved; the surface is the same family.
- `15-v2-v3-recovery-money.png`: V2's money strip and V3's step line hold the same four figures in the same order. V2 at least gave Returned a meaning (green); V3 removed it.
- `12-nav-icons.png`: Recoveries is a refresh/sync arrow, Findings a generic list glyph.
- Reference check: Mercury 02 itself spends its green on money (Money in `$20.00`, incoming `$10.00`). The lead reference does exactly what V3's default forbids.

**Change.** Flip founder question 3's default: green (`#00fd74` fill for a mark, `#00803a` for text) means **money proven back**, and only that, besides the primary button. That covers the Returned segment and dot of the recovery line, the Returned figure, and the CM-1182 activity dot. D9 already says "Green means primary action and money proven back", so the current default actually deviates from a settled decision. Commission a 12-glyph Reclaim icon set (Findings, Recoveries, Approvals at minimum) drawn on the status-glyph circle grammar, so the nav and the status column speak one language. Run the display-face test (founder question 2) on the 40 px entity title before Home is built.

### 2. Sample data on the sheet contradicts D2 and itself

The sheet is the reference builders will copy, so these are build bugs, not typos.
- `01-findings-list.png` (2, 3): **the track groups are wrong.** D2's figures fix the tracks: Flagged for review $3,962.00 = 2,180 + 1,240 + **43.60 + 38.40** + 460 (Bayview); Payments to verify $12,653.00 = 2,315 + 9,950 + 388; Prevention $96.80 = **72.00 + 24.80**. So "Discount not taken" is Recoverable, not Prevention. It should read Recoverable 4, Risk 3, Prevention 2, not 2 / 3 / 4.
- `01-findings-list.png` (6): Sierra's Unusual amount carries the **Needs info** glyph (caution ring), and Ask Reclaim says it is "waiting on an invoice copy", yet it sits in the "Needs review 9" tab beside a separate "Needs info 1" tab. Either Needs review is 8 or the glyph is wrong.
- `01-findings-list.png` (1): a **"Confirmed" tab**. It is not a D2 status.
- `09-d5-quick-check.png` + `10-phone-quick-check.png`: **D5 contradiction.** Settings put Duplicate payments at Standard with Quick check disabled ("Lower tiers are not available"), but the Harbor Dairy duplicate is approved on "Quick check by Dana, 3 of 3", and the drawer spec (`components.md`) puts a Quick check in the Pacific Produce duplicate drawer.
- `08-recovery.png` (5): the known slip, a Coastline draft on Sierra's recovery page.
- `08-recovery.png` (1): the sub-line says "Vendor agreed to two credits", but Sierra's D2 status is **Partly returned**, and no status appears anywhere on the recovery page.
- `06-chart-reading.png` (6), `07-ask-answer.png` (3): **"Bill 7731"**. Sierra's bills are INV-33xx (V2 rendered this bill as INV-3371). A record chip must carry the record's real name.
- `05-vendor-header.png` (2): "4 of 10 bills" drops "the last" (Sierra has 44 bills); the reading beside the chart says "4 of the last 10".
- `03-drawer-verdict.png` (1, 4): the verdict sentence omits the money ($2,180.00 is in the `components.md` example), and the third reason ends mid-thought ("… since") with no record chip.

**Change.** Fix each line in `token-sheet.html` (the sheet is a spec, not an illustration). Add a one-paragraph "sample data ledger" to `tokens.md` or `components.md`: every finding with its track, D2 status, verdict and record IDs. Settle D5 by making Duplicate payments default to **Quick check** (that is what D5's "3 confirmations" describes and what two screens use); Standard becomes a company choice above it.

### 3. The AI's showcase answer is wrong, which is the one thing the AI layer cannot be

`07-ask-answer.png` (2), `06-chart-reading.png` (1, 2). Asked "Why is Sierra's November so high?", the answer says "One bill explains most of it … Without it, November would be $12,840.00, still the highest month this year." November also contains the **$6,800.00 second payment of INV-3305** (Nov 3, check 1031), which is Reclaim's own open recovery. Without both, November is $6,040.00, *below* every month since June. V2's answer got this right ("the $6,800 duplicate and a $9,950 bill"). The chart's risk-ink label repeats the omission. The arithmetic is right (22,790 − 9,950 = 12,840; 9,950 / 2,012.33 = 4.9×); the conclusion is wrong. A wrong answer with tidy chips is worse than no answer, and it undercuts principle 9 ("a claim without a record is not shown").

**Change.** Rewrite the answer: "Two payments explain it. November's $22,790.00 includes the $6,800.00 second payment of INV-3305 `Check 1031`, already in recovery, and a $9,950.00 bill `INV-3371`, 4.9× Sierra's average, waiting on an invoice copy. Without them November is $6,040.00, in line with the rest of the year." Mark both segments on the chart: the duplicate segment links to the recovery and the bill segment to the finding. Add a rule to principle 9: **an AI explanation of a figure must account for every open finding or recovery inside that figure.**

### 4. Record chips are becoming the new badges

Count of grey, radius-4 chip shapes (record chips, keycaps, tags) per frame on the sheet:

| Frame | Record chips | Of which real records | Other chip shapes (keycaps, tags, scope) |
|---|---|---|---|
| Findings + drawer | 3 | 3 | 5 keycaps, 1 Risk tag (+ 10 monograms, + 4 outline filter pills) |
| Vendor + Ask panel | 6 | 2 (Bill 7731, twice) | 2 keycaps, 1 scope chip, 2 dashed proposal chips |
| Phone approval | 2 | 2 | 0 |
| Recovery | 0 | none (the draft has no attachment chips) | 0 |

- `07-ask-answer.png` (4, 5): "Nov payments" (a set) and "Unusual amount" (a finding type) are drawn as record chips.
- `06-chart-reading.png` (5): "Net 10 terms" is drawn as a record chip; "44 bills" is a set.
- `03-drawer-verdict.png` (2, 3): at 400 px the chips wrap onto their own lines, so the reasons read as tag rows, not sentences.

**Change.** (a) A chip is only ever a single record with its own ID (`INV-88213`, `Check 1047`, `CM-1182`, `Email from Priya, Nov 18`). Sets and categories become plain text links ("44 bills ›"). (b) At most one chip per sentence, at the sentence end. Use `white-space: nowrap` on the last word plus the chip so a chip never stands alone on a line. (c) Consider dropping the fill: 14 px ink-1 text with a 1 px `--line` underline and the same hover preview reads as a reference, not a badge. Test both in the drawer at 400.

### 5. Smuggled boxes and repeated figures

Each item is either justified by the principles or not. The verdicts:

| Element | Crop | Verdict | Change |
|---|---|---|---|
| Bordered draft email | `08-recovery.png` (6) | **Justified** (it is the outgoing object, §2/§12), but it carries three lines: border, an inner dashed rule and a rule under Subject | Let the border *be* the state: 1 px dashed `--ink-3` while unconfirmed, solid `--line` once edited or sent (Linear's dashed → solid, exactly). Delete the inner dashed rule. |
| Draft attachments | `08-recovery.png` (7) | **Violation** of §12 ("From, To, Subject, body, attachments"): the body says "attached", but nothing is shown | Add the attachments row with record chips (`Payment Nov 3`, `CP-5521`). Same on the phone approval. |
| Settings group boxes | `09-d5-quick-check.png` | **Weakly justified.** §2 says "never put a box around a group", then exempts settings because "a settings group is one object". It is a group. Inside it sit a segmented track and a bordered selected pill: three levels deep | Drop the group border and use the §2 grammar: section heading + rows separated by `--line-subtle`. The selected segment takes `--surface-nav-active` fill without its own border (that is what `components.md` specifies; the render deviates). |
| "Risk" tag | `01-findings-list.png` (4) | **Smuggled badge.** It sits under the "Risk 3" group header and says the same word | Tag the *action*, not the track: "Call to confirm" (that is the drawer's decision), or no tag when grouped by track. |
| Keycaps | `04-keycaps-toast.png` (3, 4) | **Nested boxes.** Five on Findings, two inside buttons (drawer > footer > pill > keycap) | Show keys as a plain trailing `C` in `--ink-3` (no border) inside buttons, and on hover/tooltip elsewhere. Keep the bordered ⌘K only in the search field. |
| Toast | `04-keycaps-toast.png` (1, 2) | **Justified** (floating layer, Linear 14); the Undo pill inside is a box in a box | Accept, or make Undo a text button at 14 / 500. Low priority. |
| Vendor facts row | `05-vendor-header.png` (1) | **KPI strip in disguise**: three labelled figures, raised cents, equal spacing. §5 says "never in a row of matching big numbers" | Fold into the sub-line as prose ("$95,342.50 paid this year across 44 bills · average $2,012.33 · discount taken on 4 of the last 10"), or keep one figure (Paid this year) at 20 and set the others in the sub-line. |
| Recovery headline + step line | `08-recovery.png` (2, 3, 4), `15-v2-v3-recovery-money.png` | **Repeats the same figures twice** (V2C Vendor 3's fault), and the sentence "$3,400 returned of $6,800 requested · $3,400 outstanding" invites the addition D2 forbids. "Requested" is not a D2 figure | Keep the step line, drop the headline sentence. Put the D2 status ("Partly returned") under the title. Label the first step with its D2-safe event ("Request sent Nov 4", the amount as context) or name the figure from D2's list. Returned in green (change 1). |
| "Paused" tag | `13-states.png` (1) | **Redundant badge**: the sentence already says paused | Delete it; the sentence is enough. Also fix the "Try again" line break (`13-states.png` 2, 3). |

### 6. The "not yet confirmed" dashed mark is meaningful in two places and decoration in two

- **Meaningful:** the drawer verdict (it clears on Confirm, `03-drawer-verdict.png` 1), and the proposed filter chips in Ask (`07-ask-answer.png` 6). Both pair a pending AI proposal with the one click that resolves it. This is the best AI idea on the sheet.
- **Decoration:** (a) In the Findings list every verdict is dashed (`01-findings-list.png` 5). In a Needs-review tab every row is unconfirmed by definition, so the mark carries no information. At 1 px, `--ink-4` and an offset of 4 it reads like an `<abbr>` or link underline. (b) The chart reading has a dashed left rule *and* the words "not yet reviewed" (`06-chart-reading.png` 3, 4), two marks for one state.
- **Contrast:** `--ink-4` `#979d98` on white is **2.77:1**, below WCAG 1.4.11's 3:1 for a graphic that carries meaning.
- **Spec conflict:** `components.md` gives the *missing record* chip a dashed outline, which is a second meaning for the one device §10 reserves for "unconfirmed". The render uses a solid outline, so fix the spec.

**Change.** Draw the dashed mark in `--ink-3` (5.47:1). Show it in lists only where confirmed and unconfirmed rows mix (the All tab, vendor and payment tables), not in Needs review. On the reading, keep the dashed rule and replace the sentence with the source line only ("From your QuickBooks bills"). Change the missing-record chip spec to a solid `--line` outline.

### 7. Ask Reclaim's thread is still laid out as a chat

`07-ask-answer.png` (1): the question is right-aligned and the answer left-aligned: a transcript, with the bubble removed. Attio 27 does this too, which is where it came from. §8 says the panel is "not a chatbot". The rest of the panel is good: a scope chip, "Checked 45 payments and 44 bills ›", one green "Apply filter", follow-ups and one disclaimer.

**Change.** Set the question left-aligned as a 14 / 500 heading over its answer (each exchange is a titled section, like the AI workspace's "question is the page title"), with a `--line-subtle` rule between exchanges.

### 8. Verdict vocabulary is ambiguous on risk findings

`01-findings-list.png`: Golden State "Bank details changed" shows **"Holds up"**. On a duplicate, "holds up" means "the duplicate is real". On a bank change, a reader in a hurry reads "the change holds up", i.e. it is fine. The drawer then asks for "Call to confirm". This is founder question 4, but the sheet shows the dangerous case.

**Change.** Keep the three words for checks that prove money was lost. For Risk-track checks, the words describe the *signal*, not its validity: "Confirm by phone" / "Matches history" / "Can't tell", or tie every verdict word to the finding ("Duplicate holds up"). Put this in front of the founder with the Golden State row as the example.

### 9. Smaller layout misses (V2's near-miss fault, in miniature)

- `02-findings-left-edges.png`: the current-row ink bar is at the sidebar edge (x 249) while the selected fill and row rules start at the gutter (x 273), leaving a 24 px white gap. Group bands run full-bleed, row rules do not, and §2 / `components.md` say rules are full-bleed. Pick one: either everything (bands, rules, selected fill and bar) starts at the sidebar edge with content padded 24, or everything starts at the gutter.
- `03-drawer-verdict.png` (5): proof amounts are flex-start, not right-aligned to the column edge (§5). It is invisible here only because both amounts have the same width.
- `11-status-legend.png`: the legend shows 7 of D2's 10 statuses (Approved, Vendor agreed and Closed (nothing returned) are missing). Approved's spec glyph (¼ wedge) and Ready to request's (ring + ¼ wedge) are indistinguishable at 12 px. Render all ten, and give Approved a distinct mark (for example a ring with a small check).

---

## Evidence trace: 8 token values

Traced against the token blocks in `04-coded-recreations/*/index.html`, `notes.md` and `01-reference-library/SCALES.md`.

| Token | Claimed source | Found | Verdict |
|---|---|---|---|
| `--panel-w 360` | REC attio-27 `--panel-w 360px` | `--panel-w: 360px;` | **Correct** |
| `--fs-body 14 / --lh-body 20` | REC attio-27 `--t-body 400 14px/20px`; perplexity-05 `--text-ui 14px; --lh-ui 20px` | both present | **Correct** |
| `--nav-item 36 / --nav-gap 4` | REC mercury-02 | `--nav-item: 36px; --nav-gap: 4px;` | **Correct** |
| `--shadow-1` | REC mercury-02 `--shadow-drawer 0 1px 5px rgba(20,20,40,.05)` | present; recoloured to ink as stated | **Correct** |
| `--row 44` | Stripe 09 "55.9 img = 44.0" (SCALES.md); REC mercury-02 `--foot-row 44px` | SCALES.md line 66 confirms 55.9 / 1.2698 = 44.0. The Mercury citation is the list *footer*, not a row | **Correct, second citation weak** |
| `--fs-title 28` | REC mercury-02 `--fs-amount 28px; --lh-amount 36px` | present, but it is the **drawer amount**, not a page title. Reference page titles are 23 (REC linear-19 `--fs-title 23px`) to ~27 | **Mis-sourced**: 28 is a choice (VT C4) above every measured title. Label it E: and cite C4 |
| `--band 48` | REC attio-27 `--bar-h 48px`; REC mercury-01 `--top-h 48px` | Attio correct. Mercury-01's 48 is the old shell's un-ruled top row; Mercury's hairlined band, the property §6 cites, is **64** (mercury-02 `--band: 64px`, notes "one hairline y 80–81") | **Partly mis-cited** (Attio alone carries it) |
| `--surface-sidebar #f9f9f9` | "between Mercury `#fbfcfe` and Linear `#f3f3f3`" | both sources present | **Breaks the lab's own rule**: "no value chosen by averaging two references" (review §2.4, VT). It is an E: choice and should be labelled as one |

Also checked in passing: `--cents .7em` is Mercury's `.73em` rounded (fine, but label E:). `--w-home 960` vs `--column 969px` is correct as stated. `--line-float #dcdcdc` vs Attio `#d8d8d8` is near but E:. **Ramp rule breach:** `tokens.md` says Ramp contributes "ratios only, never an absolute size" except the 720 column, yet `--fs-entity 40/48` (REC ramp-39 `--t-title 400 40px/50px`), `--fs-reading 16/24` (REC ramp-39 `--t-h3 500 16px/24px`) and the Ramp-derived `--row-two 56` are Ramp absolutes. Either list them as exceptions with a reason or re-source them (Linear 15 reading, Mercury ~25 title as the ceiling).

Every contrast figure in `tokens.md` re-computes correctly (ink-1 18.26, ink-2 8.83, ink-3 5.47, ink-4 2.77, risk 6.94, caution 6.72, info 8.08, neutral 7.89, on-accent 13.80, focus 3.95).

---

## D1–D12 compliance

| D | Status | Notes |
|---|---|---|
| D1 | Pass | "November import"; no "audit". Guest "Sample company" not rendered |
| **D2** | **Fail (fixable)** | "Confirmed" tab; track groups wrong; Needs review / Needs info counts disagree; "Requested" used as a money figure; recovery shows no status and implies the wrong one; legend shows 7 of 10 statuses. Footer "9 findings" with no money: pass. The recovery headline invites addition |
| D4 | Pass | Overlay drawer, "1 of 9", advance + toast; recovery is a full page. Vendor quick preview not rendered |
| **D5** | **Contradiction** | Tighten-only mechanism is right (lower tiers drawn but disabled), but the Duplicate payments floor contradicts the Quick check on two screens. "Known facts pre-filled" is not shown |
| D6 | Pass | Plain plan sentence, no blurred preview |
| D7 | Pass in form, **fail in one answer** | Verdict words, sources, no percentages; the Sierra answer is misleading (problem 3) |
| D8 | Pass | Fixed "Always a person" rows; Apply filter is a page change; drafts wait for Send. Auto-drafting follow-ups is fine |
| D9 | **Deviates** | Green only on the primary: pass. "Green means … money proven back": not implemented (problem 1) |
| D10 | Pass | Phone approval, pinned footer, Reject ▾ |
| D11 | Pass | From dana@, 30 s undo, Mon–Fri 9–5, reply in activity; send-delay toast |
| D12 | Pass | Price creep, missed discounts, unusual amount; no budgets |

---

## Hierarchy and type at real size

Checked at 1x (LANCZOS downsample) as well as 2x.
- **Sizes and weights are disciplined.** The sheet's CSS uses only the six sizes plus the 10 px monogram (one literal 12 px on the 32 monogram, where `components.md` says 10). Only 400 and 500 appear. This is the clearest fix over V2.
- **12 px text** is legible at 1x in `--ink-2` (8.83) and `--ink-3` (5.47 on white, 4.98 on the group band and sunken fills, 4.93 on the selected row): all pass AA. It is thin in Geist at 1x on the grey sidebar (5.20), but readable.
- **Below 3:1:** the dashed mark (2.77, problem 6); placeholders `--ink-4` on `--surface-sunken` (2.51), where "Ask about this vendor" carries instruction, so use `--ink-3`; chart history bars `#e4e4e4` (1.27) and recent `#b9bdba` (1.90) against white, so the shape of the trend fails 1.4.11 for low-vision users. Darken `--chart-bar-recent` to about 3:1 (for example `#8f9690`) or give the chart a table alternative.
- **Two 28 px objects compete** on Findings: the "Findings" title and the drawer's `$2,180.00`. By design (§1), but the eye lands on the drawer first. Acceptable, and arguably right for triage.
- **Hover `#f9f9f9` is 1.05:1** on white, effectively invisible. Fine as a whisper, but the selected row (1.11) then carries all the state; keep the ink bar (once it is aligned, problem 9).

---

## What is genuinely good and must be kept

1. **The proof ledger with the "=" ladder** (`03-drawer-verdict.png`, bottom). Reclaim's own object; nothing in the library has it. Keep it exactly, and right-align the amounts.
2. **Verdict as a column and as the drawer's first section**, one word + one sentence + reasons with records, "3 checks passed ›", no percentages, no AI glyph anywhere. This fixes V2's root cause 4.
3. **The pinned decision bar** (Confirm C · Needs info I · Dismiss ▾) with undo-after and in-place advance.
4. **The draft as the email itself**, From/To/Subject in full, Send as the only fill, the business-hours line, and the activity line "Follow-up suggested by Reclaim · sent by Dana".
5. **AI proposals as dashed chips that become real when a person applies them**, with one green action under the proposal. The best expression of "AI prepares, people send".
6. **The reading beside the chart, not over it**, and only the flagged part of a month marked (once the duplicate is marked too).
7. **The type and colour discipline**: six sizes, two weights, custom greys with computed contrast, one accent, the elevation ladder, the 24 unit, and the 48 band with one hairline across sidebar and main.
8. **D2 restraint in footers**: "9 findings", no money.
9. **The D8 fixed rows** ("Always a person") and the tighten-only segmented control (drawn but disabled lower tiers).
10. **States**: skeletons only in cells, a plain-sentence empty state, "Can't tell" naming what is missing and routing to the proof step, and the D6 plan sentence.

---

## Not checked

- Dark mode (not rendered); motion (no captures); hover and focus states (the sheet is static).
- Screens not on the sheet: Home (where V2's stat-card strip lived, the highest KPI-grid risk), Payments dense ledger, Approvals list, Insights page, AI workspace, command palette, vendor quick preview, recovery rail (720 + 48 + 280), phone at real device height.
- V2 Main and Approval renders were not reopened; Mercury 02 and Attio 27 references were compared at reduced size only, not measured.
- Geist Mono rendering (loaded from Google Fonts at render time; not verified offline).
- Tokens were traced for the eight values above plus spot checks; the remaining ~60 sources in `tokens.md` were not traced.
