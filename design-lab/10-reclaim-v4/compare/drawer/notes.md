# Drawer (#/findings?open=f-pp-dup) vs mercury/02

Builder B, 2026-12-04, after the fix round. This is evidence, not a verdict.

## Files
- `v4.png`: 1512×945 at 1.2698.
- `v4-1440x900.png`: the same screen at 1440×900 at 1.333.
- `side-by-side.png`: mercury/02 on the left, V4 on the right, at the same scale.

## What was copied
- **Frame.** A floating 394 px drawer with a 7 px inset, 12 px radius and Mercury's shadow, on z-index 21 so that builder A's ">_" button (z 20) cannot cover Dismiss.
- **Header.** The title "{vendor} · {type}" in 02's two-line title slot. The icon-only up/down/expand buttons and the separator plus × follow. "1 of 8" was dropped; the position is in the Previous button's aria-label.
- **Amount.** The raised-cents amount (28/−.02em Inter tnum), with the status in a grey chip beside it.
- **Timeline.** 02's step timeline: oldest first, grey dots on a rail, and a blue pin on the latest step. Step names are 500, with "date - sentence" on the meta line.
- **Field-group rhythm** (12 px label, 40 px field, help line), in this order:
  1. "Reclaim's check": the sparkle plus the verdict word, with the sentence as the help line. "What Reclaim checked: N of M ›" opens the reasons and checks in place.
  2. "Proof": the two-column comparison table, with "=" on matching values.
  3. The proof checklist, with sources marked by the green sparkle.
- **Fold.** The verdict, the full proof comparison and the start of the checklist are above the fold. The body was 1144 tall against 676 visible, and is now 856 against 696.
- **Composer.** In the comment-box slot: Confirm, Needs info and Dismiss ⌄, with the help line under them.
  - A disabled Confirm is Mercury blue (#4a5aeb) at 40% opacity.
  - "Can't tell" uses Mercury's grey chip ink (#5c5c66), not amber.

## What couldn't be copied, and why
- Mercury's Notes, Attachments and comment box have no D5 equivalent. The proof, the checklist and the decision bar take their slots.
- The checklist is extra content Mercury does not have, so part of it sits below the fold. Its label and first row are visible.

## Remaining differences
1. The drawer body is denser than 02's sparse form: a table plus a checklist, where 02 has empty inputs.
2. The decision bar uses three 38 px pill buttons, where 02 has a comment input with an icon row.
3. Inter is a stand-in for Mercury's face.
