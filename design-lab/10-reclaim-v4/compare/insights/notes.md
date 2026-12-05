# #/insights vs mercury/25 (+ mercury/21) (builder E)

Evidence: `v4.png` (1512×949 at 1.2698), `v4-full.png` (the whole page, lower cards included), `side-by-side.png`. Taken after builder A's `shell.css` change.

## Copied
- The token block from `04-coded-recreations/mercury-25-insights` (Inter at Mercury's sizes and tracking, title 24/32, figures 29/38 and 21/29, reading 15/24 at 380, inks, `#e8f1f5` chip, card lines, page padding 24 / 25). It is scoped under `.v4-ins`.
- The title row. Mercury's "Share feedback" chip carries "QuickBooks Online · synced 6:00 AM".
- The timeline brush runs full-bleed across the page with a bottom rule. The covered months (Jan–Nov) sit in the indigo box with the filled label pill "Jan 1 - Nov 27", and "2026" is above Jan.
- The three figures use Mercury's columns (378 / 301), with dotted-underline labels, bold "$" and the first figure larger. They carry Sierra's November reading: $22,790.00 paid, $6,040.00 without the two flagged items, and the $7,255.25 Jan–Oct average. They sit side by side and are never added up.
- The trends column is 422 wide, with ↗ / ✳ marks, 15/500 headings and 15/24 sentences. The record chip uses Mercury's grey inline chip. The disclaimer slot carries Reclaim's "Written by Reclaim from 1,284 payments…" line.
- The chart uses Mercury 25's dot grid, indigo gradient bars with a 1.6 top rule and the line-with-dots through the tops. November's two flagged parts are in Mercury's money-out pink, and each one links to its case.
- The lower section has the rule and Mercury 25's bordered r13 cards. Inside are Mercury 21's card contents: title with ↗, a label, a big figure and a sub-line (price creep), and name / value / % rows with thin bars (discount capture, paid to vendors).
- Kept: Mark reviewed with Undo for each insight and for the reading, and the reviewed group.

## Not copied, and why
- Mercury's search row, because the V4 shell band stands there.
- Saved views / Filters / date / "All Cashflow" / Compare / settings toolbar, the Month select, the chart-type switch, Export and the open settings menu. Insights has no such controls, so they would be dead.
- The command FAB, because builder A's shell now draws one globally (it opens Ask). Mine was removed to avoid two.
- Mercury 21's keyboard-shortcut popover, because no shortcuts belong on this page.

## Remaining differences (honest)
- With no toolbar row, the brush, figures and trends sit about 65 px higher than in the reference.
- Seven insights instead of three make the trends column much taller than the chart, so the right side has empty space below the chart that Mercury does not have.
- Mercury's chart is net (bars above and below zero with an area fill). Reclaim's is payments only, all above zero, with 11 narrower bars instead of 7. The shape reads differently even though the components are the same.

## Fix round 1 (review/mercury-review.md §8)
- Trends: three show, then "View all 7 ›" expands in place ("Show fewer" collapses).
- Toolbar row added: a vendor chip and a date chip (Jan 1 – Nov 27, Jun 1 – Nov 27, Sep 1 – Nov 27). Both filter the sample data: the figures, chart, brush and trends follow the vendor, and the date range sets the brush, the averages and the chart's months. The Month/Quarter select sits beside the figures and regroups the chart.
- Brush selection is narrowed to the chosen range on a 24-month timeline (2025 | 2026). The default covers 11 of 24 months, about half, as in 25. The "2026" label sits above the selection box, not on it.
- Trend actions (link, Mark reviewed) show on hover or focus only. The extra chart caption is removed.
- These supersede "Not copied" item 2 and remaining differences 1 and 2 above.

### Remaining differences after round 1
- Compare to, the settings icon, Export and the chart-type switch are still omitted, because there is nothing behind them.
- The chart is payments only, not net: all bars sit above zero, with no money-in series.
- The shell's ">_" FAB is builder A's and overlaps the lower cards until it moves.
