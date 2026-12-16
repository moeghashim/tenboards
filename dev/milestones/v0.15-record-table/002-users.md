# 002 — Users page on RecordTable with guarded edits

Depends on: 001. Branch `feat/v0.15/002-users`, base `feat/v0.15/001-record-table-block`.

## Scope

1. Replace the Users table (`src/routes/(main)/dashboard/users/-components/`) with RecordTable. Keep every existing capability of the page (search, filters, bulk selection actions, row actions, invite or add flows, empty state) — either through RecordTable's own features or the existing controls.
2. Columns: name (title column, editable text), email (read-only, the row key), role (editable tag; options from the existing roles data), status (editable tag; options from the schema enum `Active`, `Pending invite`, `Deactivated`, `Locked`, `Suspended`, with tones that keep their text), workspace(s) (read-only), plus any existing date columns (read-only). Totals row: count and status counts where meaningful.
3. Writes: `updateUser` POST server function — validator accepts `{ email, field: "name" | "role" | "status", value }` with zod (name 1–80 chars trimmed; role must be a known role; status must be in the enum); calls `requireSession()`; demo mode returns the updated row without mutating fixtures; database mode updates `directory_users`. Cell save status shows saving → saved; failure reverts with an error toast.
4. Row open: the title chip opens a side sheet with the user's full record (read-only fields plus the same editable fields).

## Acceptance

- Edit name, role and status with mouse and keyboard; reload resets in demo mode; invalid input (empty name) is rejected server-side and reverts visibly.
- A signed-out request to `updateUser` is rejected (show the probe in the PR).
- Database path: show the update against a local database if one is configured; otherwise state plainly that it was not run and include a unit-level test of the DB update function.
- Only `/dashboard/users` changes visually (pixel diff ≤0.5% elsewhere).
- All checks in the milestone README.
