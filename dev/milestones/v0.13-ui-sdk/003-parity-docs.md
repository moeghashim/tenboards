# 003 — Parity sweep, docs, skills, registry, generators

Status: merged (#99). Branch: `feat/v0.13/003-parity-docs`. Base: `feat/v0.13/002-ui-sdk-switch`.

## Work

- **Sweep.** Fix any parity, axe or keyboard issues left from 002, in the overlay or a wrapper only. Re-run the full screenshot matrix and attach the final comparison.
- **Docs.** Replace Base UI with UI SDK in:
  - AGENTS.md (stack line and the `ui/` map entry, plus the rule "never edit `src/components/ui/`; customise in `src/styles/ui-overrides.css` or `src/components/ui-ext/`");
  - DESIGN.md;
  - `docs/upstream-AGENTS.md`, `docs/reference.md`;
  - `scripts/llms.ts` sources;
  - README.
- **Maintainer guide.** dev/MAINTAINERS.md gets a "UI SDK upstream sync" section covering:
  - the fidelity rule;
  - how to run `ui:sync`;
  - how to review a sync PR (the changed-file summary, release notes, screenshot matrix and keyboard list);
  - how to record or remove an upstream workaround;
  - the weekly scheduled check, which proposes and never merges.
- **Skills, registry, templates.**
  - `tenboards-build-ui` skill and its `.claude` mirror: inspect `ui-ext` wrappers and overlay hooks, never fork `ui/`.
  - `registry.json` / `public/r` rebuilt.
  - Generator templates produce code that uses the wrappers.
- **Kit.** `/dashboard/kit` shows the primitives on UI SDK, with no behaviour regressions.

## Acceptance criteria

- [x] No `Base UI` / `@base-ui` references remain except in CHANGELOG history.
- [x] `check:skills`, `check:registry`, `check:llms`, build, check, typecheck, `verify:page --all` and the assistant suites pass.
- [x] A dry-run sync PR flow is documented, and proven with `npm run ui:sync -- --version <current>`, which produces no diff.
- [x] The final screenshot matrix and keyboard checklist are attached. CHANGELOG `Unreleased` describes the migration and the adopter impact (anyone who hand-edited `ui/` must move those edits into the overlay).
