# Shell (every desktop page): notes

Reference: `01-reference-library/mercury/24-home-new-shell.jpg` (top 1920×1200, Mobbin band cropped). Full-width pages: `mercury/12-drawer-toast-merchant-blocked.jpg` (same shell, band across main). Palette: `mercury/41`. Toast: `mercury/12`. Floating Command button: `mercury/48` / `01`.

Viewport: **1512×945 at DPR 1.2698** (render 1920×1200, pixel-for-pixel with the crop). The Phase 4 notes and `08-lessons-learned` (SCALES.md) show Mercury 24 is 1.2698, not 1.333; the Phase 4 tokens are fitted at 1.2698. A 1440×900 @ 1.333 shot is also saved (`v4-1440x900-dpr1.333.png`) as asked, but it is not the comparison basis.

## Files
- `v4.png` — #/home top (shell on the centred Home layout); `side-by-side.png` vs Mercury 24.
- `v4-fullwidth-band.png`, `side-by-side-fullwidth-band.png` — the band on a full-width page vs Mercury 12 (page content there is another builder's).
- `v4-palette.png` (⌘K, typed "sierra"), `v4-toast.png`, `v4-ask-docked.png` (Ask open: Ask pill and floating button hide, circles keep the right edge), `v4-fullwidth-page.png`.
- `v4-1440x900-dpr1.333.png`.

## What was copied
- Phase 4 token block ported as-is into `src/styles/tokens.css` as `--m-*` (type, inks, surfaces, shell and page sizes, radii). V3 token names kept with Mercury values so other screens compile; Geist removed, Inter self-hosted (`public/fonts/inter.woff2`), accent = Mercury indigo.
- Sidebar 216 incl. edge, `#fafbfd`, `#f0eff1` edge; switcher 63 + 1 rule, 33 mark `#cbe3f4` radius 8; nav top 24, items 36 + 4 gap, pad 10, icon 17 + 17 gap, active `#f2f3f7` with indigo icon; grey group label (16 / 29 / 4). Counts sit right as in Mercury 48 ("Tasks 1").
- Band: 40 search well with ⌘ K keycaps, 178 outlined pill, 40 circles with the pink dot, teal avatar. Home: 969 column centred in main, no rule, band scrolls with the page (48). Other pages: Mercury 12 — search 646 at the 24 gutter, rule across main, band fixed.
- Page title 25/34 at 29 under the band; Mercury buttons (grey fill pill, indigo primary), keycaps, status chips (white + hairline, pink "Failed" style), circle avatars, raised cents on every amount, 48's chip tabs, 01's bordered filter buttons.
- Palette per 41 (800 wide, 48 input row, AI shortcut on the right, 44 rows, keycap footer); toast per 12 (dark 47 pill, centred low); floating Command button per 48 opening Ask.

## Measured result (img px at 1.2698, ref vs v4)
- Nav text rows: within 1 px on every row (131/132 … 602/602). Switcher rule y 80 / 80. Title ink rows 125–154 / 126–154.
- Home column: search 379.5 → 1348.5 CSS (Phase 4: 379.5, 969). Full-width band: search 240–886 CSS (Mercury 12: 240–886), avatar right 1488 (1487).
- Search icon / placeholder x after one fix: within ~1–2 img px.

## Not copied, and why
- Reference nav items, chevrons and the "Workflows" group: replaced by Reclaim's 7 destinations + "Workspace" (Ask Reclaim in 48's "Command" slot, Settings). No chevrons (Reclaim has no sub-menus).
- Eye (hide balances) circle → Settings gear (Mercury 01/41 put a gear in the band); no hide-amounts feature exists.
- "Move Money ⌄" → "Ask Reclaim /" with a keycap instead of the chevron (it opens a panel, not a menu).
- Company name "Copper Kettle Café" is longer than "Mobbin": switcher right padding 19 instead of 25, so the up/down chevron sits ~6 CSS px right of Mercury's.
- The data line ("QuickBooks · synced…") left the sidebar foot (Mercury has none); it is at the foot of Home.
- Palette filter-chip row (All / Pages / Transactions…) not built: the palette has no per-type filter.

## Remaining differences (honest)
- Glyph shapes: Inter is not Mercury's face; same ink widths, different letterforms (Phase 4's finding).
- Nav icons are redrawn equivalents mapped to new meanings (findings = list, recoveries = arrows, approvals = check circle, vendors = bank); shapes and weights differ slightly from Mercury's per icon.
- Dark mode values are approximate (from Mercury 17 by eye, not measured).
- The ⌘K palette and toast were built from 41 / 12 by eye at the same scale; no pixel round on them.

## Round 2 (after review: shell VERBATIM)
- **Floating Ask button never sits over content.** `src/v4/shell/Fab.tsx` samples nine points of its own box after every scroll, resize or DOM change. It steps aside (fades out, takes no clicks, drops out of the tab order) when any point lands on content: text, svg/img, or a surface with its own fill, border or shadow. Canvas-coloured wrappers do not count.
  - It is also hidden outright while a drawer or record side panel is open (`.app:has(.v4-drawer, .drawer, .v4-sp)`).
  - It is not shown on #/ask.
  - Page roots that scroll with main (`.page`, `.v4-ins`) end with a 103 px spacer, so it comes back once the last row scrolls clear.
  - The orchestrator's lift above Ramp's footer is kept.
  - Evidence: `fab-*.png`. Results: vendors/sierra hidden (it was over the reading box), payments with a panel open hidden, insights hidden at the top and visible at the end with the cards clear, findings visible below the last row, home visible.
- **Avatar initials:** #1d3a40 → #2f5459 (one tone lighter; the reference's darkest ink samples #264348).
- Re-shot: `v4.png`, `side-by-side.png`, `side-by-side-fullwidth-band.png` (on #/payments now), the palette, toast and dock states, and the 1440 shot.
- Trade-off: on long table pages the button is hidden until the list ends, where Mercury lets it float over rows. The band's "Ask Reclaim /" pill and the / key still open Ask.
