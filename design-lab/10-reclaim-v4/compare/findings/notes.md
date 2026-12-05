# #/findings vs mercury/01 (and mercury/02 for the new shell)

Builder B, 2026-12-04, after the fix round. This is evidence, not a verdict.

## Files
- `v4.png`: 1512×945 at DPR 1.2698 (1920 px wide). This is the scale at which Mercury's rows (50), drawer (394) and sidebar (216) come out in whole CSS px.
- `v4-1440x900.png`: the same screen at the brief's 1440×900 at 1.333.
- `v4-ask-docked.png`: Ask docked with "/". "Run checks" stays on one line (32 px tall). The toolbar is 888 wide and does not overflow.
- `side-by-side.png`: mercury/01 on the left, V4 on the right. Both are 1920 px wide and not rescaled.
- `side-by-side-vs-mercury02-shell.png`: V4 against mercury/02, which has the same shell (216 sidebar, 64 band).

## What was copied
These are scoped under `.v4-findings` in `src/styles/v4-findings.css`.
- **Table grid.** The measured track list is `21 18 20 94 28 18 298 80 34 175 186 208 1fr`.
  - Header: 41 px with 12 px #78777c labels.
  - Rows: 50 px with full-width #ececef rules.
  - Columns: an 18 px checkbox, a 28 px monogram, and the amount right-aligned under its header.
  - Category chip: 208×40, with the sparkle, the verdict word and a trailing chevron in #6a6b70.
  - The 32 px round button sits in the last column.
- **Type.** Inter replaces DM Sans throughout.
  - Sizes were refit to Mercury's ink widths: body 15/−.021em, labels 14, meta 12, title 25/500/−.02em, strip figures 20/−.01em.
  - Tabular numbers come from Inter's tnum, so the digit-box emulation is gone. That also fixes the decimal point colliding with the last digit.
  - Row amounts keep 01's raised cents. The strip figures are flat, as in 01.
- **Toolbar.** This now uses Mercury's bordered chips:
  - A "To review · 8 ⌄" bookmark chip in the Saved views slot. It opens a menu of the six D2 tabs, with counts and keys 1–6.
  - A rule, then the Track ⌄ and Vendor ⌄ chips.
  - On the right: the group toggle as a bare icon tool (#8a8a8f, #1e1e2a when pressed), then "Run checks" in the Export all slot.
- **Summary strip.** Flagged for review, Payments to verify and Prevention sit in Net change / Money in / Money out. Mercury's trailing chevron is drawn.
- **Method column.** It holds the payment method with Mercury's method icon: a card or cheque icon for "Check 1047", a send icon for ACH.
- **Badges.** Risk uses the pink "Failed" badge. The status badge is grey and appears only on tabs that mix statuses.
- **Grouping.** It loads off, once per session. The toggle still works, and group rows have no tint.

## What couldn't be copied, and why
- **D2 tabs.** Mercury 01 has no tab row, so the tabs live inside the Saved views chip's menu.
- **Filters.** Mercury's Filters / Date / Keyword / Amount chips are replaced by Track and Vendor, which are the only filters Reclaim has. Sort and column-settings icons are left out because they would do nothing.
- **Prevention rows.** "Discount window missed" has no linked payment, so its Method cell is empty.
- **Logos.** Neutral monogram circles, with no third-party marks.

## Remaining differences
1. Eight findings against 13 transactions, so the page ends with white space above the footer.
2. Every row carries a filled AI chip. In 01, most selects are empty and one is AI-filled.
3. Inter is a stand-in for Mercury's own face, so ink widths are fitted, not identical. There is no green "Money in" because Reclaim has no positive inflow figure.
