# v0.15 — RecordTable: spreadsheet-style editing on Users and Products

Status: **done — merged as #108, #109 and #111 and released as [v0.15.0](https://github.com/moeghashim/tenboards/releases/tag/v0.15.0)**. Contract: PLAN.md Decisions log, "v0.15 RecordTable" (2026-12-16).

Goal: add a second table block, `RecordTable`, adapted from the MIT-licensed Signalt record table ([Codehagen/Table](https://github.com/Codehagen/Table), commit `12a5846`), and use it on **Users** and **Products**. The existing `DataTable` block and the other pages that use it stay unchanged.

| Task | Depends on | Contract |
| --- | --- | --- |
| 001 — RecordTable block, themed as tenboards, plus kit example | main | [001](001-record-table-block.md) |
| 002 — Users page on RecordTable with guarded edits | 001 | [002](002-users.md) |
| 003 — Products page on RecordTable with guarded edits | 002 | [003](003-products.md) |

Branches: `feat/v0.15/NNN-slug`, stacked in this order, one PR per task. Each PR declares its base.

## What we take and what we skip

Take the `registry/record-table/` component only: inline editing, per-column filters, sorting, column drag/hide with a pinned first column, drag-to-select, totals row, right-click row menu, cell save status, row virtualization in a real `<table role="grid">`, keyboard and screen-reader support.

Skip everything Signalt-specific: enrichment columns and runs, waterfall sources, credits, CRM sync, the "Ask" assistant, the Signalt shell, showcase data, Neon install counter and email sign-up.

## Applies to every task

- **Upstream traceability.** The adapted source lives in `src/components/record-table/` with an `UPSTREAM.md` recording the source repo, commit `12a5846`, the MIT licence notice, and a list of every local change (theme tokens, font, icons, anything else). Keep file names and structure close to upstream so later upstream changes can be diffed in. Inside this folder only, direct imports from `@ui-sdk/react/*` are allowed (as upstream does); everywhere else the existing rules hold.
- **Themed as tenboards.** No own palette and no Inter: every colour in `record-table.css` maps to tenboards semantic tokens (`--surface`, `--border`, `--text`, `--text-muted`, `--primary`, `--accent`, `--chart-*`, status tokens, `--ring`), so Cobalt, Violet, Emerald, a custom `brand.color` and dark mode all apply. The font is the app font (Geist / the font picker). Icons are `lucide-react`; remove the Hugeicons dependency. No raw colour literals; `check:design` passes without new exceptions. Remove the `--surface`/`--border`/`--text` re-declarations on `.rec-root`, which would shadow the app's tokens.
- **Density and accessibility** follow AGENTS.md: body/table text ≥13px, metadata ≥12px, targets ≥24px, visible focus, reduced motion respected (`useChartMotion`-style guard for any animation, including the saved check mark). Colour alone never carries meaning (tags keep their text).
- **SSR parity.** The table must server-render the first rows (or a matching skeleton) with no hydration warnings; virtualization measurements start after hydration.
- **Writes are guarded and honest.** Every write is a `createServerFn({ method: "POST" })` with a zod validator that calls `requireSession()` itself. Demo mode (no database): the server validates and returns the saved row; the change lives in client state for the session and resets on reload — never write to module-level server arrays (Worker isolates are shared). Database mode: update the real table. Any failure (validation, auth, database) reverts the cell, shows the cell error state and a toast with the reason; never silently keep or drop an edit.
- **Verify on a production build** (`npm run build` + `npx vite preview`, which listens on `localhost`). Checks: `npm run build`, `npm run check`, `npm run typecheck`, `npm run verify:page -- --all`. Pixel diff against the live site ≤0.5% per route for every route this task does not intentionally change.
- **PR evidence.** Screenshots (light + dark, desktop 1440 and mobile 390, Cobalt plus one other theme) on the `pr-assets` branch under `v015/`, linked by raw URL; a keyboard walkthrough (arrow keys move the active cell, Enter edits, Escape cancels, Tab/Shift+Tab, Shift+F10 opens the row menu); an axe result; the client JS added to the affected route (encoded KB), confirming RecordTable code is not loaded on other routes.
- **Docs.** README, DESIGN.md (blocks), CHANGELOG `Unreleased`, this README's status and `dev/milestones.json`; the tenboards-build-ui skill and `/dashboard/kit` gain RecordTable guidance (when to use RecordTable vs DataTable). Do not edit PLAN.md. Never run `npm run deploy`.
