# 001 — Colour tokens, presets and chart palettes

Depends on: `main`. Branch `feat/v0.14/001-colour-presets`.

## Scope

1. **Light neutrals (all themes):** `--bg #f7f8fa`, `--surface #ffffff`, `--border #e3e6ec`, `--text #0e1420`. Keep `--surface-raised`, `--text-muted`, `--border-strong` and all status colours (success, warning, danger, info surfaces) unless a contrast check below fails. Dark neutrals are unchanged.
2. **Themes.** Replace the preset list with exactly three entries: `default` (label "Cobalt"), `violet` ("Violet"), `emerald` ("Emerald"). Delete `graphite`, `iris`, `pine` (CSS files, primitives, generated options).
3. **Per-theme tokens** — primary, primary-foreground, and five chart colours, in both modes:

| Theme | Mode | primary / foreground | chart-1 | chart-2 | chart-3 | chart-4 | chart-5 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cobalt | light | `#0b57f0` / `#ffffff` | `#0b57f0` | `#0d9488` | `#e0610a` | `#d6336c` | `#7c4dff` |
| Cobalt | dark | `#7aa7ff` / `#0b1020` | `#7aa7ff` | `#2dd4bf` | `#ff9a4d` | `#f472b6` | `#a78bfa` |
| Violet | light | `#6435e9` / `#ffffff` | `#6435e9` | `#0284c7` | `#c27803` | `#e11d5a` | `#059669` |
| Violet | dark | `#a993ff` / `#0b1020` | `#a993ff` | `#38bdf8` | `#fbbf24` | `#fb7194` | `#34d399` |
| Emerald | light | `#007a52` / `#ffffff` | `#007a52` | `#2f6bf6` | `#c27803` | `#d6336c` | `#7c4dff` |
| Emerald | dark | `#34d399` / `#0b1020` | `#34d399` | `#7ea6ff` | `#fbbf24` | `#f472b6` | `#a78bfa` |

   Remove the current default-dark special case in `brand.css` that forces `--primary: #3464db` and `--chart-1: var(--info)`; dark mode uses the table. `--info` stays the status blue (do not tie it to primary).
4. **Brand tint.** `--accent` and `--sidebar-accent` = `color-mix(in srgb, var(--primary) 8–10%, var(--surface))`, `--accent-foreground` and `--sidebar-accent-foreground` = primary in light mode (the active sidebar item and menu hover read as brand-tinted). In dark mode use a primary mix over `--surface` with `--text` foreground if primary text fails 4.5:1. `--ring` = primary.
5. **Charts use the palette.** Every chart, sparkline and data mark reads `--chart-1…5`. Find any series that hard-codes `--text-muted`, `--info` or a neutral as a data colour (e.g. the CRM bar chart and KPI sparklines) and move it to a chart token. Series colour must still not be the only signal: keep labels, legends, dash patterns and the accessible data alternative.
6. **Theme picker.** Swatches show the new three themes. The brand-colour path (`brand.color` set) still hides the picker.

## Contrast (must pass, report the table in the PR)

- White on each light primary ≥4.5:1; `#0b1020` on each dark primary ≥4.5:1.
- Primary used as text (links, active nav, accent-foreground) on `--surface` and on the accent tint ≥4.5:1, both modes.
- Each chart colour vs `--surface` ≥3:1 (WCAG 1.4.11), both modes. The table's values were pre-checked (light 3.5–6.5:1, dark 6.2–10.1:1); recompute after the tint/neutrals change.
- Focus ring visible on surface and bg in both modes.

## Acceptance

- Screenshots in the PR (light + dark, desktop 1440) of `/dashboard/default`, `/dashboard/crm`, `/dashboard/finance`, `/dashboard/analytics` for **each** theme, plus `/dashboard/kit` and `/` in Cobalt, from the production build. Upload them to the `pr-assets` branch (path `v014/`) and link them; keep them out of source commits.
- Layout-stability report (edge map or `[data-slot]` box diff) for all catalog routes: no box moves >1px.
- Old-preset probe: set `theme_preset=iris` (cookie + localStorage) and load `/dashboard/default` — default renders, no hydration warning, no console error.
- Brand probe: `npm run brand -- "#c2410c"` then build — the brand colour is primary in both modes and the picker is hidden; revert before committing.
- All checks in the milestone README pass.
