# #/settings vs linear/36 (builder E)

Evidence: `v4.png` (`#/settings?tab=ai`, 1512×945 at 1.2698), `side-by-side.png`. Taken after builder A's `shell.css` change.

## Copied
- The token block from `04-coded-recreations/linear-36-settings` (Inter 13/16, frame `#f3f3f3`, canvas `#fcfcfc` r12 with a ring, 640 column centred in the canvas, sections 48 apart, heading 15/24/500, explanation 13/24, group white with a `#f0f0f0` border, r10 and a 1–2 px shadow). It is scoped under `.v4-set`.
- Rows are at least 62 high (14 / 16 padding) with rules inset 16. Each row has a 32 icon tile in `#eee` (r7), a 13/20/450 title and a 12/16 `#555` description.
- Right side, in Linear's variants:
  - value with a scaled chevron, for "Change…" actions;
  - the select pill (30 high, white with a ring), for proof tiers and Theme;
  - the text button "Sync now..." / "Connect...", Linear's "Leave team..." style;
  - plain value text, for fixed rows such as "Always a person".
- Linear's settings nav is on the frame: 28 px rows, 1 px apart, a 6 px selected pill, and small group headings. It holds the seven tabs.
- The canvas has the "‹ Settings" crumb in a 48 band, and the page title comes from linear/24 (24 / 500).
- Switches use linear/24's pill switch in Linear indigo.
- Kept: changes collect until Save, which now sits in an indigo floating bar with Discard. Undo restores only what that save changed. Tiers below the floor are disabled options. `?plan=free` works as before, including the paid-only note and "See plans". Appearance applies at once through `theme.ts`, which is unchanged.

## Not copied, and why
- Linear's own app chrome (Back to app, the status bar with the trial pill and "Ask Linear"), because the V4 Mercury shell stands around the page.
- The Danger zone, because Reclaim has no destructive team actions. "Always a person" rows use plain values instead.

## Remaining differences (honest)
- Two sidebars side by side (the shell's 216, then Linear's 244 settings nav). The canvas is therefore narrower than Linear's, though the 640 column still fits centred, and the Mercury band sits above the grey frame.
- Row icons are chosen per topic (shield, spark, bell, …), so the AI tab shows the same spark tile on every row. Linear varies the icon on every row.
- The page shows its top (title and first section), while the reference is scrolled to the end. The group order and spacing match, but no single row lines up with the reference.

## Orchestrator follow-up (2026-12-04)
Settings now hides the app sidebar and band, as Linear 36 does, and the settings nav gains "Back to app" (`.app.chromeless` in shell.css, `bare` in App.tsx). New evidence: `v4-chromeless.png`, `side-by-side-chromeless.png`. This supersedes difference 1 (two sidebars) above.

## Fix round 2 (review/others-review.md)
- The canvas scrolls by itself and ends 36 px above the bottom, with radius 12 on all four corners.
- Linear's bottom status strip (36 tall) is added: "?" help at the left (toast) and "Ask Reclaim" at the right, which opens the Ask panel (checked: it docks at the right).
- The nav group headings have 12 px above them. The old `.sgrp + .grp` rule never matched, so this also fixes it.
- Each AI-tab row has its own icon: paperclip (Attach replies), form (Pre-fill), bell (reminders), pencil (drafts), tag (Suggest a status), eye (Second look).
- "Back to app" and the hidden shell (the orchestrator's change) are kept.
- This supersedes remaining difference 2 above.

### Remaining differences after round 2
- The page shows its top, while the reference is scrolled to the Danger zone. Reclaim has no Danger zone.
- The status strip has no trial pill, because Reclaim has none.
- Row icons outside the AI tab are still chosen per topic, so other tabs repeat some tiles.
