# Reclaim V3 working preview (Phase 6b)

An interactive, front-end-only prototype of the V3 direction, using synthetic data. It is separate from production: nothing here imports from `src/` or `server/`, and nothing in `src/`, `server/` or the V2 mockups changes.

## Run

```
npx vite --config design-lab/07-reclaim-v3/vite.config.ts
```

It serves on port 5540. `.claude/launch.json` has an entry named `reclaim-v3`.

## Architecture (all builders follow this)

- `vite.config.ts`: `root` is this folder, `@vitejs/plugin-react`, `server.port 5540`, `css.postcss: {}`. The empty postcss setting stops the repo's Tailwind config from applying. The config adds no dependencies; it only uses React, Vite and the React plugin already installed at the repo root.
- `index.html` → `src/main.tsx` → `src/App.tsx`.
- **Styles:** `src/styles/tokens.css` is a copy of `06-design-principles/tokens.css`, which stays the source of truth. Re-copy it if that file changes; never edit the copy. Components use plain CSS files under `src/styles/` with token variables only: no Tailwind, no CSS-in-JS, no new px literals (add a token to `06` instead and record why).
- **Fonts:** Geist is self-hosted from `06-design-principles/fonts/` (copied into `public/fonts/`).
- **Routing:** hash routes, with no router dependency: `#/home`, `#/findings`, `#/findings/:id` (full page), `#/recoveries`, `#/recoveries/:id`, `#/approvals`, `#/approve/:id` (phone page), `#/payments`, `#/vendors`, `#/vendors/:id`, `#/insights`, `#/ask` (full AI workspace), `#/settings`.
- **Data:** `src/data/sample.ts` is the single source for every name, amount, date and status, taken from `00-reclaim-context.md`. Every screen reads from it, so numbers agree across screens. AI text (verdicts, readings, answers, drafts) also lives there, as pre-written synthetic content. No network calls.
- **State:** React state in `App.tsx` (finding statuses, undo stack, the docked Ask panel open or closed). Triage actions change the data in memory so the counts update everywhere.
- **Components:** `src/components/`. One component per spec in `06-design-principles/components.md`, named the same.
- **Icons:** `lucide-react` is already installed. Use it at 16 px with a 1.5 stroke, or hand-drawn SVG where the specs say so.
- **Interactions that must work:**
  - Triage keys (J/K to move, C to confirm, I for needs info, D to dismiss), auto-advance and undo.
  - The drawer opens over the list and expands to a full page.
  - Esc closes things, ⌘K opens search.
  - The `/` key opens the docked Ask Reclaim panel.
  - The vendor quick-preview panel versus the full profile.
  - Send with a 30-second undo.

## Verification

Each builder screenshots every screen it owns with `node tools/shoot.mjs http://localhost:5540/#/<route> <out> 1440 900 2` (phone page: 390 844 3) into `07-reclaim-v3/screens/`, opens each image and fixes problems before reporting. Phase 7 reviewers judge independently.

## Phase 7 review fixes (2026-12-04)

Fixes for `09-phase7-review/review/v3-review.md` (B1–B2, M1–M6, m1–m18). Checks are in `verify/`: `before/` and `after/` logs from the reviewer's scripts run on port 5547, plus `verify/interact.mjs` (the reviewer's script with the proof ticked before C) and `verify/approvals.mjs` (every approval path, and a finding confirmed in the session).

- **One live source.** `App.tsx` builds the recovery list from triage statuses plus `screens/recoveryStore.ts` (`liveRecoveries`); Home, Recoveries, Approvals, the sidebar, ⌘K and the D2 figures all read `store.recoveries`. A recoverable finding confirmed in the session becomes recovery `r-<finding id>` at Ready to request, with a request Reclaim drafts from its proof.
- **Sending.** Approve and Send set `sendAt`; the store commits to With vendor (or marks the follow-up sent) when 30 s pass, even if the page or toast is gone. Undo inside the window cancels the timer and the change.
- **Sidebar Recoveries count** = recoveries waiting on you (Dana), across every tab; the Recoveries page sub-line says the same number.
- **Dark mode:** System / Light / Dark in Settings → Appearance (`src/theme.ts`).
- **Geist Mono (m10)** is self-hosted from `06-design-principles/fonts/geist-mono.woff2` (OFL; copied by the orchestrator from `Projects/software dev/narrow/assets/fonts/`). Verified offline in the re-review.

## Re-review fix pass (2026-12-04)

Fixes for `09-phase7-review/re-review/re-review.md` (N1, N2, n1 by the orchestrator; m9, m11, n2–n10 here). The re-review's scripts are copied to `verify/rr/` (pointed at port 5549, evidence written to `verify/rr/evidence/`); `m3b.mjs` and `edge3.mjs` there report a button that the fix removed instead of timing out on it. `verify/rr/fixes.mjs` checks this pass. Logs: `verify/rr/logs/` (`*.before-fix.log` = orchestrator's changes only).

- An approved request inside its send window, or waiting for the next business morning, is grouped "Approved, not sent yet" (not Waiting on Marco, not With vendors). A closed recovery is grouped Closed and is no one's turn.
- After Marco rejects, Dana can redraft the request (it reopens as a draft she can edit and send to Marco again) or close it as Closed (nothing returned).
- **Known limitation (n9):** Ask's answers are pre-written snapshots, stamped with when they were asked ("Today, 8:40 AM"). "What is waiting on someone else?" and "What did we get back in 2026?" do not change after Dana or Marco act in the session. Making them live means generating two answer formats (workspace and docked panel) from the recovery store; left for the build.

### Founder questions recorded by the fixes

- **Q2. Needs info and the D2 figures.** D2 is silent. The preview reads it closest to D2's words: Flagged for review ("no one has reviewed yet") leaves a Needs info finding out; Payments to verify and Prevention ("open") keep it in. So the $9,950.00 unusual amount is in no figure while it waits for its invoice. Production's legacy fallback in `src/intelligence/recoveryVisibility.ts` counts `needs_info` as flagged, so the two disagree until this is settled. The context file's $12,653.00 also needs restating: by track it is $2,703.00.
- **Q7. Recording a finding before its proof is complete.** Should Dana be able to record a finding (confirmed, proof pending) before its D5 tier is complete? The preview says no: Confirm stays disabled until the tier is complete, and no new status was invented. A yes needs a D2 status for "confirmed, proof pending".
- **Q8. Dark canvas.** D9 says "true-black dark mode"; the preview keeps `#0e100f`. True black (`#000000`) or `#0e100f`, and does dark ship at launch?
- m19 ("matched" for CM-1182) and m20 (the Home stage line) are unchanged, as the review's Q5 and Q4.
