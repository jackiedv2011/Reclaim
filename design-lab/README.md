# Reclaim design lab

The permanent source of truth for Reclaim's visual design and craftsmanship. Everything learned about how excellent software is designed, and how Reclaim applies it, lives here. Nothing important should exist only in a conversation.

**A fresh session starts here:** read this file, then `AGENT-BRIEF.md`, then `00-reclaim-context.md`, then the folder for the phase you are working on. `STATUS.md` says where the work stands.

## Folders

| Folder | What it contains | Consult it when |
|---|---|---|
| `AGENT-BRIEF.md` | Rules every agent follows: file naming, index formats, measurement notation, tools, legal limits | Before doing any work here |
| `00-reclaim-context.md` | What Reclaim is, the 12 product decisions, the V2 mockups, the sample data | Before designing anything for Reclaim |
| `STATUS.md` | Phase-by-phase progress, open problems, next steps | At the start of every session |
| `01-reference-library/` | Real screenshots of excellent products, one folder per product, each with an `index.md` of sources, sizes and notes | Looking for how a real product solved something |
| `02-design-studies/` | Deep, measured studies of why the references work: type, spacing, color, components, interaction, taste, and the V2 critique | Making any visual decision |
| `03-targeted-references/` | The reference map: the best source screens for each Reclaim experience | Starting a specific Reclaim screen |
| `04-coded-recreations/` | Internal, high-fidelity code recreations of selected reference screens | Needing implementation-quality patterns |
| `05-fidelity-validation/` | Side-by-side comparisons, difference maps, SSIM scores and quality reports for each recreation | Checking whether a recreation (or V3 screen) is really right |
| `06-design-principles/` | The distilled, actionable rules and the V3 design tokens | Writing UI code for Reclaim |
| `07-reclaim-v3/` | The V3 design and its working preview | Working on V3 |
| `08-lessons-learned/` | Mistakes, corrections and techniques discovered along the way | Before repeating any phase |
| `tools/` | Scripts for capturing, measuring and comparing screenshots | Measuring or validating |

## Rules

- Screenshots are saved locally. A URL alone is not a reference.
- Every claim about a reference says whether it is **measured** (from pixels, method stated) or **estimated**.
- No agent marks its own work successful without visual evidence saved here.
- Recreations in `04-coded-recreations/` are internal design exercises. They are never published, deployed or shipped. They use synthetic data, free fonts and no third-party logos.
- V2 (`docs/redesign-audit/mockups/v2-quiet/`) and the production app stay untouched.
- When you learn something new, add it to the right study or to `08-lessons-learned/`.
