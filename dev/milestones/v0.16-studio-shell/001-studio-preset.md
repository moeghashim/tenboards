# 001: Studio colour preset

Depends on: `main`. Branch `feat/v0.16/001-studio-preset`.

## Scope

1. **New preset `studio`** (label "Studio") in `src/styles/presets/studio.css`, imported in `src/styles/styles.css` and registered through the existing preset generator, so `theme.ts` lists it after Emerald. Cobalt stays the default.
2. **Unlike the other presets, Studio also sets neutrals.** It overrides these tokens, and nothing else:

| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#fbfaf8` | `#1a1a19` |
| `--surface` | `#ffffff` | `#1d1d1c` |
| `--surface-raised` | `#f4f3f0` | `#252524` |
| `--text` | `#1d1c1a` | `#eceae5` |
| `--text-muted` | `#625e57` | `#a8a49d` |
| `--border` | `#e9e7e2` | `#2c2b29` |
| `--border-strong` | `#8c8880` | `#6f6c66` |
| `--primary` / `--primary-foreground` | `#4b5bd6` / `#ffffff` | `#8e9af3` / `#12131c` |
| `--chart-1…5` | `#4b5bd6 #1e8580 #c0612b #bc4270 #7652c2` | `#8e9af3 #58c0b6 #e3925f #e68aab #a98deb` |
| `--sidebar` | `#f4f3f0` | `#151514` |
| `--elevation-low` | `0 1px 2px rgb(28 25 20 / 4%)` | `0 0 0 1px var(--border)` |

   Add the two primaries as named primitives (`--accent-studio-light`/`-dark`) in `styles.css`, as Violet and Emerald do. Status colours (success, warning, danger, info) stay shared. Recheck them on the warm surfaces, and adjust only Studio's values if a check fails.
3. **Leave `--accent` (menu hover tint) as the shared derived value.** Task 002 handles the sidebar's selected-item look.
4. **Theme picker** shows the Studio swatch. Old preset cookies still fall back to Cobalt. When a custom `brand.color` is set, the picker stays hidden as today.

## Contrast (must pass, report the table in the PR)

- White on `#4b5bd6`, and `#12131c` on `#8e9af3`, are each ≥4.5:1.
- `--text` and `--text-muted` on `--bg`, `--surface`, `--surface-raised` and `--sidebar` are ≥4.5:1 in both modes.
- Primary used as text on `--surface` and on the accent tint is ≥4.5:1 in both modes.
- Each chart colour against `--surface` is ≥3:1 in both modes.
- The focus ring is visible on `--surface`, `--bg` and `--sidebar`.
- `check-contrast` passes for `default,violet,emerald,studio`.

## Acceptance

- Screenshots from the production build: Studio light and dark at 1440 for `/dashboard/home`, `/dashboard/default`, `/dashboard/crm`, `/dashboard/finance`, `/dashboard/products` and `/dashboard/kit`, plus `/dashboard/home` at 390.
- Pixel diff against the live site for every catalog route in Cobalt, Violet and Emerald: ≤0.01% per route. This task must not change the existing themes.
- All checks in the milestone README pass.
