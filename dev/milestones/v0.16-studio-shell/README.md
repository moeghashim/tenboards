# v0.16 — Studio theme and a calmer app shell

Status: **done — merged as #115 and #116 and released as [v0.16.0](https://github.com/moeghashim/tenboards/releases/tag/v0.16.0)**. Contract: PLAN.md Decisions log, "v0.16 Studio theme and shell" (2026-12-28).

Goal: add a fourth colour preset, **Studio** (warm neutrals, indigo accent), and give the app shell a flatter, denser structure for every theme. The sidebar runs edge to edge, search moves to the top bar, sections get small uppercase labels, the footer holds Help, Settings and the account, and the top bar gains notifications and a "+ New" menu. Page content does not change.

The user approved a working prototype (screenshots of real tenboards pages) on 2026-12-28. The prototype is a guide to the look, not code to copy. It hard-coded counts, used dead buttons and arbitrary sizes, all of which these contracts forbid.

| Task | Depends on | Contract |
| --- | --- | --- |
| 001: Studio colour preset | main | [001](001-studio-preset.md) |
| 002: App shell structure (all themes) | 001 | [002](002-shell.md) |

Branches: `feat/v0.16/NNN-slug`, stacked in this order, one PR per task. Each PR declares its base.

## Applies to every task

- **Tokens only.** Use named semantic tokens and the spacing and type scales. No raw colour literals or arbitrary sizes in components; preset CSS files may hold hex values, as `violet.css` does. `check:design` passes without new exceptions. Never hand-edit `src/components/ui/`: styling goes in `src/styles/ui-overrides.css` or the shell CSS, behaviour in `src/components/ui-ext/` or the shell components.
- **Density and accessibility** follow AGENTS.md: body text ≥13px, metadata and section labels ≥12px, targets ≥24px, visible focus, reduced motion respected. Counts carry an accessible label (for example "4 unread"), and colour alone never carries meaning.
- **SSR parity.** No hydration warnings. Counts and menus render the same on the server and on the first client render.
- **Honest UI.** Every control does something real. A number shown is a number read from data. If a feature has no data source, leave it out rather than fake it.
- **Verify on a production build** (`npm run build` + `npx vite preview`, which listens on `localhost`). Run `npm run build`, `npm run check`, `npm run typecheck` and `npm run verify:page -- --all`. Run `node scripts/check-contrast.ts --base-url <preview> --presets default,violet,emerald,studio` (plain `node`, not `tsx`).
- **PR evidence.** Screenshots go on the `pr-assets` branch under `v016/`, linked by raw URL. Report an axe result and a keyboard walkthrough where the task asks for one.
- **Docs.** Update README, DESIGN.md, CHANGELOG `Unreleased`, this README's status and `dev/milestones.json`. Do not edit PLAN.md. Never run `npm run deploy`.
