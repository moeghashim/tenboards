# v0.12 — Experience upgrade

Status: **done — merged as #91–#94 and released as [v0.12.0](https://github.com/moeghashim/tenboards/releases/tag/v0.12.0)**. Contract: PLAN.md Decisions log, "v0.12 experience upgrade" (2026-12-12).

Goal: tenboards stops looking like a well-made shadcn template and starts feeling like a product. Today every card carries the same weight, KPIs are bare numbers, dense charts read as noise, the header is only a breadcrumb, and mobile turns the first screen into four stacked tiles. v0.12 adds hierarchy, data that tells a story, a shell you can drive from the keyboard, a real mobile layout and considered motion. It stays in the PLAN §7 "Refined product UI" register: Operate mode, compact density, one accent.

| Task | Depends on | Contract |
| --- | --- | --- |
| 001 — Shell and command layer | main | [001](001-shell-command.md) |
| 002 — Data storytelling blocks | 001 | [002](002-data-storytelling.md) |
| 003 — Mobile-first responsive pass | 002 | [003](003-mobile.md) |
| 004 — States, feedback and motion | 003 | [004](004-states-motion.md) |

Branches: `feat/v0.12/NNN-slug`, stacked in this order with one PR per task. Each PR declares its base and layer compare URL. The reviewer merges bottom-up.

## Applies to every task

- **Start with a critique.** Before writing code, run the Impeccable skill: `impeccable context`, then a critique of the affected screens in light/dark × desktop/mobile. Record the findings you will act on in the PR's Decisions section. Read `reference/craft-floor.md` before UI edits.
- **Invariants.** AGENTS.md invariants hold: tokens only, `check:design` with no new exceptions, AA in light and dark, compact density floors (13px body, 12px metadata, 24px targets), SSR/first-render parity, reduced motion, and visible focus.
- **No regressions.** Every retained screen keeps its behavior and stays on the new system. `verify:page --all` passes with zero axe violations.
- **Block API stays backward compatible.** New props are optional and existing call sites compile unchanged. Update `/dashboard/kit`, `registry.json` output, `llms` sources, the `tenboards-build-ui` skill plus its `.claude` mirror, and generator templates whenever a block changes, so adopters get the new pattern by default.
- **Primitives.** You may edit `src/components/ui/` only where a task names it, and only in place with no API break.
- **Dependencies.** No new runtime dependencies, fonts or icon sets. Use CSS, the View Transitions API, Base UI, Recharts, `cmdk`, and the existing `ui/` primitives: toast, drawer, sheet, empty, skeleton, kbd and command. Anything else is escalated in dev/open-questions.md.
- **Docs.** Each PR updates DESIGN.md, README, CHANGELOG draft and milestone status.
- **Evidence.** Before/after screenshots at light/dark × desktop/mobile go to pr-assets only, plus an isolated `pr-NNN` preview.

Out of scope: new screens or routes, new data domains, auth/data-layer behavior, brand/preset changes, i18n/RTL, and landing-page (`/`) redesign.
