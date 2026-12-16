# 002 — First load: server time, request count, on-demand fonts

Base: `feat/v0.13.1/001-navigation`. Branch: `feat/v0.13.1/002-first-load`.

## Scope

1. **Server time.** Profile SSR of `/dashboard/default` on the Worker (TTFB ~600 ms warm). Find what the root/dashboard/page loaders and SSR rendering spend time on (serial awaits, dynamic `import()` chains, fixture generation). Parallelise independent awaits (e.g. the dashboard layout loader awaits layout, accounts and navigation one after another) and remove avoidable work. Report the breakdown in the PR.
2. **Request count.** 127 requests on first load, many tiny chunks (individual lucide icons, tiny utils). Configure Rollup/Vite `output.manualChunks` (or `advancedChunks`) to group small shared modules (icons, date-fns, `@ui-sdk/*`, router internals) into a few vendor chunks without pulling route-specific heavy code (Recharts, FullCalendar, OpenUI) into the entry. Target **≤60 requests** for `/dashboard/default`, JS transferred not larger than baseline.
3. **Fonts.** Only the active font loads at startup. Fonts offered by the font picker (`src/lib/fonts/registry.ts`, layout controls) load when the picker opens or a font is chosen, never on page load. Check the `/mail` standalone screen and the Mail iframe: they currently request ~17 Google Fonts stylesheets — fix it at the source. The saved user font must still apply without a flash on reload (keep `theme-boot`).
4. Do not change cache headers in ways that break deploy invalidation of hashed assets.

## Acceptance

- `/dashboard/default` first load on the `pr-NNN` preview: TTFB and network-idle improved vs baseline (report median of 5 cold-cache runs), ≤60 requests, JS bytes ≤ baseline.
- `/mail` and `/dashboard/mail` request only the active font family.
- Picking a font in layout controls still applies it; reload keeps it with no flash.
- No hydration warnings; `verify:page --all` passes; pixel diff per README.
