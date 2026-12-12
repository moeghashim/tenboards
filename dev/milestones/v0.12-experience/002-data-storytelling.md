# 002 — Data storytelling blocks

Status: merged (#92). Branch: `feat/v0.12/002-data-storytelling`. Base: `feat/v0.12/001-shell-command`.

Read first: README in this folder, DESIGN.md "Dashboard presentation foundation", `src/components/blocks/cards.tsx` and `charts.tsx`, `/dashboard/kit`, the generator templates, and every dashboard route plus workspace Home.

## 1. StatCard v2 (backward compatible)

- Add optional props:
  - `sparkline` (a small series rendered as an inline area/line in the series colour, decorative, `aria-hidden`, with the value and trend carrying the meaning);
  - `comparison` ("vs previous period" text);
  - `target` (a progress bar toward a goal, with an accessible label);
  - `emphasis: "hero"` (one card per row can lead with a larger value and more space).
- Trend chips keep their icon plus sign plus colour, so colour never carries meaning alone.
- The KPI row on each dashboard gets a sparkline and comparison from its fixtures. Add fixture series where missing, server-side only, deterministic, and keyed to the serialized request clock.

## 2. Chart block v2

- **Dense time series:** add a `granularity` control (day/week/month) to helpers, with aggregation done in route/server code. The Default dashboard's Customer Activity defaults to weekly with a smoothed curve, so the three series become readable. Secondary series must not hug the axis: use a dual-axis or normalized/indexed view where the scales differ by more than 10×, and say which in the chart description.
- **Tooltip:** a crosshair tooltip showing every series with its line sample, value and delta vs the previous point.
- **Legend:** items toggle series visibility (buttons with `aria-pressed`, keyboard operable), keeping at least one visible.
- **Annotations:** optional `annotations` (reference lines/bands with labels) for targets and events. Use one on Finance or Analytics.
- **End labels:** optional direct end-of-line labels for ≤4 series.
- Accessible data alternative (a table toggle or visually hidden table) for every chart block instance.

## 3. Hierarchy across dashboards

- Each dashboard gets one clear lead: a hero KPI or primary chart spanning wider. Secondary cards step down in weight through the existing elevation tokens, not new colours. Remove "every card equal" grids where a lead exists.
- Workspace Home: stat tiles gain context (trend, sparkline or "due today" breakdown). "My tasks" and "Upcoming deadlines" get grouping (Today / This week / Later) with counts.
- Run the Impeccable critique per dashboard and record the lead choice and reasoning per route in the PR.

## Acceptance criteria

- [ ] Existing StatCard/chart call sites compile unchanged. The kit shows every new prop with copyable source. Registry, llms, skill and generators are updated, and a fresh `npm run new:dashboard demo-x` output uses StatCard v2 and passes all checks (then delete it).
- [ ] Default Customer Activity is legible at desktop and mobile, with all three series distinguishable without colour.
- [ ] Legend toggles, crosshair tooltip and annotations are keyboard and axe clean. Animated marks use `useChartMotion()`.
- [ ] All 14 dashboard routes plus Home have a documented lead and pass `verify:page`.
- [ ] build, check, typecheck and `verify:page --all` pass. Screenshots and preview are attached. Docs are updated.
