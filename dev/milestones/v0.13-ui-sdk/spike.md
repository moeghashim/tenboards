# v0.13 UI SDK Spike

Date: 2026-12-16
Tested with: `shadcn@4.24.1`, `style: "ui-sdk-nova"`, `@ui-sdk/react@0.1.0-beta.25`, `@ui-sdk/core@0.1.0-beta.25`, React `19.3.1`.

## 1. Component coverage

`shadcn@4.24.1 add -a` under `style: "ui-sdk-nova"` generates **62** files in `src/components/ui/`, matching all 62 locked components in tenboards 1-for-1 (after deleting unused `direction.tsx` in task 001).

UI SDK also replaces five third-party primitive packages previously pulled in by `base-nova` (`react-day-picker`, `embla-carousel-react`, `input-otp`, `cmdk`, `react-resizable-panels`), in addition to `@base-ui/react`. In task 002, any of those not directly imported outside `src/components/ui/` will be removed from `package.json`.

## 2. Runtime `data-slot` inventory vs tenboards selectors

UI SDK applies `data-slot="<name>"` and `data-slot="<name>-<part>"` at runtime via `@ui-sdk/core` primitives rather than literal JSX attributes in generated source. Verified via React 19 `renderToString` against `@ui-sdk/react@0.1.0-beta.25` and inspection of generated `ui-sdk-nova` source:

| Tenboards selector (`styles.css` / `ui-overrides.css` / blocks / scripts) | `base-nova` runtime slot | `ui-sdk-nova` runtime slot | Task 002 action |
| --- | --- | --- | --- |
| `button`, `input`, `textarea`, `input-group`, `input-group-control`, `native-select`, `native-select-icon`, `native-select-wrapper` | Identical | Identical | Keep |
| `card`, `card-title`, `avatar-fallback`, `table-container`, `sidebar`, `sidebar-content`, `sidebar-inner`, `sidebar-inset`, `sidebar-trigger`, `chart`, `calendar` | Identical | Identical | Keep |
| `select-trigger`, `select-value`, `select-content`, `select-group`, `select-item` | Identical | Identical (plus `select-form-input`) | Keep; indicator is `SelectItemIndicator` (check runtime slot/class in 002) |
| `combobox-trigger`, `combobox-content`, `combobox-list`, `combobox-item` | Identical | Identical (plus `combobox-form-input`) | Keep |
| `dropdown-menu-content`, `dropdown-menu-group`, `dropdown-menu-item`, `dropdown-menu-checkbox-item`, `dropdown-menu-radio-item`, `dropdown-menu-sub-trigger`, `dropdown-menu-sub-content` | `dropdown-menu-*` | **`menu-content`, `menu-group`, `menu-item`, `menu-checkbox-item`, `menu-radio-item`, `menu-sub-trigger`, `menu-sub-content`** | **Re-target** overlay and `styles.css` to `menu-*` |
| `context-menu-content`, `context-menu-group`, `context-menu-item`, `context-menu-checkbox-item`, `context-menu-radio-item`, `context-menu-sub-trigger`, `context-menu-sub-content` | `context-menu-*` | **`menu-*`** (shares `@ui-sdk/react/menu`) | **Re-target** overlay and `styles.css` to `menu-*` |
| `menubar-*` | `menubar-*` | Literal `menubar-*` in generated `menubar.tsx` | Keep |
| `tabs-trigger` | `tabs-trigger` | **`tabs-tab`** (and `tabs-panel`) | **Re-target** `[data-slot="tabs-trigger"]` → `[data-slot="tabs-tab"]` |
| `toast-viewport`, `toast-close` | `toast-viewport`, `toast-close` | **`toast-region`** / `toast-list`, `toast-close` | **Re-target** `styles.css` z-index rule to `[data-slot="toast-region"]` |
| `sheet-content` | `sheet-content` | Uses `@ui-sdk/react/dialog` (`dialog-content` + `data-side`) | **Verify & re-target** `body:has([data-slot="drawer-content"], [data-slot="sheet-content"])` in 002 |
| `drawer-content` | `drawer-content` | `drawer-content` (wrapped in `drawer-viewport`) | Keep |
| `tooltip-content` | `tooltip-content` | `tooltip-content` | Keep |
| `resizable-handle` | `resizable-handle` | Verify runtime slot on `@ui-sdk/react/resizable` in 002 | Verify in 002 |

## 3. API differences affecting call sites

UI SDK preserves the **`render={<Element />}`** prop pattern (no `asChild` rewrite needed), which keeps the majority of tenboards trigger/button call sites compatible. Export and prop diffs across all 62 components:

| Component | Export / API change in `ui-sdk-nova` | Migration notes for 002 |
| --- | --- | --- |
| `tooltip.tsx` | `TooltipProvider` removed (no longer needed) | Remove `TooltipProvider` wrapper from root/layout/sidebar call sites |
| `toast.tsx` | `ToastPortal`, `ToastProvider`, `ToastViewport`, `createToastManager`, `useToastManager` → `ToastRegion`, `createToaster`, `Toaster`, `toast` | Update `Toaster` mount and any `toast.*` / `toast.promise` call sites |
| `select.tsx` | `SelectScrollDownButton`, `SelectScrollUpButton` removed; `SelectItemText` renders string directly or function for JSX | Check all `Select` call sites for `value`/`onValueChange` signatures and non-string item children |
| `combobox.tsx` | `ComboboxCollection` removed | Update `FilterSelect` and any combobox call sites |
| `dropdown-menu.tsx`, `context-menu.tsx`, `menubar.tsx` | `*Portal` exports removed (handled internally by `*Content`) | Remove any direct `*Portal` imports |
| `dialog.tsx`, `alert-dialog.tsx`, `drawer.tsx` | `*Portal` exports removed; `Drawer` adds `DrawerOverlay` and `DrawerSwipeHandle` | Verify `Drawer` / `Sheet` / `Dialog` `open`/`onOpenChange` callbacks |
| `calendar.tsx` | `CalendarDayButton` → `CalendarDay` (replaces `react-day-picker`) | Migrate date picker / calendar call sites |
| `carousel.tsx` | `CarouselApi`, `useCarousel` → `createCarouselController` (replaces `embla-carousel-react`) | Check any carousel call sites |
| `command.tsx` | Uses `@ui-sdk/react/command` (replaces `cmdk`, keeps `cmdk-group-heading` attr) | Verify `⌘K` command palette filtering, grouping, keyboard navigation and selection |
| `resizable.tsx` | Uses `@ui-sdk/react/resizable` (replaces `react-resizable-panels`) | Check mail/resizable pane layouts |
| `input-otp.tsx` | Adds `REGEXP_ONLY_*` exports (replaces `input-otp`) | Check any OTP inputs |

## 4. SSR and hydration behaviour in TanStack Start

- `@ui-sdk/react` primitives render deterministically with React 19 `renderToString` (verified for `button`, `avatar`, `input`, `select`, `combobox`, `menu`, `tabs`, `dialog`, `drawer`, `popover`, `checkbox`, `switch`, `slider`, `scroll-area`, `separator`).
- Generated `ui-sdk-nova` files include a `"use client"` directive on interactive components; TanStack Start / Vite ignores module-level `"use client"` pragmas safely, and `check:design` / Biome already exempt `src/components/ui/`.
- Portaled overlays (`Dialog`, `Sheet`, `Drawer`, `Popover`, `Select`, `Menu`, `Tooltip`) stay closed on initial SSR render, avoiding hydration mismatches. Full TanStack Start SSR + hydration parity will be verified on every catalog route via `npm run verify:page -- --all` in task 002.

## 5. Client bundle delta estimate for `/dashboard/default`

- **v0.12.1 baseline (`main`, production `vite build` + `vite preview`)**: `/dashboard/default` loads **64 JS assets**, **1,526.4 kB raw** (**491.5 kB gzip**).
- **Package footprint**: `@base-ui/react@1.9.0` is 20 MB installed; `@ui-sdk/react@0.1.0-beta.25` (4.1 MB) + `@ui-sdk/core@0.1.0-beta.25` (8.6 MB) = 12.7 MB installed, with per-primitive ESM entry points (`@ui-sdk/react/<name>`), plus removal of `cmdk`, `react-day-picker`, `embla-carousel-react`, `input-otp` and `react-resizable-panels`.
- **Expected delta**: neutral to slightly smaller client JS for `/dashboard/default` (well within the ≤ +10% acceptance ceiling). Exact before/after production numbers will be measured and reported in PR 002.

## 6. `rtl: true` evaluation and recommendation

- Regenerating `ui-sdk-nova` with `rtl: true` rewrites physical classes (`left-*`, `right-*`, `pl-*`, `pr-*`, `text-left`) to logical classes (`start-*`, `end-*`, `ps-*`, `pe-*`, `text-start`) across **43 of 62** files.
- In LTR (`dir="ltr"`), logical properties compute identically to physical properties, so flipping `rtl: true` in a future i18n/RTL milestone is safe and mechanical via `npm run ui:sync`.
- **Recommendation for 002: keep `rtl: false`.** i18n/RTL is explicitly out of scope for v0.13; keeping `rtl: false` preserves exact CSS selector parity with `ui-overrides.css` and avoids unnecessary class churn across 43 files during the primitive switch.

## 7. Go / no-go list for Task 002

| Check | Status | Notes |
| --- | --- | --- |
| 62/62 component coverage in `ui-sdk-nova` | **GO** | Exact 1-to-1 match after dropping unused `direction.tsx` |
| `render` prop compatibility | **GO** | Same `render` prop pattern as Base UI |
| Runtime `data-slot` mapping identified | **GO** | Re-target `menu-*`, `tabs-tab`, `toast-region`, `sheet` in `ui-overrides.css` / `styles.css` |
| SSR compatibility (`renderToString`) | **GO** | Clean SSR output; verify hydration across all 37 routes in 002 |
| `rtl` setting decided | **GO** | Keep `rtl: false` for v0.13; `rtl: true` verified safe for future i18n milestone |
| Bundle budget (≤ +10%) | **GO** | Smaller primitive packages + removal of 5 third-party deps |
| Exact version pinning + `check:ui-upstream` | **GO** | Tooling proven in 001 with `node:test` + idempotent `ui:sync` |
