# Foundation mapping (from the foundation builder, 2026-12-04)

## Button kinds
- `outline` maps to `secondary`, which is also the default. `text` maps to `ghost`.
- Old kinds keep their class (`btn ghost text`). This is because recoveries.css still targets `.ln .btn.text`. Remove those targets when you migrate.
- The `sm`, `xs` and `md` sizes stay as classes, but every button is 32 tall. `lg` is the 44 phone button.
- `IconButton` renders `btn icon ibtn`.

## Tags and avatars
- Tag tones: `info` maps to `neutral`, and there is a new `positive` tone.
- `Monogram` renders `avatar mono`. `Avatar` is the new name.

## New components
- `Chip`, `Tabs` (pill tabs; not the same as PageTitle's `Tabs`), `Card`, `Fields`, `Avatar`.
- Sub-classes: `.card-title`, `.card-label`, `.panel-head`, `.panel-title`, `.panel-body`, `.email-body`, `.email-acts`, `.status-line`.
- Type utilities: `.t-label` … `.t-figure`, `.t-mono`, `.w-medium`, `.num`, `.ink-1` … `.ink-4`.

## Icons
`src/components/Icon.tsx` has 91 drawings, and every old name still resolves. The full alias list is printed on `#/system`.

**The same old name means different things in different modules. Check these before you switch an import:**
- MIcon `up`/`down` are arrows (`arrowU`/`arrowD`), and MIcon `chev` is `chevD`.
- In records, `up`/`down` are chevrons (`chevU`/`chevD`).
- In `ai/icons`, `up`/`down` are `thumbUp`/`thumbDown`.

**Renames:**
- MIcon `send` (ACH) → `transfer`, but Icon/ai `send` → `arrowU`.
- `ask` → `prompt`, but MIcon `ask` → `help`.
- `findings`/`rows` → `list`.
- `recoveries`/`retry` → `swap`.
- `approvals` and Ramp `status` → `checkCircle`.
- `vendors` → `bank`, `payments` → `card`, `insights` → `chart`, `settings` → `gear`.

**Merges:**
- `lens` → `search`, `tray` → `inbox`, `bill` → `form`, `display` → `sliders`, `dots` → `more`.
- `bubble`/`comment` → `chat`, `user` → `person`, `spark`/`star6` → `sparkle`.

**Adapters:** MIcon, RI, LI and I keep their names, props and old classes (`.mf-i .mfi-*`, `.ri`, `.li`, `.ei`), so screen CSS still sizes them. Switch screens to `Icon` directly and delete the adapter's per-screen sizing. MIcon crops six tight icons (chevrons, arrows, x); this is marked `shortcut:`.

## Legacy guards
The end of `system.css` has guards where screens use `.card` (Ask, the Ask panel, Insights), `.panel` (the Ask panel) and `.email` (the recovery page) for their own things. Once your screen no longer needs a guard, **tell the orchestrator. Do not edit system.css yourself.**

## Shell changes already made
- The toast is a white floating panel.
- The workspace mark uses the accent tint, and the band avatar uses `--fill`.
- Home's gradient footer is `--sunken`, and Home's figures use `--t-figure`.
- Shell tabs and filter chips are system pills.
