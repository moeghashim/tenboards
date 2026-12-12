# 001 — Shell and command layer

Status: merged (#91). Branch: `feat/v0.12/001-shell-command`. Base: main.

Read first: README in this folder, PLAN §7 (sidebar reference stays locked), DESIGN.md Layout/Components/Control recipe, `src/navigation/`, the app header and sidebar under `src/components/` and `src/routes/(main)/dashboard/route.tsx`, the existing command palette, and the preferences registry.

## 1. Contextual header

- The header becomes a page bar, not just a breadcrumb. It shows breadcrumb, page title (when the route has no PageHeader of its own, so titles are never duplicated) and a route-provided actions slot. Global actions sit in one consistent cluster: theme, settings, GitHub and the user menu.
- Add a subtle scroll state: hairline plus surface fill once content scrolls under it. It stays sticky on desktop and mobile.
- Route catalog entries supply title and section. No per-route hard-coding in the header.

## 2. Command palette v2 (⌘K)

- Groups: Recent (the last 5 visited routes, kept per browser after hydration), Navigate (every catalog route with section and icon), Actions (toggle theme, open settings, collapse sidebar, copy page URL, sign out in auth mode), and Search (fixture-backed results for users, projects, tasks and customers through existing typed reads behind guarded server functions; demo fixtures need no keys).
- Each result row shows icon, label, muted context and a shortcut hint. Search is fuzzy, and there is an empty state with suggestions.
- Footer hints show ↑↓ navigate, ↵ open, esc close.
- The sidebar search pill and mobile header search open the same palette.

## 3. Keyboard layer

- `g` then a key jumps to a route: `g h` home, `g d` default dashboard, `g p` projects, `g u` users, `g m` mail, `g a` assistant. `[` toggles the sidebar. `?` opens a shortcuts sheet listing every shortcut by group.
- Shortcuts never fire while typing in inputs, textareas, contenteditable or open dialogs. They live in one registry that the palette hints and the `?` sheet both read.

## 4. Sidebar polish (the locked reference stays)

- The Dashboards section shows the 4 most-used dashboards plus "All dashboards…", which opens the palette filtered to dashboards. The full list is still reachable and the sidebar gets shorter.
- Active item: add the current section's context. Collapsed-rail tooltips show the shortcut hint.
- The demo-mode card's progress counts real distinct visited routes (already "1 of 36"). Verify the count is correct and that it hydrates without a mismatch.

## Acceptance criteria

- [ ] The header shows title/actions without duplicating any page's h1, and the scroll state works on all catalog routes.
- [ ] Palette groups, fixture search and actions work by keyboard alone, and axe passes with the palette open.
- [ ] `g` shortcuts and `?` sheet work and are suppressed in inputs. A unit test covers the registry and the suppression rules.
- [ ] The sidebar is shorter with no route unreachable. Collapsed rail and mobile sheet keep the visual language.
- [ ] No hydration warnings (recent routes and visit counts load after hydration).
- [ ] build, check, typecheck and `verify:page --all` pass. Screenshots and preview are attached. Docs are updated.
