# D9: Visual personality

Decided November 28, 2026. The founder's direction replaces the audit's proposed "ledger world" personality.

## Decision

**Ramp's format, Reclaim's current look, pushed further toward Ramp's restraint.**

- **Format:** Ramp's structure and layout patterns, as D3 and D4 decided.
- **Look:** Reclaim's existing identity stays:
  - the Reclaim green (#00fd74);
  - the Geist typeface;
  - the neutral near-white canvas and true-black dark mode;
  - the current logo.
- **More Ramp-inspired:** the same identity, used with Ramp's calm and density:
  - fewer colors on screen;
  - quieter tags;
  - denser tables with thin dividers and a totals row;
  - a short type scale;
  - plain writing;
  - shadows only on drawers and dialogs.

Nothing new is invented as a brand signature. The audit's "ledger world" and the reconciliation tick as a brand signature are not adopted.

## What "more Ramp-inspired" means in practice

| Today | After |
|---|---|
| Green on nearly everything: logo, chart lines, "possible recovery", evidence strength, toggles, current plan | Green is the brand accent for the logo, primary buttons and selection. Status uses neutral text plus amber for review and red for risk, each with an icon |
| Six-color accent picker (green, cyan, pink, orange, purple, mono) | One accent, Reclaim green. Light/dark mode and table density stay as user preferences |
| Pastel colored chips for every kind of finding | Quiet neutral tags, with color kept for what needs attention |
| 27 font sizes; Geist, Inter, Manrope and Newsreader all loaded | Geist only, numbers with even-width digits, about seven sizes, two weights |
| Two competing sets of design tokens | One set |

## Defaults set with this decision (can be revisited)

- **Green stays on primary buttons**, as today, but stops being used to mean status. "Returned" is shown with a check icon and the word, not by color alone.
- **The accent picker is removed.** Ramp offers no accent choice, and pink or purple undermine seriousness in a finance tool.
- **A small "matched" check** appears beside figures proven by a bank or accounting record, drawn in the current style. It's kept as a functional marker, not a brand signature, because the "Matched" figure (D2) needs some visible marker.

## Effects on other decisions

- **D3:** Reclaim's own identity is its current green, Geist and logo.
- **D7:** the AI marker is drawn in this style and never uses the "matched" check.
- **D4:** drawers and dialogs are the only shadowed elements.
- **Marketing:** the landing site already uses this green, so app and site stay consistent.
- **Accessibility:** no status is shown by color alone. Contrast is tested for every text color, which is easier with fewer colors.

## Implementation notes (for later)

- Keep the current `reclaim.css` palette and Geist. Delete the losing `workspace.css` token set, the unused Tailwind and shadcn tokens, the extra font packages and the five non-green accent palettes.
