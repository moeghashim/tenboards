# 002: App shell structure (all themes)

Depends on: 001. Branch `feat/v0.16/002-shell`.

This changes the shell for every theme. Page content is not changed. Files involved: `src/routes/(main)/dashboard/route.tsx`, `-components/sidebar/*`, `-components/header/*`, `shell-sidebar.css` and `src/components/navigation/search-trigger.tsx`.

## Sidebar

1. **Edge to edge.** The default `sidebar` variant becomes a full-height panel flush to the left edge, with a 1px `--border` divider on its right. It drops the floating rounded card, outer padding and shadow. Width is `15.75rem` (was `18rem`); icon-collapsed width is unchanged. Its background is the `--sidebar` token:
   - Light, all presets: `--sidebar: var(--surface-raised)`, unless the preset sets its own, as Studio does.
   - Dark: a step darker than `--bg`.
   - The `floating` and `inset` variants in Settings keep their current look.
2. **Rows.** On desktop rows are 30px high with 16px icons and `--text-sm` text. The mobile sheet keeps its current 40px rows.
3. **Selected item.** Background `--sidebar-accent`, which becomes `var(--surface)` in every preset. Add a 1px `--border` ring and a hairline shadow. Text and icon use `--text` at medium weight, not primary. Hover uses a subtle mix of `--text` over `--sidebar`. Keep `aria-current="page"`.
4. **Header.** A workspace button: a `BrandMark` tile, the "tenboards" wordmark and a `ChevronsUpDown` icon. It opens a menu with the current workspace (checked), "Homepage" (`/`) and the GitHub repositories entries that today live in the top bar's GitHub menu. The collapse trigger stays beside it. Search leaves the sidebar.
5. **Groups.**
   - An unlabelled first group holds the existing `primaryOrder`: Home, Projects, Email, Chat, AI Assistant.
   - Email and Chat show unread counts read from data (see Data). Email's count is a small primary pill and Chat's is muted text. Each has an accessible label such as "4 unread". With zero unread, or no data, there is no badge.
   - Then labelled sections: Projects, Dashboards, Pages, Misc, Developer. Labels are uppercase, `--text-xs` (12px, no smaller), medium weight, letter-spaced, `--text-muted`. Dashboards, Pages, Misc and Developer keep their collapse behaviour.
6. **Projects** show an 18px rounded tile tinted from `--chart-1…5`, picked by the project's position in the list and stable across renders, holding the folder icon. The favourite star and the expandable view links stay. View links sit on a `--border` tree line.
7. **Footer** (top divider):
   - "Help & resources" opens a menu with Documentation, Report an issue and Send feedback. These are the three links from today's footer icons.
   - "Settings" opens the existing layout and preferences controls (`LayoutControls`) from today's top bar.
   - An account row (avatar, name, `ChevronsUpDown`) opens the same account menu as the top-bar avatar: the demo account switcher or the signed-in account.
   - The "Demo mode / Sample workspace · N of M pages explored" text and progress move into the top of that account menu. Remove the sidebar card.
8. **Collapsed (icon) mode** still works. Labels and counts hide, project tiles and icons remain, items show tooltips, and the workspace, Help, Settings and account controls collapse to icons.

## Top bar

9. Height comes from `--shell-header-height`, set to `3rem` on desktop. The bottom divider is always visible, not only after scrolling. The left side keeps the breadcrumb.
10. The right side holds, in this order:
    - **Search:** a "Search or jump to…" field with a `⌘K` hint, about 14rem wide, `--surface-raised` fill. It opens the existing command palette (add a `topbar` presentation to `SearchTrigger`). Below `md` it stays the existing compact icon.
    - **Theme toggle.**
    - **Notifications:** a bell that opens a popover with the five most recent items from an existing activity feed, the one Home's "Recent activity" uses, each linking to its target. A dot shows only when there are items newer than the user last opened the popover (store that time on the client). The popover has an empty state.
    - **"+ New":** an outline menu button whose items lead to existing create flows only. Today these are New product (opens the Products Add product drawer, for example via a `?new=1` search param the Products route reads) and New project or task if those flows exist. Do not list an item with no real flow.
    - **Account avatar:** the existing account menu.
11. Remove `LayoutControls` and the GitHub menu from the top bar; they moved in steps 4 and 7.

## KPI strip

12. On `sm` and up, a grid of `StatCard`s (`[data-stat]`) becomes one joined strip: a single outer `--border` frame, no gaps, 1px dividers between cards. Mobile keeps its two-column grid. Do this once in the shared shell or block styles, not per page.

## Data

13. Add unread counts to the dashboard layout's navigation read, `{ unread: { email: number | null; chat: number | null } }`, behind `requireSession()`:
    - Demo mode counts unread items in the existing mail and chat fixtures.
    - Database mode counts unread rows using `src/server/db/communications-schema.ts`.
    - A failure gives `null` (no badge), logs on the server and never blocks the shell.
    - Register parity as the data layer requires.

## Acceptance

- Screenshots from the production build:
  - 1440 light and dark in Cobalt and Studio, for `/dashboard/home`, `/dashboard/default`, `/dashboard/products` and one project page;
  - 390 light in Cobalt and Studio, for `/dashboard/home` with the mobile sheet open;
  - the collapsed sidebar at 1440;
  - each new menu open: workspace, Help, account, notifications, "+ New".
- Visual review of all catalog routes in Cobalt light, to catch content that broke when the content area got wider. Pixel diff is not a gate for this task, because the shell changes every route.
- Keyboard walkthrough:
  - Tab reaches the workspace button, every nav item, Help, Settings, account, search, bell, "+ New" and avatar in order.
  - ⌘K still opens the palette.
  - Menus open with Enter or Space, close with Escape and return focus.
  - The sidebar collapse shortcut still works.
- `verify:page --all` has 0 axe violations and no hydration warnings. Counts show in demo mode, and in database mode a unit test covers the count query.
- All checks in the milestone README pass.
