# 001 — Navigation: intent preload, loader cache, cached auth check

Base: `main`. Branch: `feat/v0.13.1/001-navigation`.

## Scope

1. **Intent preloading.** In `src/router.tsx` set `defaultPreload: "intent"` (hover and keyboard focus) with a sensible `defaultPreloadDelay` (≈50 ms). Sidebar, mobile nav, command-palette results and in-page links built with `<Link>` benefit automatically; confirm the sidebar items and bottom nav are real `<Link>`s. Do not preload on viewport for the whole sidebar.
2. **Loader cache.** Set `defaultStaleTime` (≈30 s) and `defaultPreloadStaleTime` so a preloaded page is not refetched on click, and moving back and forth does not refetch. Mutations that already call `router.invalidate()` (profile account panel, project navigation retry, any others you find) must still show fresh data immediately — grep for writes and confirm each invalidates.
3. **Remove the serial auth round trip.** `requireAppRoute` (`src/lib/auth/app-route.ts`) calls `getAuthState` on every navigation before page loaders run. Cache the result client-side for a short window (≈30 s) so navigations within it skip the call, and:
   - SSR / first request still checks the session for real;
   - sign-in, sign-out and `useSessionRefresh` detecting an expired session clear the cache, so the login redirect still happens (test: sign out, then navigate → login);
   - demo mode keeps working with no env vars;
   - every app-data server function still calls `requireSession()` itself (the security boundary does not move).
   Also make the dashboard layout loader (`getDashboardLayout`, `getAccounts`, `loadProjectNavigation`) not re-run on every child navigation within the stale window.
4. **Pending UI.** Keep the 180 ms pending threshold and skeletons. With preloading they should rarely appear; do not remove them.

## Acceptance

- First client visit after hovering the link ≥150 ms: **≤150 ms to content** (median of 5) for `/dashboard/crm`, `/dashboard/finance`, `/dashboard/users`, `/dashboard/projects`.
- Click without hover (keyboard Enter after focus counts as intent; test a programmatic `router.navigate` too): no slower than baseline.
- Repeat visit within 30 s: **≤60 ms**, **0 server-fn requests**.
- Navigation within the auth cache window issues **no `getAuthState` request**.
- Auth: with auth mode configured locally, sign-out then navigate redirects to login; expired session redirects within one navigation after `useSessionRefresh` notices.
- No hydration warnings; `verify:page --all` passes; pixel diff per README.
