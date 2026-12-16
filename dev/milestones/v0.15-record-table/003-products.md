# 003 — Products page on RecordTable with guarded edits

Depends on: 002. Branch `feat/v0.15/003-products`, base `feat/v0.15/002-users`.

## Scope

1. Replace the Products table (`src/routes/(main)/dashboard/products/-components/`) with RecordTable. Keep every existing capability: search, category/status filters, the Add product drawer (a newly added product appears in the table), row actions, images, empty state.
2. Columns: name (title, editable text), SKU (read-only), category (editable tag from `categories`), status (editable tag: `Active`, `Draft`, `Archived`), price (editable currency, ≥0, two decimals), stock (editable integer ≥0), sold (read-only number). Totals row: sum of stock and sold, average price, count by status.
3. Writes: `updateProduct` POST server function — zod validator for `{ id, field, value }` per the rules above; `requireSession()`; demo mode returns the updated row without mutating fixtures; database mode updates `catalog_products`. Same saving/saved/failure behaviour as Users.
4. Row open: the title chip opens the product in a side sheet (reuse the existing product form fields where possible).

## Acceptance

- Edit each editable column with mouse and keyboard; negative price or stock and unknown category are rejected server-side and revert visibly; an added product can be edited.
- A signed-out request to `updateProduct` is rejected (show the probe in the PR).
- Database path as in 002.
- Only `/dashboard/products` changes visually (pixel diff ≤0.5% elsewhere).
- All checks in the milestone README.
