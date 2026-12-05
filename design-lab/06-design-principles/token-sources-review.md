# Token sources review (amendment 14)

2026-12-03. This answers item 14 of `amendments.md`. The independent critique (`critique.md`, "Evidence trace") found weak or wrong sources for five token values. For each value this file gives:
- the old citation;
- a real source, or a statement that the value is a deliberate Reclaim choice and why;
- a recommendation on whether the value should change.

**Not edited:** `tokens.css` and `tokens.md`, because builders are working in them. **No token value changed.** The coordinator merges this file.

Where the sources come from: the recreation token blocks and notes (`04-coded-recreations/<id>/index.html`, `notes.md`), all at the calibrated 1.2698 except Ramp 39 at 1.60; `01-reference-library/SCALES.md`; and the spacing study (`02-design-studies/spacing-and-layout.md`, cited as SPC). M: means measured, E: means estimated or chosen.

## Summary

| Token | Old citation | Result | Change value? |
|---|---|---|---|
| `--fs-title 28 / 36` | Mercury 02 drawer amount | No reference page title is 28. Restated as a Reclaim choice. 28 is Mercury's money-display size, measured twice | **No**. Optional test: 24 |
| `--band 48` | Attio 27 + Mercury 01 | Attio 27 is the only source with a hairline. Mercury 01 and 25 support the height only | **No** |
| `--surface-sidebar #f9f9f9` | "Between" Mercury and Linear, an average | No reference measures `#f9f9f9`. Attio's `#fbfbfb` is a measured neutral | **Yes, recommended:** `#fbfbfb` |
| `--fs-entity 40 / 48` | Ramp 39 absolute | Restated as a Ramp ratio (title ÷ body, one capture) applied to Reclaim's 14 body. 48 line height is a choice | **No** |
| `--fs-reading 16 / 24` | Ramp 39 h3 | Size from Perplexity (measured in Geist) and Attio. Line height 24 from Linear and Mercury reading text | **No** |
| `--row-two 56` | Linear inbox 57, but traceable to Ramp read at the wrong scale | Restated as a choice derived from its contents, 1 px from Linear 10's 57. 64 is the alternative with evidence behind it | **No.** Test 64 on the Approvals render |

---

## 1. `--fs-title 28 / 36` (page title and drawer amount)

**Old citation.** REC `mercury-02-drawer --fs-amount 28px; --lh-amount 36px`, plus VT C4. That token is the **drawer amount**, not a page title.

**Measured page titles (all M: at 1.2698):**

| Recreation | Token | Note |
|---|---|---|
| Mercury 01 | `--fs-title 25px` | fit 25.0 by width |
| Mercury 24 | `--fs-title 25px` | |
| Mercury 25 | `--fs-title 24px` | |
| Mercury 02 | `--fs-title 26px` at 500 | DM Sans stand-in, a substitution compensation |
| Linear 19 | `--fs-title 23px` | M: cap fit 22.7 |

No measured page title is 28. These titles sit at 1.67–1.77× their own body text (Mercury 25 / 15, Linear 23 / 13). Applied to Reclaim's 14 body, that ratio gives **23–25**.

**What 28 actually is in the references:** Mercury's money-display size, measured twice:
- REC `mercury-24-home-shell --fs-figure 28px`: the Home balance;
- REC `mercury-02-drawer --fs-amount 28px; --lh-amount 36px`: the drawer amount.

**Restated source.** E: Reclaim choice.
- The Mercury figure size (two recreations) is kept for drawer and approval amounts.
- That same size is used for page titles, so the page has one display size (VT P2: one display size per page).
- 28 sits 40% above the 20 px heading. 24 would sit 20% above it, still a visible step under P2.
- Proposed `tokens.md` line: "28 / 36: E: Reclaim choice. Mercury's money-display size (REC `mercury-24-home-shell --fs-figure 28px`, `mercury-02-drawer --fs-amount 28px`), used for titles too so there is one display size. Measured page titles are 23–26 (REC `linear-19-project --fs-title 23px`, `mercury-01-table --fs-title 25px`), so Reclaim's titles are deliberately larger than any reference."

**Recommendation: no change now.** The critique's own note that the "Findings" title and the drawer's `$2,180.00` compete supports keeping one size, because it is the same rank on purpose. If the Phase 6b screens read as loud, the evidence-backed alternative is a 24 title with the 28 kept for money. That adds one size (7 instead of 6), so it is a trade-off and not a free fix.

## 2. `--band 48` (top band)

**Old citation.** REC `attio-27-ask-panel --bar-h 48px` and REC `mercury-01-table --top-h 48px`. The Mercury value is the old shell's top row, which has **no hairline** (mercury-01 notes: "no hairline in this old shell"). Mercury's hairlined band, the property principle §6 relies on, is **64** (REC `mercury-02-drawer --band 64px`, "one hairline y 80–81 across sidebar and main").

**Restated source.**
- **Height and hairline:** REC `attio-27-ask-panel --bar-h 48px`. Notes: "top bars 48 + 1 rule (M: 48.0, 97.3)". It is the only measured band that is 48 and ruled across the whole window.
- **Height only:**
  - REC `mercury-01-table --top-h 48px` and REC `mercury-25-insights --top-h 48px` (Mercury's older shell, two captures, no rule);
  - Linear 36's settings back link sits in a 48 band (REC `linear-36-settings` notes, finding 5: "centre 24 inside the canvas"), no rule.
- **Other hairlined bands, for the record:** Linear 44 (REC `linear-19-project --header-h 44`), Perplexity 56 including the rule (REC `perplexity-05-answer --header-h 56px`), Mercury new shell 64.
- Proposed `tokens.md` line: "48: REC `attio-27-ask-panel --bar-h 48px` (M: 48.0, hairline across all columns); height also Mercury's older shell (REC `mercury-01-table`, `mercury-25-insights --top-h 48px`, unruled) and Linear 36's settings band."

**Recommendation: no change.** The hairline across the window (principle §6) comes from Attio and Mercury's new shell together, and the 48 height comes from Attio, the old Mercury shell and Linear 36.

## 3. `--surface-sidebar #f9f9f9`

**Old citation.** "Between Mercury `#fbfcfe` and Linear frame `#f3f3f3`." That is an average of two references, which the lab forbids (`review-phase2.md` §2.4, VT "Where the studies disagree").

**Search result.** No recreation measures `#f9f9f9`. Measured sidebars:

| Recreation | Value | Step from white | Character |
|---|---|---|---|
| Mercury 01 / 02 | `#fbfcfe` | 1.5% | cool tint |
| Mercury 24 / 25 | `#fafbfd` | | cool tint |
| **Attio 27** | **`#fbfbfb`** | **1.6%** | **neutral** (REC `attio-27-ask-panel --side`) |
| Linear 19 / 36 | `#f3f3f3` | 4.7% | neutral, but it is a **frame** around an inset canvas, a shell model V3 rejected (VT C20) |
| Perplexity 05 | `#f1f1ed` | | warm |

**Restated source.** **REC `attio-27-ask-panel --side: #fbfbfb`.** It is the one measured neutral sidebar on a white canvas, and it matches the V3 decision for neutral surfaces, which rests on Attio and Linear.

**Recommendation: change to `#fbfbfb`.** The change is small (1.6% step instead of 2.4%), and every contrast still holds (computed):
- sidebar on white: 1.035 (was 1.053), the same order as Mercury's 1.5% step;
- `--surface-nav-active #efefef` on it: 1.111 (was 1.09), so the selected nav item reads slightly better;
- `--line-subtle` edge on it: 1.121;
- `--ink-3` on it: 5.29 (was 5.20), so 12 px sidebar text stays above AA.

The token `--surface-hover #f9f9f9` shares today's value but has its own source (Linear hover Δ ≈ 6, INT §1). It can stay as it is.

If the coordinator prefers to keep `#f9f9f9`, it must be labelled "E: Reclaim choice, a 2.4% step so the sidebar stays visible on low-contrast laptop panels". That reason is not measured, which is why I recommend the change.

## 4. `--fs-entity 40 / 48` (vendor and recovery full-page name)

**Old citation.** REC `ramp-39-approval --t-title 400 40px/50px`. That is a Ramp absolute size, and Ramp may contribute ratios only.

**Search result.** No Mercury, Linear, Attio or Perplexity recreation has a 40 px name. The largest non-Ramp display sizes are Mercury's figures (REC `mercury-25-insights --fs-figure 29px`, `mercury-24-home-shell --fs-figure 28px`).

**Restated source.** A Ramp **ratio**, which is allowed.
- In one capture (Ramp 39, M: 1.60), the title is 40 and the body is 14 (REC `ramp-39-approval --t-title 40px`, `--t-body 400 14px/20px`, body width fit 14.10), a ratio of **2.86×**.
- Applied to Reclaim's 14 px body, 2.86 × 14 = **40**. The number agrees only because Reclaim's body is also 14; the citation is the ratio, not Ramp's pixel value.
- **Line height 48** is a Reclaim choice: 1.2× on the 8 grid. Ramp's own ratio is 1.25 (50 / 40). Tighter leading suits a one-line name.
- Proposed `tokens.md` line: "40 / 48: Ramp 39 title-to-body ratio 2.86 (REC `ramp-39-approval --t-title 40px` over `--t-body 14px`, one capture) applied to Reclaim's 14 body; line height 48 is E: Reclaim choice (1.2, 8 grid). Optional token; no Mercury, Linear or Attio page uses a size this large."

**Recommendation: no change.** Keep it optional: one use per page, full-page vendor or recovery only, as `components.md` already says.

## 5. `--fs-reading 16 / 24` (verdict line, emails, answers)

**Old citation.** REC `ramp-39-approval --t-h3 500 16px/24px` ("size and line only"). That is a Ramp absolute.

**Restated source.**
- **Size 16:**
  - REC `perplexity-05-answer --text-body 16px` (M: "Geist fits 8 body lines at 15.9 px"). This is AI answer prose, measured in **Geist**, Reclaim's own face, so it is the strongest source in the lab for this exact use.
  - REC `attio-27-ask-panel --t-title 500 16px/20px` (M: fit 15.8).
- **Line height 24** for 15–16 px reading text:
  - REC `linear-19-project` prose 15 / 24 (M: line pitch 30 img = 23.6);
  - REC `mercury-25-insights --fs-reading 15px; --lh-reading 24px` (Mercury's written trends, the closest use to Reclaim's verdict lines);
  - REC `linear-36-settings --lh-head 24px`.
- The 26 used for long prose (`--lh-prose`) stays sourced to REC `perplexity-05-answer --lh-body 26px`.
- **Why 16 and not Linear's and Mercury's 15:** with body at 14, a 15 would sit 1 px above it, which breaks principle 1 and VT P2 (sizes 1 px apart read as error, not rank). That reason is already in `tokens.md`.
- Proposed `tokens.md` line: "16 / 24: size REC `perplexity-05-answer --text-body 16px` (M: Geist, AI answer prose) and `attio-27-ask-panel --t-title 16px`; line height REC `mercury-25-insights --lh-reading 24px` and Linear 19 prose 24."

**Recommendation: no change.**

## 6. `--row-two 56` (two-line row, Approvals list)

**Old citation.** "Linear inbox 57 (VT C16), E: unconfirmed." The critique traces the 56 to Ramp. The spacing study confirms it (SPC §9 Tables): "it came from Ramp 29 read at 2x". At the calibrated 1.73x, Ramp's two-line rows are **64** in all three Ramp sources (SPC §4, rows for Ramp 29, 01 and 06).

**Search result.**
- No recreation measures a two-line *list* row.
- The only non-Ramp list measurement is the study value **Linear 10 inbox, M: 57** (SPC §4 table; Linear 10 is at 1.2698 per `SCALES.md`, identical to Linear 19 at NCC 0.73). It is a study measurement, not a recreation token.
- The one recreation two-line row is a settings row, not a list: **64**. Source: REC `linear-36-settings`, row padding 14, title 13/20, description 12/16, notes "rule pitch 83 img = 65.4 = 64 + 1".

**Restated source.** E: Reclaim choice derived from the row's contents:
- body line 20 (14 / 20) + meta line 16 (12 / 16) = 36 of text;
- + 10 above and 10 below = **56**;
- 1 px from Linear 10's measured 57 (SPC §4).
- Proposed `tokens.md` line: "56: E: Reclaim choice, text 20 + 16 + 10 padding each side; Linear 10 inbox measures 57 (SPC §4, study M:). The evidence-backed alternative is 64 (REC `linear-36-settings` two-line row, padding 14; Ramp's calibrated two-line rows are also 64, ratio use only)."

**Recommendation: no change now; test on the Approvals render.**
- 56 has one supporting measurement (Linear 57).
- 64 has a recreation (Linear 36) plus Ramp's three calibrated captures.
- If the Approvals list carries a 28–32 px avatar or a 28 px Nudge button, by the tallest-item rule (VT P8) 64 is the better fit.

---

## Not done here

- Only the five values from item 14 were re-traced, not the other ~60 sources in `tokens.md`.
- The critique also listed `--cents .7em` (Mercury's `.73em`, rounded) and `--line-float #dcdcdc` (Attio measures `#d8d8d8`) as values that need an "E:" label. They are outside item 14 and not reviewed here.
