# 11 · Contextual AI assistant (embedded and docked Ask Reclaim, D7 / D8)

Phase 3 reference map, 2026-12-03. Paths relative to `design-lab/`. Mobbin scale E: 1.333.

## What the Reclaim screen must do

- **Embedded first** (D7): verdicts in the findings table and drawer, readings beside charts, drafts in recoveries (covered in 03, 04, 05, 10). This file covers the **docked Ask Reclaim panel** that opens beside any page, and the natural-language filter.
- The panel knows its scope: "About: Sierra Coffee Supply" or "About: Finding · Pacific Produce $2,180.00" as a chip in the composer.
- Answers in plain words with record chips as sources; no confidence percentages.
- **AI prepares, people send** (D8): it may draft a follow-up, propose a filter or a finding note; anything that contacts a vendor or changes a money figure lands in the page as a proposal the person confirms. It never dismisses findings, marks money returned, changes bank details or emails new people.
- Reachable from the search bar hand-off and a labelled button; Free plan shows a plain upgrade line, never a blurred preview (D6).

## Primary reference

**`01-reference-library/attio/27-workflow-built-by-ask-attio.jpg`** (Attio workflow canvas with Ask Attio docked).

Take:
- **Geometry.** Panel M: 1463–1920 img = **343 CSS** (23.8% of 1440, AI §2a), full height, one 1 px rule; its header rule shares the page's header line (M: y 61 img = 46 CSS, P7).
- **Content.** "16 tools used ›" collapsed, "Your workflow is ready! Here's what was built:", the produced object as a **card** ("Schedule follow-up email to client … Draft"), numbered explanation, copy / thumbs / retry, then "↳" **follow-up suggestions** above a composer that carries the open object as a chip.
- **Hand-back.** In the page, a banner "This workflow has unpublished changes · **Publish changes**": the AI's change lands in the object and a person publishes it (D8).

Do NOT take: the workflow canvas; blue Publish fill (Reclaim: one green fill); body prose at ~14.6 px (Reclaim `reading` 15 in the panel, 13 for meta).

## Supporting references

| File | Take | Do not take |
|---|---|---|
| `01-reference-library/stripe/25-stripe-assistant-panel-payments-analytics.jpg` | Docked panel beside an analytics page (M: 328.5 CSS), "Assistant" header with ⋯ / × , ask field with attach, **"AI may make mistakes. Verify important information."** under the composer | The grey bubble around the answer (AI §2a counter-example); the dimmed page |
| `01-reference-library/notion/15-ai-panel-docked-page-context-chips.jpg` | Composer **pre-loaded with context chips** (the page, the selected text) and page-specific starters ("Summarize this page"); the panel reflows the page, no overlay | Mascot; "Ask mode / model" pickers in Reclaim's panel |
| `01-reference-library/mercury/53-ai-filter-applied-showing-results-for.jpg` | **AI Filter** inside the ordinary Filters menu: typed request → restated reading ("Showing results for: Outgoing transactions to Apple · Reset") → ordinary removable chips; "Was this helpful?" | — |
| `01-reference-library/linear/29-triage-intelligence-why-suggested-dark.png` | Embedded suggestion with reasons, alternatives and **Accept suggestion**: the in-page pattern for a verdict the person accepts | Dark theme; branded "Triage Intelligence" header |
| `01-reference-library/ai-products/glean/21-chat-beside-report-ai-updated-next-steps.png` | The AI **writing into a table cell** of the page beside the chat: the cell grows into a small note, signed with the assistant's mark under the text, while the chat says what it changed ("Updated. Mitigation and blast radius added..."). The model for AI-filled fields that stay attributed (P11) | Live-cursor name tags of collaborators; Glean chat chrome; video frame scale (E: ~0.7x) |
| `01-reference-library/ai-products/claude/29-artifact-inline-comment-send-to-claude.png` | Select text in the page, write a comment that starts with the assistant's name, tick **Send to Claude**: asking about one field in place, without opening a panel | The doc artifact frame; blue desktop background; collaborator avatars |

Late additions from acquisition B (2026-12-03): Glean 21, Claude 29. Primary unchanged.

## Principles that apply

- **P11:** answers land in the object (a draft card, a filter, a proposed note); the AI mark is on unconfirmed output only; the entry point is named in words ("Ask Reclaim"), no sparkle.
- **P6:** docked panel is level 1 (edge + short shadow) or a rule; never a floating overlay over the data (V2 Vendor fault 1).
- **P7:** panel header on the band line (48).
- **C10:** search field with magnifier; "Ask Reclaim about …" is a labelled row in results.
- Width 340–344 CSS (AI §2a: three products within 15 px), leaving ~1,100 px for the page.

## Reclaim-specific needs no reference covers

- A visible statement of **what Ask Reclaim may and may not do** (D8 list) where it acts; Notion 21's "Can make changes" toggle is the nearest.
- **Scope across pages** (a question about Sierra asked from Findings) while the panel stays docked.
- Plan gating (D6) for AI as one honest line, with no fake output.

## Recreation candidate

**`01-reference-library/attio/27-workflow-built-by-ask-attio.jpg`** · scale E: 1.333. Regions: `regions/27-workflow-built-by-ask-attio.json`.

```json
[{"name":"sidebar","x":0,"y":0,"w":348,"h":1205},
 {"name":"page-header","x":348,"y":0,"w":1115,"h":62},
 {"name":"unpublished-banner","x":365,"y":140,"w":762,"h":60},
 {"name":"publish-button","x":958,"y":150,"w":160,"h":38},
 {"name":"canvas-blocks","x":420,"y":600,"w":950,"h":120},
 {"name":"ai-panel","x":1463,"y":0,"w":457,"h":1205},
 {"name":"panel-header","x":1463,"y":0,"w":457,"h":62},
 {"name":"tools-used-and-draft-card","x":1480,"y":145,"w":420,"h":165},
 {"name":"answer-prose","x":1480,"y":320,"w":420,"h":480},
 {"name":"follow-ups","x":1480,"y":885,"w":420,"h":140},
 {"name":"composer","x":1478,"y":1045,"w":430,"h":150}]
```

Most important: `ai-panel` width and edge, `panel-header` alignment with `page-header`, `tools-used-and-draft-card`, `composer` with the scope chip, and `unpublished-banner` (the hand-back).

## Gaps still unfilled

- No docked panel in Mercury or Linear (Mercury 18 floats; Linear's AI is full page or inline).
- No failure state inside a docked panel (supplementary 12–14 are chat pages).
- No panel showing a **money-affecting proposal** waiting for a person (closest: Glean 10, Rillet 29).
