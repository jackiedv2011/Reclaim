# Ask docked panel vs attio/27 (builder E)

Evidence: `v4.png` (#/home, `/` pressed, the Sierra question asked; 1512×949 at 1.2698), `side-by-side.png` (panel strip, x 1440–1920 of both), `side-by-side-full.png`. Taken after builder A's `shell.css` change (09:47).

## Copied
- The token block from `04-coded-recreations/attio-27-ask-panel` (Inter 14/20 −0.006em, inks, lines, radii, the panel insets 17 / 18, the card and follow-up margins). It is scoped under `.v4-askp`.
- Panel 360 wide with a 1 px `#ededed` left rule. The 48 + 1 header holds the thread title (the first question, truncated) and 24 px icon buttons.
- The thread is anchored to the composer (it scrolls, and opens at its end). The question is the grey `#f5f5f5` bubble on the right (r10). Under it are the "N tools used ›" line (Reclaim: "Checked 45 payments and 44 bills ›", which opens the thread in #/ask) and 14/20 answer paragraphs.
- The proposal uses Attio's object card: 24 tile in the red tint, a bold title, "Proposed"/"Applied" in the Draft tag slot, and the chips joined in the sub-line. Its action is Attio's blue "Publish changes" button. When another primary is on the page, the action steps back to an outline button, as before.
- The copy / up / down / retry icon row, the ↳ follow-ups and the 116 px composer card (r14, `#e3e3e3`, soft shadow) with the pale-blue send button, which turns full blue when there is text. The vendor scope chip sits in Attio's context-chip slot.
- The record chip (EvidenceChip) is restyled inside the panel only, as Attio's grey chip.

## Not copied, and why
- The header's star, history and ⋯ icons, and the composer's "Auto", slash and mic controls. Reclaim has no such features, so they would be dead buttons. The header keeps plus (new thread), expand (open in #/ask) and close.
- The ordered list and the left-bar "Note" block come from Attio's own answer, and Reclaim's answers have neither. The Note style is used for Reclaim's guarantee ("Reclaim prepares; you send. …"), which now shows only in the empty panel above the suggestions, not under every answer.
- The 39 px gap between the bubble and the tools line is copied as measured. In the reference the bubble is half hidden under the header, so this gap looks larger in a fresh thread.

## Remaining differences (honest)
- The composer's bottom row is empty unless a vendor scope is set. The reference always shows its context chip and three tools, so the lower-right of the panel looks sparser.
- The thread opens with whitespace above the first bubble (the thread is bottom-anchored), while the reference is mid-scroll. Line positions therefore differ even though the rhythm is the same.
- Header: 3 icons instead of 5. The title is the question in Reclaim's words.
- Behaviour checked with Playwright (`E_check.cjs` in the builder scratchpad): `/` opens, Esc and × close, and "Apply filter" lands on `#/payments?vendor=sierra&min=5000`.

## Fix round 2 (review/others-review.md)
- The composer's bottom row always has two chips: a page chip (the current page, e.g. "Home" or "Findings"; or the scoped vendor with its ×), then the data-source chip "QuickBooks Online".
- The blue focus border is gone: the composer stays `#e3e3e3`, with the caret only, as Attio's does.
- The Sources line is folded into the tools line: "Checked 45 payments and 44 bills · 4 sources ›". The full source list is in its tooltip.
- On Settings (no sidebar), the dock takes the grid's second column.
- This supersedes remaining difference 1 above.

### Remaining differences after round 2
- The composer has two chips, not Attio's context chip plus three tools (Auto, slash, mic), which have no Reclaim feature behind them.
- The thread is bottom-anchored with whitespace above it, while the reference is mid-scroll.
- The header has 3 icons, not 5.
