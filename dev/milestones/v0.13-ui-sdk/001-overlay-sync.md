# 001 — Overlay and sync tooling (still on Base UI)

Status: merged (#97). Branch: `feat/v0.13/001-overlay-sync`. Base: main.

Read first:
- the README in this folder;
- `components.json`, `src/components/ui/`, `src/styles/styles.css` (the control recipe, data-slot rules and FilterSelect);
- DESIGN.md Components/Control recipe;
- `scripts/check-design.ts`, `scripts/registry-build.ts`;
- `docs/upstream-AGENTS.md`.

Why first: today 12 `ui/` files carry small local edits. These include:
- `control-recipe` / `control-primary` classes on input, textarea, select, native-select and button;
- check indicators moved to the left (`pl-8` / `left-2`) in the dropdown-menu, context-menu, select and combobox items;
- the FieldError alert icon;
- button outline/ghost variants;
- the `item` slot list;
- a `scroll-area` import.

Moving them out while still on Base UI proves the overlay approach with zero primitive churn. 002 then becomes a pure regeneration.

## 1. Lock, check and sync tooling

- `scripts/ui-sync.ts` → `npm run ui:sync`, and `scripts/check-ui-upstream.ts` → `npm run check:ui-upstream`. Add the check to `npm run check`. Behaviour follows README rules 2–4.
- The generator runs in an OS temp directory, never inside the repo. It copies tenboards' `components.json` (aliases, style, `iconLibrary`, `rtl`) so the output matches what tenboards would get from `shadcn add -o`.
- In this task the lock records the current `base-nova` style and `@base-ui/react`. The tooling must take the style and packages from the lock, so 002 only changes data.
- `direction.tsx` has no upstream counterpart under the ui-sdk style. Do one of the following:
  - move it to `src/components/ui-ext/` if it's still used;
  - delete it if unused.

  Either way, `ui/` ends up with generated files only.
- Unit-test the check (a tampered file, an extra file, a missing file) with `node:test`. The script must also work without network.

## 2. Overlay and wrappers

- Create `src/styles/ui-overrides.css` and `src/components/ui-ext/`. Port every local edit listed above so the rendered result is unchanged.
- Then regenerate `ui/` to stock `base-nova` with `npm run ui:sync -- --version <current @base-ui/react>`. `check:ui-upstream` must pass.
- Prefer CSS. Use a wrapper only for markup changes (the FieldError icon). Update call sites to import the wrapper.

## 3. UI SDK spike (no product change)

In a scratch project outside the repo, generate the `ui-sdk-nova` style. Then record in `dev/milestones/v0.13-ui-sdk/spike.md`:
- **Runtime `data-slot` inventory.** Render every component and list the `data-slot` values it emits in the DOM. Compare that with every slot our CSS, blocks and tests target. Generated source alone is not enough: UI SDK applies slots at runtime.
- **API differences per component** that will affect call sites: `render` prop vs `asChild`, Select/Combobox item APIs, Menu/Toast/Drawer/Sidebar, controlled-state prop names.
- **SSR/hydration** behaviour in TanStack Start.
- **Client bundle delta** for `/dashboard/default`.
- **`rtl: true`:** whether it changes LTR rendering. Recommend a value for 002.

## Acceptance criteria

- [x] `ui/` is byte-identical to the generated `base-nova` output and `check:ui-upstream` passes. Hand-editing any `ui/` file makes `npm run check` fail with a message that points to the overlay/wrapper rule.
- [x] `ui:sync` regenerates idempotently: a second run produces no diff.
- [x] Screenshots of every catalog route and the kit at light/dark × desktop/mobile match the v0.12.1 baseline.
- [x] `spike.md` covers slots, API differences, SSR, bundle and RTL, with a go/no-go list for 002.
- [x] build, check, typecheck, `verify:page --all` and the assistant suites pass. Docs are updated.
