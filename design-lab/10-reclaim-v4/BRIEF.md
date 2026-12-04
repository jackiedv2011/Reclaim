# Reclaim V4: copy the references verbatim (brief for every builder)

2026-12-04. The founder's verdict on V3: it did not copy the references hard enough. Their words: "copy the references verbatim … mix of it all … i dont mind if its no longer the same … from there we can make it reclaim specific."

So V4 is a **verbatim copy** step. Each Reclaim screen takes on the look of its primary reference **exactly**: the layout, widths, row heights, type sizes and weights, colours, radii, borders, shadows, icons, chips, badges, cards, avatars, tabs, buttons and empty space. The screens may come from different products and need not match one another, and that is fine. Making it Reclaim's own comes later, not now.

## What changes and what stays

**Copy from the reference, overriding V3:**
- Every visual decision. The V3 rules (`06-design-principles/principles.md`, `amendments.md`, `tokens.css`) **do not apply** to V4: no ban on cards, badges, boxes or chips, no "green is only the button", no Geist, no fixed row heights. If the reference has a badge, a card, a coloured chip, a blue primary button or a KPI tile, so does V4.
- Fonts: use the free substitute that Phase 4 picked for that product (see `04-coded-recreations/<id>/notes.md`; Inter for Linear and Attio, the measured substitutes for Mercury, Ramp and Perplexity). Self-host the file inside `10-reclaim-v4/public/fonts/`.
- Accent colours: the reference's own, so Mercury's blue stays blue and Linear's indigo stays indigo.

**Keep from V3 (this is the product, not the style):**
- All the data in `src/data/` and every interaction: routes, triage keys, Undo, the proof checklist gate, send-with-undo, approvals, Ask's dock and so on. Don't change `src/store.ts`, `src/data/*`, `src/useTriage.ts`, `src/screens/recoveryStore.ts` or the `src/routes.tsx` logic.
- Reclaim's words and figures: the D2 tabs and tracks, statuses and the eight money figures. Put them **where the reference puts its equivalent**. Mercury's "Money in / Money out" slots carry Reclaim's figures, and Mercury's category chip carries the verdict word. If the reference shows a total and Reclaim must not add figures together, show the figures in the same slots without a sum.
- Brand: Reclaim's placeholder mark sits where the reference's logo sits. **No third-party logos or product names.** Use synthetic people only (Dana, Marco and the rest from `sample.ts`).

## Screen → reference (primary first; all paths under `01-reference-library/`)

| Route | Copy this | Phase 4 code to start from | Also look at |
|---|---|---|---|
| Shell on every desktop page | `mercury/24-home-new-shell.jpg` | `04-coded-recreations/mercury-24-home-shell/` | mercury/41 |
| `#/home` | `mercury/48-home-money-movement-top-spend.jpg` | mercury-24 (shell, type) | mercury/24 |
| `#/findings` | `mercury/01-transactions-table-banking-ai-category.jpg` | `mercury-01-table/` | linear/02 (group bands) |
| Finding drawer `#/findings?open=…`, `#/findings/:id` | `mercury/02-transactions-detail-drawer.jpg` | `mercury-02-drawer/` | mercury/03 |
| `#/payments` (+ its side panel) | `mercury/03-books-transactions-drawer.jpg` | mercury-01, mercury-02 | mercury/50 |
| `#/vendors` | `mercury/01` table system | mercury-01 | attio/11 |
| `#/vendors/:id` | `attio/34-person-record-overview-highlights-prev-next.jpg` | none (new) | attio/11 |
| `#/recoveries` | `linear/02`, `linear/04` (list with group bands) | linear-19 (type, Inter) | |
| `#/recoveries/:id` | `linear/19-project-overview-update-progress.jpg` | `linear-19-project/` | |
| `#/approvals`, `#/approve/:id` (phone too) | `ramp/39-ai-request-approver-recommendation.png` | `ramp-39-approval/` | ramp/55 |
| Ask docked panel (`/` on any page) | `attio/27-workflow-built-by-ask-attio.jpg` | `attio-27-ask-panel/` | |
| `#/ask` | `ai-products/perplexity/05-answer-inline-citations-sources-usage.jpg` | `perplexity-05-answer/` | linear/38 |
| `#/insights` | `mercury/25-insights-cashflow-ai-trends.jpg` plus `mercury/21-books-home-charts-shortcuts.jpg` | `mercury-25-insights/` | |
| `#/settings` | `linear/36-settings-team-ai-section-danger-zone.jpg` | `linear-36-settings/` | linear/25 |

Open the reference image and the Phase 4 `ref.png`/`render.png` and **look at them** before writing code. Port the Phase 4 token block (the custom properties at the top of its `index.html`) as-is; those values passed independent review. Measurement notes are in the Phase 4 `notes.md` and in `03-targeted-references/<nn>-*.md`.

When a Reclaim screen needs something the reference does not have (the proof comparison, the email draft, the decision bar), build it **in the reference's visual language**, with that product's components, type and spacing. Do not fall back to V3's styling.

## Rules for working in parallel

- **Only edit the files your brief lists.** Five builders share this folder, and anything outside your list belongs to someone else. To restyle a shared component on your screen, scope your CSS under your screen's root class (for example `.v4-findings .tag {…}`) in your own stylesheet. Never edit the shared component.
- Put new styles in your own files. You may create new files under `src/v4/<your-area>/` and `src/styles/v4-<your-area>.css`.
- Run your own dev server on your assigned port:
  `npx vite --config design-lab/10-reclaim-v4/vite.config.ts --port <port> --strictPort`
  Run it in the background and stop it when you finish.
- `npx tsc --noEmit -p design-lab/10-reclaim-v4` must be clean when you finish. If another builder's in-progress file breaks it, say so, but don't fix their file.
- Don't touch `07-reclaim-v3/`, the repo's `src/` or `server/`, `04-coded-recreations/` or `01-reference-library/`. Don't commit, and don't publish anything or put it in an Artifact: references and copies are internal only.

## Evidence (required; do not self-certify)

For each screen you own:
1. Screenshot it with Playwright (`C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright`) at the reference's CSS viewport and scale, as listed in `03-targeted-references/README.md` and Phase 4's `notes.md` (usually 1440×900 at DPR 1.333, Linear at 1512 wide and 1.2698, Ramp 39 at 1.6). Save it to `10-reclaim-v4/compare/<screen>/v4.png`.
2. Put it side by side with the reference: `py -3 design-lab/tools/sidebyside.py` (read its usage first), or write a small Pillow script if it doesn't fit. Save the result as `compare/<screen>/side-by-side.png`, then **look at it**.
3. Fix the largest differences first: sidebar and column widths, row pitch, type size, where the header sits, then colour, then detail. Do at least three rounds of look-and-fix. Where the content legitimately differs (Reclaim text instead of the reference's), the **structure** must still line up.
4. Write `compare/<screen>/notes.md` covering:
   - what was copied;
   - what couldn't be copied, and why;
   - the remaining differences, in your own honest words.

An independent reviewer will judge every side-by-side afterwards. Your notes give the evidence, not a verdict.
