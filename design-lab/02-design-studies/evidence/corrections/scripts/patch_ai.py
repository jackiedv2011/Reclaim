# Phase 2 corrections to ai-layer.md (review-phase2.md fixes + new docked AI panel section). Run from design-lab/.
import sys; sys.path.insert(0, '02-design-studies/evidence/corrections/scripts')
from patch_util import patch
C = '(contested, see visual-taste.md)'
IMG = '`evidence/review/v2-fold-artboard-artefact.png`'
DOCK = """
---

## 2a. The docked AI side panel, measured

Added in the Phase 2 corrections pass (review §5.1 and §9 item 8). The Contextual AI assistant is a panel docked beside the work. Measured on the Mobbin captures (1.333 img px per CSS px) with `evidence/corrections/scripts/ai_panel_measure.py`; Ramp 40 and Glean 03 are docs crops with no full window, so they give proportions only. Evidence: `evidence/ai/docked-panels.png`.

| | Attio `27` | Notion `16` (and `15`) | Stripe `25` | Mercury `18` (floating) | Ramp `40` | Glean `03` |
|---|---|---|---|---|---|---|
| Width | M: **343** (23.8% of 1440) | M: **343** (23.8%) | M: **328.5** (22.8%) | M: **405 × 464** card | 696 img; scale unverified (E: ~350–390) | left pane of a two-pane canvas mode, ~36% of the crop |
| Width in body cap heights (scale-free) | 32.6 | 32.6 | 33.7 | 38.6 | 38.7 | — |
| Attachment | full height, 1 px rule, the page narrows | full height, the page narrows | full height, rule | floats over the Home cards, 26 from the right edge | full height beside the document | left of the document |
| Header | M: 46, chat title + star / new / history / ⋮ / × | chat title ▾ + share / comment / dock / ⋯ / » | M: 47, "Assistant" + ⋯ / ◎ / × | "Conversation ▾", Beta, new / expand / minimise | chat title + settings / new / × | "Assistant" + « collapse |
| Text inset from the panel edge | M: 19 | M: 19.5 | M: 17 (answer inside a bubble) | M: 24 | — | — |
| Body text | E: ~14.6 px (cap 10.5), line 18.8 | E: ~14.6, line 19 | E: ~13.5, line 21.6 | E: ~14.6 | — | — |
| Composer | M: 322 × 110; the open workflow as a chip, Auto mode, mic, send | M: 314 × 93; mode + model, mic, send | M: 299 × 85.5; attach, send; disclaimer under it | M: 380 × 46, one row | multi-line, attach, mic, chartreuse send | rounded, + / tools / voice |
| Answer | unboxed prose, numbered steps, a draft card | unboxed; the proposal in a left-ruled block | **grey bubble** (counter-example) | unboxed, "Thought process ›" | unboxed, highlighted findings | unboxed, "Show 2 steps ›", canvas card |
| Where the output lands | in the object: "This workflow has unpublished changes · Publish changes" | nowhere until the person applies the revision | nowhere (text only) | — | as tracked changes in the policy | in the canvas |
| Follow-ups | "↳" suggestions above the composer | — | — | — | starters (41) | — |

**Why it works.**
- **A docked panel is about a quarter of the window.** Three products land within 15 px of each other (329–343 at 1440, 23–24%) and two more agree in scale-free units (~33 cap heights). That holds ~45 characters per line at 14 px (Attio's text column is 302 wide) and leaves ~1,100 px for the work, so the object the AI is changing stays readable beside it.
- **The panel's header shares the page's datum.** Attio's panel header rule and its page header rule are on the same line (61 img px = 46 CSS), so the panel reads as part of the shell, not a window on top. This is the same argument as the shared top band in `spacing-and-layout.md` §1.
- **The composer carries the scope.** Attio puts the open workflow in the composer as a chip and Notion pre-loads the page (15), so the question is visibly about this object. That is the scope control Reclaim needs (this vendor, this finding), and it makes model pickers secondary.
- **Floating loses the object.** Mercury's floating chat is wider (405) but covers the Accounts card it sits on, which is the overlay fault §9 finds in V2's ⌘K answer.
- **Boxed answers read as support chat.** Stripe's grey bubble is the one boxed answer; everywhere else the answer is plain prose in the panel.

**Draft rules for Ask Reclaim (docked):**
- Width **344** at 1440 (24%), full height under the top band, 1 px `--line-subtle` edge, no shadow; the page narrows rather than being covered. With the 224 sidebar this leaves 872 for the page.
- Open question for Phase 4: the panel and the 400 finding drawer cannot both be open beside a list at 1440 (224 + 400 + 344 leaves 472 for the table). Either the panel replaces the drawer, or the finding expands to its full page (D4) when Ask Reclaim opens.
- Header 48 on the top band's line: scope as the title ("Sierra Coffee Supply"), then new, history, close.
- Text inset 20; answer text at the reading size (contested, see visual-taste.md: typography drafts `reading` 15 for AI prose, the references sit at ~14); answers unboxed; the person's message as a grey right-aligned pill.
- Composer ~304 wide, 88–110 tall, the open object as the first chip, one filled send; one disclaimer line under it (rule 9).
- Produced objects (a draft Request, a list of payments) appear as cards that open the real page; "↳" follow-ups above the composer.
"""
patch('02-design-studies/ai-layer.md', [
 ("**Scale caveat.** Ramp and Rillet images are video frames; Ramp's 2560 px frames were indexed as E: 2x, but the measured page H1 cap height (47 image px) and body cap (17 image px) only make sense at about 1.6–1.7x (a 14 px body at 2x would have a ~20 px cap). For those sources, ratios and colors are reliable; absolute CSS sizes are given at the indexed scale and flagged.",
  "**Scale (settled in the corrections pass).** Ramp's 2560 px video frames (`ayjnY1g6XLo`: 26–31) are **1.73x**, not the indexed 2x: the same strings and rows measured in Ramp 06 (a 2.00x docs PNG), Ramp 01 (1.80x) and the frames give one consistent scale, and the two-line bill row comes out at 64 CSS in all three (`evidence/corrections/ramp-scale-calibration.png`). The earlier 1.6–1.7x estimate from the 17 img px body cap was close. Ramp 39 is 1.60x. Rillet frames remain E: 1x."),
 ("| **Docked side panel beside the work** | Attio `27` Ask Attio beside the workflow canvas; Ramp `40` Policy chat beside the policy document; Glean `03`; Stripe `25` |",
  "| **Docked side panel beside the work** (measured in §2a) | Attio `27` Ask Attio beside the workflow canvas; Ramp `40` Policy chat beside the policy document; Glean `03`; Stripe `25` |"),
 ("**Rule of thumb from the set:** the narrower the AI's job, the closer it sits to the object. Field fill → in the field. Verdict on one item → top of that item. Question about this page → side panel. Question across the company → its own page. No reference puts a single-item verdict in a floating overlay.\n",
  "**Rule of thumb from the set:** the narrower the AI's job, the closer it sits to the object. Field fill → in the field. Verdict on one item → top of that item. Question about this page → side panel. Question across the company → its own page. No reference puts a single-item verdict in a floating overlay.\n" + DOCK),
 ("- **Composer:** a single rounded box pinned to the bottom of a centred column. M: outer edges by luminance step along one row: Perplexity `05` x 399–1312 = 913 px (≈ 719 CSS at E: 1.27x); Claude `04` x 664–1622 = 958 px (≈ 754 CSS at E: 1.27x); Mercury `43` x 706–1492 = 786 px (≈ 590 CSS at E: 1.333x). So the reading column is ~590–750 CSS px, never full width.",
  "- **Composer:** a single rounded box pinned to the bottom of a centred column. M: outer border by luminance dips along one row (`evidence/corrections/scripts/composer_edges.py`): Perplexity `05` x 399–1313 = 915 img px → **≈ 686 CSS**; Claude `04` x 664–1623 = 960 img px → **≈ 720 CSS**; Mercury `43` x 706–1492 = 786 px → ≈ 590 CSS. All three are 1920 px Mobbin captures with the same ~1200 px app area as every other Mobbin file, so all convert at 1.333. *Corrected:* the first version converted Perplexity and Claude at an unjustified 1.27x (719 and 754 CSS). The review measured slightly narrower edges (407–1303 and 675–1609 img: ≈ 672 and ≈ 701 CSS); both readings are recorded. So the reading column is **~590–720 CSS px**, never full width."),
 ("**For Reclaim's full investigation workspace:** a centred ~680–720 CSS px document column,", "**For Reclaim's full investigation workspace:** a centred ~680–720 CSS px document column (inside the corrected 590–720 range),"),
 ("but start at **938 CSS px in a 1440×900 viewport** (M: Playwright, `evidence/interaction/scripts/v2_findings_buttons.cjs`), so on a standard laptop the decision is below the fold; the Quick check sits between the verdict and the decision.",
  "but the decision buttons are not pinned, so longer content would push them off screen (" + IMG + "). *Corrected:* the earlier \"938 CSS px in a 1440×900 viewport, below the fold\" measured the mockup's 1000 px artboard; at 100vh they sit at 838–876. The Quick check sits between the verdict and the decision."),
 ("| \"Search or ask Reclaim\" bar | 14 px glyph, #f4f4f5 field | Fine as an entry point (Mercury `41` does the same). The problem is what it opens (next row). |",
  "| \"Search or ask Reclaim\" bar | 14 px glyph, #f4f4f5 field | Fine as an entry point (Mercury `41` does the same) " + C + ": components calls this well a fault (review C10). The problem is what it opens (next row). |"),
 ("| M: in a 390×844 viewport the Approve button's top is at **847 CSS px**, 3 px below the fold (Playwright, `evidence/ai/scripts/v2_approval_fold.cjs`). Marco must scroll to act. The verdict has no reasons. |",
  "| The decision buttons are not pinned, so longer content would push them off screen (" + IMG + "). *Corrected:* the earlier \"847 CSS px in a 390×844 viewport, 3 px below the fold\" (`evidence/ai/scripts/v2_approval_fold.cjs`) comes from the 1000 px artboard; at 100vh Approve sits at 691, visible. On a real phone (~660–750 px after browser chrome) the page does overflow. The verdict has one reason sentence and \"Quick check done by Dana\", but no evidence chips (*corrected* from \"no reasons\"). |"),
 ("1. Delete the \"Reclaim's read\" column. Put the verdict into the **Status** grammar:", "1. Delete the \"Reclaim's read\" column " + C + ". Put the verdict into the **Status** grammar (conflicts with D2, see rule 4):"),
 ("| Settings › AI & automation | Per-suggestion-type \"Show / Auto-apply\" (only for non-money actions) | Linear `32`; Ramp `45`; Glean `10` \"Always allow\" | D8 |",
  "| Settings › AI & automation | Per-suggestion-type \"Show / Auto-apply\" (only for non-money actions). Never auto-applicable: dismissing a finding, contacting a vendor, changing contacts or bank details, any money figure (D8) | Linear `32`; Ramp `45`; Glean `10` \"Always allow\" | D8 |"),
 ("| Contextual AI assistant | Docked right panel scoped to the open object; produced objects land in the object with the normal publish/approve control | Attio `27`; Ramp `40`; Glean `03` | D7, D8 |",
  "| Contextual AI assistant | Docked right panel scoped to the open object (344 at 1440, §2a); produced objects land in the object with the normal publish/approve control | Attio `27`; Notion `15`/`16`; Ramp `40`; Glean `03` | D7, D8 |"),
 ("2. **One AI mark, one size, one meaning:** a ~12 px glyph (or dashed outline on chips) means \"machine output not yet confirmed\". It disappears when a person confirms, edits or sends. Never use it on buttons, inputs, headers or credits.",
  "2. **One AI mark, one size, one meaning:** a ~12 px glyph (or dashed outline on chips) means \"machine output not yet confirmed\". It disappears when a person confirms, edits or sends. Never use it on buttons, inputs, headers or credits " + C + ": components keeps it on the Ask Reclaim entry point (review C9)."),
 ("4. **Verdicts are fixed states per Check**, rendered in the Status chip grammar, sortable and filterable. Certainty is carried by the state word (Real / Possible / Likely fine), never by a percentage or \"confidence\" label.",
  "4. **Verdicts are fixed states per Check**, rendered in the Status chip grammar, sortable and filterable " + C + ": D2 fixes the statuses (Needs review … Dismissed) and \"Possible duplicate\" is already a finding type, so verdicts need their own column and short vocabulary approved by the founder, not the Status chip (review §4). Certainty is carried by the state word (Real / Possible / Likely fine), never by a percentage or \"confidence\" label."),
])
