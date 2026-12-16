# v0.14 — Bold colour presets

Status: **done — merged as #106 and released as [v0.14.0](https://github.com/moeghashim/tenboards/releases/tag/v0.14.0)**. Contract: PLAN.md Decisions log, "v0.14 bold colour presets" (2026-12-16).

Goal: the app looks **crisp and light with one bold brand colour and rich chart colours**. Layout, spacing, radius, components and fonts (Geist / Geist Mono) stay exactly as they are; only colour tokens change.

| Task | Depends on | Contract |
| --- | --- | --- |
| 001 — Colour tokens, presets and chart palettes | main | [001](001-colour-presets.md) |

Branch: `feat/v0.14/001-colour-presets`, one PR against `main`.

## Why

The user rejected four full redesigns (Atelier, Signal, Folio, Riso): wrong colours and too much change. A test that only swapped colour tokens on the live site was approved. Today's default is a dark navy primary with a grey second chart series, which reads as dull.

## Applies to the task

- **Only colour changes.** No layout, spacing, size, radius, font or markup changes. A pixel diff against the live site may show colour differences everywhere, but element positions must not move: compare an edge map (e.g. sharp greyscale + Sobel/threshold) or the bounding boxes of `[data-slot]` elements between live and the PR build for every catalog route at 1440 light. Report any route where a box moves >1px.
- **Invariants.** AGENTS.md holds. No raw colour literals in page or block code: colours live in the token CSS and generated files. `check:design` passes without new exceptions. `src/components/ui/` is never hand-edited (`check:ui-upstream`).
- **Brand colour still wins.** `npm run brand -- <color>` / `brand.color` keep working as in v0.11: a set brand replaces the primary in both modes and hides the theme picker. Update the generator's default (`scripts/brand/default.css`, `scripts/brand*.ts`) and regenerate `src/styles/brand.css` and the `themePresets` block in `src/lib/preferences/theme.ts` with the generator, never by hand. Update `brand-test` expectations.
- **Old preferences degrade safely.** A stored `graphite`, `iris` or `pine` preset (cookie, localStorage or account preference) renders the default with no hydration warning and no console error.
- **Verify on a production build** (`npm run build` + `npx vite preview`), never only the dev server.
- **Checks.** `npm run build`, `npm run check`, `npm run typecheck`, `npm run verify:page -- --all` pass.
- **Docs.** README (theme section and screenshots text), DESIGN.md token tables, CHANGELOG `Unreleased`, this README's status and `dev/milestones.json`. Do not edit PLAN.md. Never run `npm run deploy`.
