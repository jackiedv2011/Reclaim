# 12 · Full AI conversation and investigation workspace

Phase 3 reference map, 2026-12-03. Paths relative to `design-lab/`. Mobbin scale E: 1.333 (the Perplexity index says ~1.27x; `visual-taste.md` C21 uses 1.333, which this map follows).

## What the Reclaim screen must do

- A full page for questions that span the books: "Which vendors did we pay twice this year?", "Why is Sierra's November so high?", "What did we get back in 2026?"
- Answers as a readable document in a ~680 CSS column (C21): a plain verdict first, then the evidence as a **real table** of payments or vendors, with **record chips as sources** on every claim (D7), and a sources list.
- The work behind the answer collapsed ("Checked 1,284 payments · 61 vendors ›"), expandable to steps with what each step read.
- Results can be **turned into work** by a person: "Open as findings", "Filter Payments to these", "Draft a request" (D8: a draft, never a send).
- Working, stopped and failed states; history of past conversations.

## Primary reference

**`01-reference-library/linear/38-ask-linear-worked-for-collapsed-trace.jpg`** (Ask Linear answer streaming).

Take:
- **Structure.** Breadcrumb header ("Ask Linear › Generate Linear issues from UI design ⋯", minimise/expand right); the user's prompt as a right-aligned grey block; **"Worked for 17 seconds ▸"** as one grey line above the answer; the answer as **plain document typography** (headings, bullets, bold labels) with no bubble; a "↓ Latest" pill while streaming; the Reply composer with Skills at the bottom.
- **Measurements.** Answer and composer column E: ~600–1630 img ≈ **770 CSS** (read from a half-size contact sheet; re-measure before use). Reclaim uses 680 (C21), so the column is narrower than Linear's.
- **Behaviour.** The trace collapses to a duration; the answer is the page.

Do NOT take: the issue-generation content; dense nested bullets four levels deep; the ~770 column width.

## Supporting references

| File | Take | Do not take |
|---|---|---|
| `01-reference-library/ai-products/perplexity/05-answer-inline-citations-sources-usage.jpg` | **Inline source pills after each claim** (monospace domain chips at small size), section headings in the answer, a right rail with **"Sources 20 ›"** and "Usage 35s ›", an action row ending the answer ("20 sources", feedback), composer at the bottom; answer column M: 406–1295 img = **667 CSS** | Warm paper canvas; dark Share button; web-domain chips (Reclaim's chips are records: `INV-3305`, `Check 1031`) |
| `01-reference-library/mercury/43-command-ai-answer.jpg` | Grounding statement in the answer: **"Answers are grounded in your Mercury data, and actions require your approval."**; "Thought process ›"; signed footer "Mercury AI · 6:18 PM" with copy / export / feedback; Command as a sidebar destination with Beta tag | Prompt-suggestion bullets as the main content |
| `01-reference-library/rillet/24-aura-answer-top-vendors-table.png` | Finance answer shape: heading, one-paragraph summary, then a **Table / Graph toggle** over a vendor table with share %, export and expand, follow-up composer | Blurred data; teal docs callout box |
| `01-reference-library/ai-products/claude/26-research-sources-gathered-side-pane.png` | Long-running investigation: a status card ("Research complete · 457 sources · 14m 12s"), and a **side pane** listing the plan and sources gathered with per-source counts | Orange presentation frame; serif body; web research framing |
| `01-reference-library/ai-products/claude/24-answer-beside-invoice-log-artifact-kpis-status.png` | An investigation answer that ends in a **produced table**: answer column at the left with a short 'worth your attention' list (vendor, amount, reason, due date in one bolded lead + plain tail), the generated invoice log at the right with four KPI tiles and a status pill column | Serif answer type; spreadsheet export chrome; status pills in four colours (Reclaim keeps the verdict separate from Status, C9) |
| `01-reference-library/rillet/29-aura-agent-plan-panel-execute.png` | A **plan shown before it runs**: numbered agent tasks as cards with a one-line description each, then Execute / Schedule / Save / Add tasks / Dismiss; matches P12 (the assistant proposes, a person runs it) | Purple Execute; docs callouts; the blurred page behind |
| `01-reference-library/rillet/30-aura-input-required-form.png` | The **needs-input state**: an "Input required" tag, one sentence saying what is missing and why, then a short form with field help under each field and one Continue: the non-happy path for an answer that cannot finish | Purple button; journal-entry fields; docs callout |

Late additions from acquisition B (2026-12-03): Claude 24, Rillet 29, Rillet 30. Primary unchanged.

## Principles that apply

- **P11:** sources are records; every claim chip opens the record (hover preview); verdict in words.
- **P2 / P13:** 680 column, `reading` 15 / 24 for prose, 13 for tables; one title (the question) at the top.
- **P1:** no bold lead-ins as hierarchy; headings by size.
- **P9:** tables inside answers follow the table rules (monogram, right-aligned tabular amounts, full cents).
- **P12:** turning an answer into work is a button the person presses; nothing sends from here.
- **P6:** sources pane is level 1 at the right, not a modal.

## Reclaim-specific needs no reference covers

- **Answers that become findings**: a "Make these findings" action that creates reviewable findings (status Needs review), never confirmed ones.
- **D2 discipline in answers**: the AI must keep the eight money figures apart and name them exactly; no reference shows typed money categories in an answer.
- Failure and refusal in the brief products: only Claude 13 and the supplementary set (`supplementary/12`–`15`, pattern only) show them.

## Recreation candidate

**`01-reference-library/ai-products/perplexity/05-answer-inline-citations-sources-usage.jpg`** · scale E: 1.333. Chosen over the primary because the hardest craft here is the **answer with sources** (inline pills, rail, action row), which Linear 38 does not show. Regions: `regions/05-answer-inline-citations-sources-usage.json`.

```json
[{"name":"sidebar","x":0,"y":0,"w":253,"h":1205},
 {"name":"header","x":253,"y":0,"w":1667,"h":70},
 {"name":"answer-column","x":400,"y":75,"w":900,"h":860},
 {"name":"section-heading","x":400,"y":160,"w":570,"h":35},
 {"name":"paragraph-with-pill","x":400,"y":200,"w":900,"h":100},
 {"name":"bullets-with-pills","x":425,"y":440,"w":870,"h":220},
 {"name":"answer-actions","x":400,"y":955,"w":910,"h":40},
 {"name":"sources-rail","x":1438,"y":112,"w":428,"h":138},
 {"name":"composer","x":400,"y":1065,"w":915,"h":120}]
```

Most important: `paragraph-with-pill` (pill baseline and size inside running text), `answer-column` width and line height, `sources-rail`, `composer`.

## Gaps still unfilled

- No Mercury/Linear/Attio answer that **cites records inline** (Mercury and Linear answers have no per-claim sources).
- No investigation that ends in a person turning results into tracked work (Claude 24 ends in a produced table, Rillet 29 in a plan to run; neither creates a case).
- Ask Ramp's full conversation and Reporting Agent are not in the library.
