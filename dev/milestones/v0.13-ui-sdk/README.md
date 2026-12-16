# v0.13 — UI SDK migration

Status: **done — merged as #97–#99 and released as [v0.13.0](https://github.com/moeghashim/tenboards/releases/tag/v0.13.0)**. Contract: PLAN.md Decisions log, "v0.13 UI SDK migration" (2026-12-16).

Goal: move every tenboards primitive from Base UI to [UI SDK](https://github.com/vercel-labs/ui) (`@ui-sdk/react` + `@ui-sdk/core`, maintained by shadcn) so that **pulling a new UI SDK release is a mechanical, reviewable sync, never a merge of hand edits**. UI SDK is in beta and ships often, so upstream fidelity is the main requirement. Feature parity comes second, and there is no redesign.

| Task | Depends on | Contract |
| --- | --- | --- |
| 001 — Overlay and sync tooling (still on Base UI) | main | [001](001-overlay-sync.md) |
| 002 — Switch to UI SDK and migrate call sites | 001 | [002](002-ui-sdk-switch.md) |
| 003 — Parity sweep, docs, skills, registry, generators | 002 | [003](003-parity-docs.md) |

Branches: `feat/v0.13/NNN-slug`, stacked in this order, one PR per task. Each PR declares its base and its layer compare URL. The reviewer merges bottom-up. `main` stays green after every layer: no layer may leave a mixed Base UI / UI SDK state on main.

## The upstream-fidelity rule (applies to every task)

1. **`src/components/ui/` is generated output.** Every file there is exactly what the pinned shadcn CLI writes for the pinned style and tenboards' `components.json`. Nobody hand-edits it, ever. That includes agents, adopters following AGENTS.md, and future milestones.
2. **`ui-sdk.lock.json`** (repo root) records:
   - the shadcn CLI version;
   - the style;
   - the exact `@ui-sdk/react` / `@ui-sdk/core` versions (dependencies are pinned exactly, no `^`);
   - the generated component list;
   - a SHA-256 for every generated file.
3. **`npm run check:ui-upstream`** is offline, deterministic and part of `npm run check`. It fails when:
   - any `ui/` file's hash differs from the lock;
   - a file in `ui/` is not in the lock;
   - a locked file is missing.

   Its failure message points to the overlay/wrapper rule below.
4. **`npm run ui:sync [-- --version <x>]`** is the only way `ui/` changes. It:
   - resolves the target `@ui-sdk/*` version (default: latest on npm) and a shadcn CLI version (default: latest);
   - generates every locked component into a temporary project that mirrors tenboards' `components.json`, then copies the results into `ui/`;
   - installs exact versions and rewrites the lock;
   - prints a summary of changed files, added/removed components, and new or removed dependencies, with links to the upstream releases between the old and new versions.

   It never edits files outside `ui/`, the lock, `package.json` and `package-lock.json`.
5. **Customisations live outside `ui/`:**
   - **Styling** goes in `src/styles/ui-overrides.css`, imported from `styles.css`. Target stable hooks only: `data-slot`, `data-variant`, `data-size`, ARIA/state attributes. Use tokens only, with no new `check:design` exceptions.
   - **Behaviour or markup additions** go in `src/components/ui-ext/<name>.tsx` wrappers that compose the generated component. An example is the FieldError alert icon. Call sites import the wrapper.
   - Never copy a generated file in order to fork it.
6. **Upstream bugs** are fixed in the overlay or a wrapper, with a comment linking an upstream issue (open one when none exists). The workaround is removed once a sync picks up the fix.

## Applies to every task

- **Invariants.** AGENTS.md invariants hold:
  - tokens only and `check:design` with no new exceptions;
  - AA contrast in light and dark;
  - compact density floors: 13px body, 12px metadata, 24px targets;
  - SSR/first-render parity with no hydration warnings;
  - reduced motion and visible focus.
  - Generated `"use client"` pragmas inside `ui/` are allowed (TanStack Start ignores them). Checks that forbid them must exempt `ui/` only.
- **Parity, not redesign.** Before 001 starts, capture the baseline screenshots from `main` at v0.12.1:
  - every catalog route plus `/dashboard/kit`;
  - light/dark × desktop (1280) / mobile (360).

  Every later visual difference must be either within the noise or listed and justified in the PR. Behaviour must match too: keyboard paths, focus return, dismissal, typeahead and the toasts.
- **Block API stays backward compatible.** `@/components/blocks` props and exports keep compiling unchanged for adopters.
- **Dependencies.** Add `@ui-sdk/react` and `@ui-sdk/core`, pinned exactly. Remove `@base-ui/react` by the end of 002, along with any dependency only the old primitives needed. Any other new runtime dependency must be one the generator itself requires, and must be listed in the PR.
- **Evidence.** Before/after screenshots go to pr-assets only, plus an isolated `pr-NNN` preview (`npm run preview:deploy -- --preview-alias pr-NNN`). Never run `npm run deploy`.
- **Docs.** Each PR updates README, the CHANGELOG `Unreleased` section and the milestone status. Do not edit PLAN.md.
- **Checks per PR.** Run `npm run build`, `npm run check`, `npm run typecheck`, `npm run verify:page -- --all` (zero axe violations), and the assistant suites that render primitives (`assistant:test`, `assistant:canvas`).

Out of scope: visual redesign, new screens or blocks, RTL/Arabic (task 001 records whether `rtl: true` is safe for later), the landing page, and data or auth changes.
