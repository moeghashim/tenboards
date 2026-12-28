# tenboards

An agent-first, MIT-licensed dashboard template built with TanStack Start, React 19, TypeScript, Tailwind CSS v4 and shadcn/ui on UI SDK (`@ui-sdk/react` + `@ui-sdk/core`).

Point Codex or Claude Code at a clone and ask for a dashboard or page. Agents get an adopter guide, Agent Skills, page generators and public blocks, so the on-system path is the shortest one. `npm run check` and `npm run verify:page` fail on off-system UI.

**[Project homepage](https://tenboards.mohanadgh.workers.dev/)** · **[Live demo](https://tenboards.mohanadgh.workers.dev/dashboard/default)** · [Blocks kit](https://tenboards.mohanadgh.workers.dev/dashboard/kit) · [llms.txt](https://tenboards.mohanadgh.workers.dev/llms.txt) · [Changelog](CHANGELOG.md)

![Default revenue dashboard, light theme](docs/screenshots/default-light.png)

| | |
| --- | --- |
| ![Default dashboard, dark theme](docs/screenshots/default-dark.png) | ![Workspace Home with tasks and deadlines](docs/screenshots/home-light.png) |
| ![Blocks kit with live examples and install commands](docs/screenshots/kit-light.png) | ![AI Assistant, dark theme](docs/screenshots/assistant-dark.png) |

v0.10.1 refines controls with one accessible field/outline recipe, clearable filters, searchable role options, quieter toolbars and aligned filter rows. Active filters keep their value and clear button inside one tinted control; menu search uses a borderless icon row. See the kit’s Controls example.

Open quick search with ⌘K or Ctrl+K to find pages, workspace records and actions. Press ? for keyboard shortcuts or [ to toggle navigation.

Dashboard metrics now support sparklines, comparisons and goals. Switch Customer Activity between day, week and month, or open its report for original values.

On phones, use the bottom bar for Home, Projects, Search, Assistant and Menu. Filter sheets stage changes until Apply. Remove an active chip to clear one filter.

The kit includes loading, empty and retry examples. Dashboard navigation respects reduced motion, and demo-only actions report their limits in a toast. Search shipments by ID, cargo or location and infrastructure by project, organization or domain. Clear filters restores the full list. Workspace breadcrumbs follow the primary sidebar links. Below 640px, metrics pair up and an unpaired last card fills the row.

## Build with an agent

Start a fresh Codex or Claude Code session in your clone and ask, for example, “add a Sales dashboard with revenue KPIs and a top-products table” or “add a Vendors page listing vendors”.

- **[AGENTS.md](AGENTS.md)** gives the stack, file map, build loop and invariants. Claude Code imports it through `CLAUDE.md`.
- **Agent Skills:** [tenboards-build-ui](.agents/skills/tenboards-build-ui/SKILL.md) covers generators, blocks and page verification. [tenboards-connect-data](.agents/skills/tenboards-connect-data/SKILL.md) covers typed reads, migrations, seeds and demo/database parity. Codex discovers `.agents/skills/`; Claude Code discovers the symlinks in `.claude/skills/`.
- **Generators:** `npm run new:dashboard sales` or `npm run new:page vendors` scaffold a route, navigation entry, guarded loader, typed reads and fixtures.
- **Blocks:** import `PageHeader`, `DashboardCard`, `StatCard`, `DataTable`, `RecordTable`, `DashboardChart` and friends from `@/components/blocks`. Every block has a live example at `/dashboard/kit`.
- **Guardrails:** `npm run check` fails on raw colors, arbitrary sizes and look-alike cards. `npm run verify:page -- /dashboard/<slug>` captures light/dark × desktop/mobile and fails on axe violations and console or hydration errors. All 37 catalog routes pass.
- **Outside this repo:** agents can read `/llms.txt` and `/llms-full.txt`. Other shadcn projects can install blocks with `npx shadcn add https://YOUR-HOST/r/stat-card.json`. Installing a block also applies the tenboards theme globally, so review the CSS changes.

Generated database reads are illustrative stubs. Use the data skill and `npm run data:parity` before claiming a real database integration.

## Quick start

Use Node 22+ and npm. No environment variables or database are required.

```sh
git clone https://github.com/moeghashim/tenboards.git
cd tenboards
OPENUI_TELEMETRY_DISABLED=1 DO_NOT_TRACK=1 npm install
npm run dev
```

Open <http://localhost:3000/> for the homepage or <http://localhost:3000/dashboard/default> for the demo. Keep OpenUI install telemetry disabled as shown.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server on port 3000 |
| `npm run build` / `npm run preview` | Production build; preview the compiled Worker locally |
| `npm run check` | Biome, design guardrails, skills, registry, llms and UI upstream lock |
| `npm run typecheck` | TypeScript |
| `npm run ui:sync` / `npm run check:ui-upstream` | Regenerate `src/components/ui/` from shadcn CLI and verify its hash lock |
| `npm run verify:page -- <route>` / `-- --all` | Four-state screenshots, axe and runtime checks |
| `npm run new:dashboard <slug>` / `new:page <slug>` | Scaffold a page |
| `npm run registry:build` / `npm run llms:build` | Regenerate registry JSON and LLM docs |
| `npm run db:generate` / `db:migrate` / `db:seed` / `data:parity` | Optional Postgres workflow |

See the [full command list](docs/reference.md#commands).

## What's included

- **Ten dashboards:** Default, CRM, Finance, Analytics, Productivity, E-commerce, Academy, Logistics, Infrastructure and Patient Monitoring.
- **Workspace:** Home, Projects (Overview, Board, List, Timeline and Files), an AI Assistant, Mail, Chat, Invoice, Products, Users, Roles, Profile, auth pages and system states.
- **Design system:** compact tokens in [DESIGN.md](DESIGN.md), light/dark themes, four presets (Cobalt, Violet, Emerald and Studio), an edge-to-edge app shell with top-bar search/notifications/"+ New", joined KPI strips, a ⌘K palette and layout settings.
- **Generative dashboards (v0.10):** send **Show sample blocks** in recorded mode to see public cards, a read-only table and line/bar/area charts in a responsive grid. Send **Show revenue dashboard** for guarded fixture-backed data with no keys. Snapshot captions and observation timestamps use readable UTC labels; monthly and reporting-period categories retain their domain meaning. The full-width canvas supports model-free refresh and targeted replace/add edits with stable panels. Five audited series, available range and all segment only; state clears when you leave. Try **Show analytics dashboard**, **Show finance dashboard**, then choose a panel and **Make this a bar chart**; see [Assistant documentation](docs/assistant.md).
- **Optional integrations:** [Postgres data layer](docs/data-layer.md) with Drizzle, [Better Auth](docs/auth.md), [AI Assistant providers](docs/assistant.md) and [Cloudflare Workers deployment](docs/deploy.md).

The live site is a zero-config demo with sample data and auth off. Adopters connect and verify their own database by following the [deployment quick path](docs/deploy.md#quick-path).

## Replace the project homepage

`/` is a public, server-rendered project homepage in both demo and auth modes.
The live demo starts at `/dashboard/default`; `/dashboard` and `/dashboard/`
continue redirecting there. Auth fallbacks, the sidebar brand and recovery links
also keep that destination.

To start your clone directly in the app, replace
`src/routes/(external)/index.tsx` with the redirect below, then delete
`src/routes/(external)/-components/homepage.tsx`,
`src/routes/(external)/-components/quick-start.tsx` and `public/homepage/`:

```tsx
import { createFileRoute, redirect } from "@tanstack/react-router";
import { APP_LANDING_ROUTE } from "@/navigation/landing";

export const Route = createFileRoute("/(external)/")({
  beforeLoad: () => {
    throw redirect({ href: APP_LANDING_ROUTE, replace: true });
  },
});
```

Set the `/` capture entry's `ready` text in `src/navigation/route-catalog.ts`
back to `"Total Revenue"`. The homepage-specific assertions in
`scripts/homepage-check.ts`, `scripts/screenshot-system.ts`,
`scripts/project-redirect-check.ts`, `scripts/blocks-kit-check.ts` and
`scripts/generators-browser.ts` should then expect the redirect again; classify
`/` with the protected app entries in `scripts/auth-protection-check.ts`.
Keep `src/components/theme-switcher.tsx`: the dashboard uses it too.
Generators, blocks and Agent Skills do not depend on the homepage.

## Documentation

- [Reference](docs/reference.md): commands, previews, visual QA, data layer, auth and per-milestone notes
- [Design guardrails](docs/design-guardrails.md) · [Data layer](docs/data-layer.md) · [Auth](docs/auth.md) · [Assistant](docs/assistant.md) · [Deploy](docs/deploy.md)
- [Changelog](CHANGELOG.md) and [releases](https://github.com/moeghashim/tenboards/releases). v0.1–v0.15.1 are released, and v0.13.0 migrates all primitives to UI SDK (`@ui-sdk/react` + `@ui-sdk/core`) with hash-locked `ui/` output (`ui-sdk.lock.json`) and mechanical `npm run ui:sync` updates; v0.13.1 adds intent preloading, short-lived loader caching, a client-side auth state cache, parallelised SSR loaders, shared vendor chunking and on-demand font loading for faster navigation and first load; v0.9.0 is the agent-first release, v0.9.1 adds the project homepage, v0.10.0 adds generative dashboards in the AI Assistant, v0.10.1 unifies form controls and filters, v0.11.0 adds a one-command brand colour, and v0.12.0 upgrades the experience with a keyboard-driven shell, richer metrics and charts, a mobile layout and loading, empty and motion states; v0.12.1 fixes the dark-mode date picker icon and native select chevron alignment. v0.14.0 ships crisp light neutrals, bold Cobalt (default), Violet and Emerald presets, per-theme five-colour chart palettes and brand-tinted sidebar/menu active and hover states. v0.15.0 adds a spreadsheet-style `RecordTable` block (adapted from the MIT Signalt record table) with inline, session-guarded editing, filters, totals and column controls on the Users and Products pages; v0.15.1 gives Products the same card layout as Users. v0.16 (in progress, [milestone](dev/milestones/v0.16-studio-shell/README.md)) adds the Studio colour preset (warm neutrals and indigo accent) and a calmer app shell.

## Contributing

Upstream contributions follow [dev/MAINTAINERS.md](dev/MAINTAINERS.md) and [CONTRIBUTING.md](CONTRIBUTING.md). PLAN.md and its Decisions log govern the project.

## Provenance and license

MIT. Imported from [arhamkhnz/tanstack-shadcn-admin-dashboard](https://github.com/arhamkhnz/tanstack-shadcn-admin-dashboard) (Studio Admin), revision [`81e5ef1`](https://github.com/arhamkhnz/tanstack-shadcn-admin-dashboard/commit/81e5ef1391b68c176154faba0c9ac7b0023ecbaf). Copyright © 2026 Mohammed Arham Khan. The original MIT notice is preserved in [LICENSE](LICENSE), alongside the tenboards copyright. Upstream contributor guidance is archived at [docs/upstream-AGENTS.md](docs/upstream-AGENTS.md).

## Brand colour

Set `brand.color` in `tenboards.config.ts`, then run `npm run brand`, or use
`npm run brand -- "#7c3aed"` to set it and regenerate `src/styles/brand.css`.
Accepted formats: #rgb, #rrggbb, rgb() and oklch(), without transparency.
The generator preserves hue, adjusts OKLCH lightness for contrast, and reduces
chroma only to fit sRGB. In both modes, button labels use white or near-black,
whichever requires less lightness adjustment; bright brands retain their fill in
dark mode. The unset Default keeps its original blue/white pairing.
The report names each role's contrast correction, dark-mode or hover derivation,
or sRGB gamut clamp, alongside its changes and contrast ratio.
`--exact` (or `brand.exact`) rejects adjustments; `--reset` restores the Cobalt
default and all four presets (Cobalt, Violet, Emerald and Studio). `--check` detects stale generated CSS and runs in `npm run check`.

Branding changes primary buttons, text accents, focus rings, selected filters and
chart-1. It hides the preset picker and sanitizes old preset cookies before
hydration. Semantic colours, neutral surfaces, fonts, radii, logos and favicons
remain separate. Keep chart dash/marker encodings and labels, especially when
a brand overlaps success or warning hues. Never hand-edit primary tokens.

Example: `npm run brand -- "#7c3aed"` (the repository and live demo remain brand-unset).

| Light | Dark |
| --- | --- |
| ![Violet brand, Users in light mode](https://raw.githubusercontent.com/moeghashim/tenboards/pr-assets/v011-001/purple/users-light-1440.png) | ![Violet brand, Users in dark mode](https://raw.githubusercontent.com/moeghashim/tenboards/pr-assets/v011-001/purple/users-dark-1440.png) |
