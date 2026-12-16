# v0.13.1 — Performance pass

Status: **done — merged as #102–#103 and released as [v0.13.1](https://github.com/moeghashim/tenboards/releases/tag/v0.13.1)**. Contract: PLAN.md Decisions log, "v0.13.1 performance pass" (2026-12-16).

Goal: page transitions and first load get faster with **no visual or behaviour change**.

| Task | Depends on | Contract |
| --- | --- | --- |
| 001 — Navigation: intent preload, loader cache, cached auth check | main | [001](001-navigation.md) |
| 002 — First load: server time, request count, on-demand fonts | 001 | [002](002-first-load.md) |

Branches: `feat/v0.13.1/NNN-slug`, stacked in this order, one PR per task. Each PR declares its base.

## Baseline (live site, v0.13.0, 2026-12-16, desktop Chromium, warm Worker)

| Measure | Value |
| --- | --- |
| First client visit to a dashboard (`/dashboard/crm`, `/dashboard/default`) | 425–560 ms to content |
| Repeat client visit | ~45 ms |
| Calls per navigation | `getAuthState` (dashboard `beforeLoad`), then the page loader's server fn — serial |
| Route code | lazy chunks fetched only after click (100–200 ms) |
| First load `/dashboard/default` | TTFB ~600 ms, DOMContentLoaded ~0.8 s, network idle ~2.1 s, 127 requests, 543 KB JS transferred |

"To content" = from the click until the URL matches and no `[data-slot="skeleton"]` remains.

## Applies to every task

- **No visual change.** Pixel diff against the live site ≤0.5% per route (catalog routes + `/dashboard/kit`, light/dark desktop 1440 + light mobile 390), measured on a **production build** (`npm run build` + `npx vite preview`), never the dev server.
- **Invariants.** AGENTS.md holds: SSR/first-render parity with no hydration warnings; every app-data server function still calls `requireSession()` itself; reduced motion still disables view transitions; no `use client` outside `src/components/ui/`.
- **`src/components/ui/` is never hand-edited** (`check:ui-upstream`).
- **Measure, don't guess.** Each PR body has a before/after table using the baseline's definitions, measured against the PR's `pr-NNN` preview (`npm run preview:deploy -- --preview-alias pr-NNN`) and against the live site. State the method (script, runs, median). Never run `npm run deploy`.
- **Checks.** `npm run build`, `npm run check`, `npm run typecheck`, `npm run verify:page -- --all` pass.
- **Docs.** README, CHANGELOG `Unreleased`, this README's status and `dev/milestones.json`. Do not edit PLAN.md.
