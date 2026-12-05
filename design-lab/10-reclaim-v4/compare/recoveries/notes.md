# #/recoveries vs linear/02 + linear/04

Files: `v4.png` (1512×945 @1.2698, All tab, first row hovered), `v4-vendor-tab.png` (With vendor tab), `side-by-side.png` (against linear/04). Shot after Builder A's last `shell.css` change (09:47).

## Round 2 (after the independent review)
- **All tab** in Linear's "All issues" slot, first and default (`#/recoveries`), grouped by D2 status (Ready to request / With vendor / Partly returned bands with the status glyph). The D2 tabs after it still group by whose turn.
- **Inset canvas**: the list sits on Linear's grey frame (8 px margin, #f3f3f3) in a rounded 12 px canvas with a 1 px ring.
- **Right button cluster** restored: a working vendor filter (Linear filter icon, menu of vendors with a check, an indigo dot while filtered, Esc closes) and the display button that toggles grouping.
- Checked with Playwright: All shows 3 bands, ungroup removes them, filtering to Sierra leaves 1 row, "All vendors" restores 4.

## Copied
- Linear's 44 header row (team dot + crumb), 28 px view-tab pills (selected fill #f0f0f0), the layers icon after the tabs, ringed right-hand buttons with the indigo dot.
- Group bands 36 tall, #f3f3f3, inset 8, radius 6; rows 44 tall; id, status icon, title with "› parent" slot, bordered label chips with a colour dot, 18 px avatar, right-aligned date. Hover fill #f6f6f6 with Linear's checkbox.
- Status icons: Builder B's StatusGlyph, coloured only through scoped CSS.

## Reclaim content in Linear's slots
- Issue id = bill number; title = vendor › who acts next; chips = D2 status and amount; assignee = whose turn; date = last activity.

## Not copied, and why
- Priority glyph (Reclaim has none), the band "+", the multiselect bar and the chart/side-panel buttons (no Reclaim behaviour behind them).

## Remaining differences
- Only 4 recoveries, so the canvas is mostly empty next to Linear's long list.
- The canvas sits under Mercury's band and sidebar (Builder A's shell), not Linear's.
- Icons are hand-drawn; the status glyph is Reclaim's pie, not Linear's ring-with-pie.
