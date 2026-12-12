# 003 — Mobile-first responsive pass

Status: merged (#93). Branch: `feat/v0.12/003-mobile`. Base: `feat/v0.12/002-data-storytelling`.

Read first: README in this folder, DESIGN.md compact density contract (mobile clauses), the blocks, `DataTable` mobile modes, filter rows, and the mobile sidebar sheet.

## Scope

- **KPI rows:** at <640px, render as a 2-column compact grid (value, trend chip, label; sparkline only when it fits), so the first screen shows the KPIs and the start of the lead chart. The hero card spans 2 columns.
- **Chart cards:** controls collapse into one "range · segment" trigger that opens a bottom sheet. Charts keep a usable height (≥200px) and use fewer axis ticks.
- **Filter rows:** on mobile, filters move into a "Filters (n)" button that opens a bottom sheet with the same controls and an Apply/Clear footer. Active filters show as removable chips under the toolbar.
- **Tables:** labelled-field card mode is the default under 640px for DataTable, with row actions in an overflow menu. Scroll mode keeps a sticky first column and an edge fade showing more content. No data is hidden.
- **Bottom navigation (mobile only):** Home, Projects, Search (palette), Assistant and a Menu that opens the existing sidebar sheet. It is safe-area aware and hides on scroll down and shows on scroll up (reduced motion: always shown). Desktop is unchanged.
- **Primitives:** use the existing `ui/drawer.tsx` for bottom sheets. Edit it in place only if a needed behavior is missing.
- **Touch targets:** ≥44px for primary mobile targets (bottom nav, sheet actions), while keeping the 24px floor elsewhere. Mobile inputs stay ≥16px to avoid iOS zoom.
- Cover 390×844 and 360×740 on Default, Home, CRM, Finance, Users, Products, Mail, Projects board/list, Assistant and the kit.

## Acceptance criteria

- [ ] At 390×844 the Default dashboard shows all four KPIs and the top of the lead chart above the fold.
- [ ] No horizontal page scroll on any catalog route at 360px (automated check in `verify:page` or a script).
- [ ] Filter sheet, bottom nav and table card mode are keyboard and screen-reader operable and pass axe. Focus returns to the trigger when sheets close.
- [ ] Desktop renders unchanged apart from intentional 001/002 changes (screenshot diff).
- [ ] build, check, typecheck and `verify:page --all` pass. Mobile screenshots light/dark and preview are attached. Docs are updated.
