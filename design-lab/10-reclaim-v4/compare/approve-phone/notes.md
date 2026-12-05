# #/approve/:id (phone, 390×844) vs ramp/39

Files: `v4.png` (390×844 @1.6, no shell), `v4-reject-menu.png` (Reject menu open), `side-by-side.png`.

## Round 2 (after the independent review)
- **Reject menu fixed**: anchored at the Reject button's left edge (left 0, right auto, max width 100vw − 32). Bounding box at 390 wide: x 98 → 338 for both the reason menu and the "Other…" form, inside the screen (was x −45).
- **"The email" chevron** now follows the heading text instead of hanging outside the column.

## Copied
- The same Ramp 39 body as the desktop detail (shared ApprovalSummary); Ramp's sticky footer: underlined Comment, outlined #cf491e Reject with the ban icon, filled #24863e "Approve and send" with the check, 40 tall, square corners; the reason menu in Ramp's square hairline style.

## Reclaim behaviour kept (Playwright flow)
- Approve starts the 30 s send window with Undo; reject needs a reason, with Undo; comment posts with Undo; reject then redraft works on Dana's page.

## Remaining differences
- The 40 px title wraps to two lines at 390 wide, so the email starts below the first screen; the decision stays pinned in the footer.
- Ramp's ⌘↩ and C key chips, Ask Ramp and the kebab are dropped on the phone.
- Emoji-style dots are gradients, not Apple emoji.
