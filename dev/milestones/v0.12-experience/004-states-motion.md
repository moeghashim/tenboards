# 004 — States, feedback and motion

Status: merged (#94). Branch: `feat/v0.12/004-states-motion`. Base: `feat/v0.12/003-mobile`.

Read first: README in this folder, DESIGN.md motion tokens and reduced-motion rules, `useChartMotion()`, route loaders/pending components, and existing empty/error components.

## Scope

- **Loading:** shape-matched skeletons built on `ui/skeleton.tsx` for StatCard, chart, DataTable and list blocks (exported as block props or companion blocks), wired as route `pendingComponent`s with a short delay so fast loads never flash. The skeleton-to-content crossfade is ≤200ms.
- **Empty and error states:** an `EmptyState` block built on `ui/empty.tsx` (icon, title, description, primary action) and an `ErrorState` block (message, retry, details disclosure). Use them in every table/list with filters ("No users match 'Role: Guest'" with Clear filters), the palette's empty search, and the visible DB-error path (still visible, never a silent fallback).
- **Feedback:** toasts for demo actions that currently do nothing visible (export, invite, archive, copy link). Each says what happened and, where honest, that it is demo-only. Use the existing Base UI `ui/toast.tsx` (no sonner). Optimistic UI is out of scope.
- **Navigation motion:** route changes use the View Transitions API where supported. Content crossfades and the header title updates; the sidebar and header stay still. No transition under reduced motion or when unsupported. Ship no JS animation library.
- **Microinteractions:** KPI values count up once after hydration (the SSR value is final and the animation starts from it, so there is no mismatch, and it is skipped under reduced motion). Add press states on buttons, a sidebar active-pill slide, and a palette open/close scale-fade. All use the existing motion tokens (150–200ms).
- **Performance budget:** no layout shift from skeletons (CLS < 0.05 on Default, Home and Users in `verify:page` or a Lighthouse script), and transitions hold 60fps on the reviewer's machine.

## Acceptance criteria

- [ ] Every filtered table/list has an empty state with a working clear action, and the palette has an empty search state.
- [ ] Pending components appear only after the delay. The crossfade has no CLS regression.
- [ ] Demo actions give toast feedback that says they are demo-only. No silent clicks remain on audited screens (list them in the PR).
- [ ] With reduced motion: no view transitions, no count-up and no slides, and all content is immediately final.
- [ ] No hydration warnings. build, check, typecheck and `verify:page --all` pass. Screenshots plus a short screen recording of the transitions go to pr-assets. Preview is attached. Docs are updated.
- [ ] After merge, the milestone README, milestones.json and CHANGELOG are ready for the v0.12.0 release.
