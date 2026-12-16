# 002 — Switch to UI SDK and migrate call sites

Status: merged (#98). Branch: `feat/v0.13/002-ui-sdk-switch`. Base: `feat/v0.13/001-overlay-sync`.

Read first: the README in this folder, `spike.md` from 001, the UI SDK docs (https://ui-sdk.dev/docs) and the repo's `skills/` and `AGENTS.md` (https://github.com/vercel-labs/ui).

## Work

- Switch `components.json` to `ui-sdk-nova`, using the `rtl` value 001 recommended. Run `npm run ui:sync` at the latest `@ui-sdk/*` release, with exact pins. Commit the generated `ui/` untouched.
- Migrate every consumer:
  - `src/components/blocks/`, route `-components/`, the app shell and sidebar, the command palette, FilterSelect, toasts and the drawer/sheet;
  - the assistant OpenUI registry and renderers;
  - `scripts/templates/`;
  - any test or screenshot script that relies on Base UI DOM or roles (e.g. `scripts/screenshot-system.ts`).
- Re-target overlay selectors to the runtime slots from the spike. Where UI SDK names a part differently, update the overlay and the CSS. Never edit `ui/` to restore an old name.
- Remove `@base-ui/react` and every dependency only the old primitives used. `grep -r "@base-ui" src scripts` must return nothing.
- Keep every block export and prop stable for adopters.

## Acceptance criteria

- [x] `check:ui-upstream` passes against `ui-sdk-nova` with `@ui-sdk/*` pinned exactly, and `@base-ui/react` is gone from `package.json` and the lockfile.
- [x] Visual parity with the v0.12.1 baseline on every catalog route and the kit at light/dark × desktop/mobile. Every difference is listed with a reason.
- [x] Keyboard parity for each interactive primitive:
  - menus, select, combobox, command palette, dialog/sheet/drawer, tabs, toast, tooltip, popover, the date picker/calendar and the sidebar;
  - for each one: open, navigate, select, dismiss and focus return.

  Each item is checked and listed in the PR.
- [x] No hydration warnings, zero axe violations in `verify:page --all`, and the assistant suites pass.
- [x] The `/dashboard/default` client JS grows by at most 10% over the baseline, or the PR explains why.
- [x] build, check and typecheck pass. Docs are updated.
