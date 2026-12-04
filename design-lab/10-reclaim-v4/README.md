# Reclaim V4: the references, copied, then unified into one system

**2026-12-04, unify pass.** After the verbatim copy, the founder asked for "its own unified system first". What happened:
- `AUDIT.md`: the audit, measured on every element across 14 routes.
- `SYSTEM.md`: the system. Mercury is the base, with one set of tokens and components.
- `#/system`: a live style guide showing every token and component.

Each screen keeps the layout it copied.

| Across the whole app | Verbatim copy | Unified |
|---|---|---|
| Fonts | 7 | 2 (Inter, plus Mono for IDs) |
| Text colours | 66 | 9 |
| Corner radii | 15 | 5 |
| Type size/line/weight combinations | 73 | 18 |
| Button styles | about 15 | 5 |
| Routes passing the SYSTEM.md gate | 0 of 14 | 14 of 14 |

How it was done:
1. A foundation was built: `src/styles/system.css`, the primitives, one `Icon` set and `#/system`.
2. Four migrators moved the screens onto it.
3. An independent reviewer checked for one-product feel, layout fidelity, breakage, dark mode and the phone (`review/unified-review.md`).
4. A fix agent closed 27 of its 28 items (`audit/fixes/fixes.md`).
5. Final check:
   - the census passes on every app route;
   - 4 behaviour scripts pass 100 checks in total;
   - 17 routes plus the phone show no console errors;
   - tsc is clean.

The verbatim copy is kept in `snapshots/verbatim/`. The sections below describe the verbatim pass.

---

## The verbatim pass

2026-12-04. This is the step you asked for: each screen is copied from its reference as closely as possible, and mixed across products. Making it Reclaim's own comes next, and that is your call. V3 is untouched in `07-reclaim-v3/`, and nothing is committed.

## See it

```
npx vite --config design-lab/10-reclaim-v4/vite.config.ts
```

The server runs on port 5541; open `http://localhost:5541`. A copy is already running at `http://localhost:5543`, and `.claude/launch.json` has an entry named `reclaim-v4`. Every V3 behaviour still works: triage keys, Undo, the proof gate, send with undo, approvals, Ask (`/`) and search (⌘K).

## Each screen beside its reference

Each folder in `compare/` holds a `side-by-side.png` (reference on the left, V4 on the right) and a `notes.md`.

| Screen | Copies | Folder | Review verdict |
|---|---|---|---|
| App shell | Mercury 24 | `compare/shell/` | Verbatim |
| Home | Mercury 24 (top) and Mercury 48 (lower half) | `compare/home/` | Close, then fixed |
| Findings | Mercury 01 | `compare/findings/` | Close, then fixed |
| Finding drawer | Mercury 02 | `compare/drawer/` | Close, then fixed |
| Finding page | Mercury 34 (full window) | `compare/finding-page/` | Was not a copy; rebuilt |
| Payments and side panel | Mercury 03 | `compare/payments/` | Verbatim |
| Vendors | Mercury 01 table | `compare/vendors/` | Verbatim |
| Vendor page | Attio 34 | `compare/vendor-page/` | Close, then fixed |
| Recoveries | Linear 02 and 04 | `compare/recoveries/` | Close, then fixed |
| Recovery page | Linear 19 | `compare/recovery-page/` | Close, then fixed |
| Approvals (list and detail) | Ramp 29 and Ramp 39 | `compare/approvals/` | Close / verbatim, then fixed |
| Marco's phone approval | Ramp 39 | `compare/approve-phone/` | Verbatim, then a menu bug fixed |
| Docked Ask panel | Attio 27 | `compare/ask-panel/` | Verbatim |
| Ask page | Perplexity 05 | `compare/ask/` | Close, then fixed |
| Insights | Mercury 25 and 21 | `compare/insights/` | Close, then fixed |
| Settings | Linear 36 (its own frame, no app sidebar) | `compare/settings/` | Close, then fixed |

The verdicts come from two independent reviewers (`review/mercury-review.md`, `review/others-review.md`). The builders then fixed every item, and each re-shot its side-by-side. The final check ran 17 desktop routes plus the phone page: no console errors, a clean type check, and the floating Ask button never sits on content.

## Still different from the references

- **Fonts.** Each product's own typeface is proprietary, so free stand-ins are used: Inter for Mercury, Linear and Attio; Archivo for Ramp; Perplexity's measured stand-in for Perplexity. Sizes and widths are fitted, but the letter shapes are not identical.
- **One shell across products.** Mercury's sidebar and top band frame every page except Settings and the finding page. Linear, Ramp and Attio pages therefore sit about 63 px lower than in their references.
- **Controls with nothing behind them were left out.** Examples: Mercury's export and compare, Linear's multi-select bar, Attio's mic. They can be added back as dead buttons if you want the look regardless.
- **Thin sample data.** The data covers 10 vendors, 4 recoveries and 1 waiting approval, so some lists look emptier than the references' long lists. The Vendors list pages at 15 rows but shows 10. I didn't add five vendors, because that would change totals on Home and Insights.
- **No logos.** Reclaim's placeholder "C" mark sits where each product's logo was. No third-party logos are used.
- **Dark mode** was not re-checked for V4.

## Where the work is

- `BRIEF.md`: what "verbatim" meant for the builders.
- `compare/`: evidence for each screen.
- `review/`: the two independent reviews and their images.
- `src/`: the preview. New per-area code is in `src/v4/` and `src/styles/v4-*.css`.
