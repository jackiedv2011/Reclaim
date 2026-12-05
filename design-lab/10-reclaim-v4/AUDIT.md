# V4 audit: why the copied screens don't add up to one product

2026-12-04, by the orchestrator. Method: a computed-style census of every visible element on 14 routes at 1512×945 (script: scratchpad `orch/census.mjs`, raw data in `audit/census-before.json`), plus reading the side-by-sides. A verbatim copy of V4 is kept in `snapshots/verbatim/`.

## What the census found

| What | Found across 14 routes | One system would have |
|---|---|---|
| Font families | **7**: Inter, "E-Inter", "V4 Inter", "Inter Linear", Archivo (Ramp), "E-Geist" (Perplexity), "E-PlexMono". That is four separate registrations of Inter, plus two other faces | 1 face (+ 1 mono for IDs) |
| Body text size | 15 (shell, Findings), 14 (Payments, Vendors, Approvals), 13 (Linear screens, Settings), 16 (Ask) | one body size, plus one dense size |
| Line heights | 15, 16, 17, 18, 20, 21, 23, 24, 25, 26, 28 | 3 or 4 |
| Font weights | 380, 400, 450, 500, 600 | 400 and 500 |
| Text colours | about 25 distinct near-blacks and greys. Mercury's are cool (#2b2b31, #1f1e23), Linear's neutral (#5d5d5d, #1c1c1c), Ramp's and Perplexity's warm (#1a1919, #13120f) | 4 inks |
| Accent colours | Mercury indigo #4c6aee / #4f5bb3, Insights #4b65f5, Linear #5e6ad2, Ramp green #24863e, Attio green #1b9a59, Perplexity warm brown | 1 accent, plus green kept for money returned |
| Page backgrounds | white, #fbfcfe (Mercury tables), #f3f3f3 (Linear frame), #f3f1ef (Ramp band), #fdfbf9 (Perplexity) | white, plus one sunken grey |
| Border colours | cool #e3e4e7 / #ebebef, neutral #ebebeb / #efefef, warm #e1dfdb / #e9e9e7 | 2 lines |
| Corner radii | 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 16, 999, 50% | 4, 8, 12, pill, circle |
| Button types | about 15 distinct ones. Heights are 19, 24, 28, 30, 32, 38, 40 and 46. Corners range from square to pill. Primary buttons are indigo pills (Findings), indigo squares (Linear), green squares (Ramp), green outline (Approvals list), and blue text (Insights) | 1 primary, 1 secondary, 1 ghost, 1 danger, 1 icon |
| Row heights | 50 (Mercury tables), 36 (ledger), 44 (Linear list), 64 (approvals) | 3 named heights |
| Tabs | Mercury chip-menu (Findings), Linear pills (Recoveries, recovery page), Ramp underline (Approvals), Attio underline with counts (vendor page) | 1 tab style |
| Icon sets | 5 modules: `components/Icon`, `v4/findings/MIcon`, `v4/records/icons`, `v4/recoveries/icons`, `v4/ai/icons`. Each has its own stroke weight and size | 1 set |
| Avatars and monograms | Mercury pale squircle, Linear coloured circle, Ramp dark circle, Attio grey circle | 1 |

## What it looks like in use

- **Moving between pages changes the product.** Going from Findings to Recoveries swaps a cool 15 px Mercury page for a neutral 13 px Linear page set in a different Inter cut. Going on to Approvals switches to a warm Archivo page with a green square button, and Ask switches again to a warm Geist page.
- **"Primary" means a different thing on each page:** an indigo pill, an indigo square, a green square, a green outline, or blue text. Nobody can learn the product's main action from its look.
- **One status reads three ways.** "Waiting" is a grey chip with a clock icon on Approvals, an orange diamond on the recovery page, and a tinted pill on Home.
- **Frames compete.** Settings and the finding page use their reference's full-window frame. Every other page sits in Mercury's shell, and Linear's inset rounded canvas sits inside that shell on Recoveries, so there is a frame inside a frame.
- **Charts disagree.** Home's area chart is indigo, Insights' bars are bright blue, and the recovery-page step chart uses Linear's yellow and indigo.

## Decision: one spine

**Mercury becomes the system.** It already frames every page, and 8 of the 16 screens are Mercury copies. Mercury, Linear and Attio were the main influences named in the original brief, and Linear's and Attio's own visual language (neutral greys, Inter, pills, hairlines) is close to Mercury's. Ramp's warm Archivo and Perplexity's warm Geist are the outliers.

**Layouts stay; their styling changes.** Each screen keeps the structure it copied: Linear 19's main column and rail, Ramp 39's decision page, Attio 34's record page, Perplexity's answer column. They are drawn with one set of tokens and components. The full spec is in `SYSTEM.md`.
