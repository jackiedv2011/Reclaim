# #/findings/:id vs mercury/34-payment-review-invoice-preview

Builder B, 2026-12-04. New in the fix round. This is evidence, not a verdict.

## Files
- `v4.png`: f-pp-dup at 1512×945 at 1.2698.
- `v4-1440x900.png`: the same page at 1440×900 at 1.333.
- `v4-f-sc-unusual.png`: a facts-kind finding (Unusual amount, "Can't tell").
- `side-by-side.png`: mercury/34 on the left, V4 on the right.

## What was copied
- **Layout.** A 50/50 split: a white review column on the left, the lavender pane (#ebe9f4) on the right.
- **Review column.** It follows 34's order:
  1. A small top line: a crumb "Findings · 1 of 8 · To review", plus collapse-to-drawer and ×.
  2. The "Review" title.
  3. A card (radius 12, border #e9e9eb):
     - an eyebrow ("Duplicate payment at **Pacific Produce Co.**")
     - a status chip with a calendar icon (Mercury's "Scheduled" chip, #e5e5ed / #45454d)
     - a large raised-cents amount
     - a ruled footer holding the verdict word and sentence
  4. The reasons as help lines, in the delivery-estimate slot.
  5. Two ruled label/value groups (Vendor / Track / Found / Terms, then Method / Reclaim checked / Recovery) in 34's 185 px label column.
  6. The checklist and the Activity timeline further down.
- **Footer.** An 89 px footer with "‹ Back" in Mercury's grey pill with blue text, the decision buttons in Schedule Payment's slot, and the round "?" (it opens Ask, scoped to the vendor).
- **Proof pane.** The proof is laid out as 34's invoice document:
  - a "Proof" title with Bill/Found metadata top-right
  - Paid to / Paid from parties
  - a "$2,180.00 · duplicate payment" line in the "due by" slot
  - a ruled Fact table with "=" on matching rows
  - "What the proof shows" in the Amount Due slot
- **Pane controls.** The round next-finding button sits on the split. The bottom-centre pill toolbar reads "Proof · {vendor}" and has up/down buttons.

## What couldn't be copied, and why
- **Shell.** 34 is a full-screen flow with no sidebar or band. V4's routes keep the shell for every page, which is not mine to change, so the page sits inside it.
- **Document content.** It is synthetic. Reclaim has no PDF, so the "document" is built from the proof facts. The 34 toolbar's download, zoom and rotate buttons are left out because they would do nothing.
- **Account details.** 34's blurred account and routing fields have no equivalent. Masked "••4410" values are used instead.

## Remaining differences
1. The shell takes 216 px plus a 64 px band, so both columns are narrower and start lower than in 34.
2. The proof document is a short table, so the card ends higher on the pane than 34's long invoice.
3. The left column scrolls: the checklist and Activity sit below the fold, where 34's content fits.

## Orchestrator follow-up (2026-12-04)
The finding page now fills the window as Mercury 34 does (no app sidebar or band; `bare` in App.tsx covers `#/findings/:id`). Evidence: `v4-fullwindow.png`, `side-by-side-fullwindow.png`. This supersedes remaining difference 1 above.
