# 001 — RecordTable block, themed as tenboards, plus kit example

Depends on: `main`. Branch `feat/v0.15/001-record-table-block`.

## Scope

1. Bring in the upstream component (`npx shadcn@latest add https://signalt-table.vercel.app/r/record-table.json` or copy from Codehagen/Table `registry/record-table/` at `12a5846`) into `src/components/record-table/`, with `UPSTREAM.md` as described in the milestone README.
2. Adapt: tenboards tokens and font, Lucide icons, remove Hugeicons and `@fontsource-variable/inter`. Make it compile under the repo's strict TypeScript, Biome and the current `@ui-sdk/react` version (repo is on beta.25, upstream on beta.17; fix any API drift and list it in `UPSTREAM.md`).
3. Export `RecordTable` and its public types (`RecordColumn`, `RecordTableProps`, `ColumnFilter`, `SortState`, `CellRef`) from `@/components/blocks`, with JSDoc on props like the other blocks. Add a registry item `public/r/record-table.json` if `check:registry` requires blocks to have one.
4. Phone layout (below `sm`): the table scrolls horizontally inside its card with the first column sticky; tapping a cell selects it and a second tap (or Enter) edits; pickers open as usable popovers; targets ≥24px. Drag-to-select and column drag may be disabled on touch.
5. `/dashboard/kit`: a live RecordTable example on fixture data covering every column type tenboards needs (text, number, currency, tag with options, date, boolean), editing with a simulated save status, a totals row, filters, hidden columns and a right-click menu.
6. Code-split: RecordTable must load only on routes that render it.

## Acceptance

- Kit example works with mouse, keyboard and touch emulation in all three themes, light and dark.
- `check:design` passes with no new exceptions; no Hugeicons or Inter left in `package.json` or the bundle.
- No other route's pixels change beyond 0.5%; `/dashboard/kit` is the only page that changes.
- All checks in the milestone README.
