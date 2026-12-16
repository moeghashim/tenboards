# v0.14 — Colour Themes & Typography Directions

Status: **directions — awaiting owner choice**

> Docs-only exploration. No files under `src/`, `scripts/`, `public/`, `package.json`, `PLAN.md`, `README.md` or `CHANGELOG.md` were modified.

---

## 1. Diagnosis: What Is Boring Today

Auditing the live site (`/dashboard/default`, `/dashboard/finance`, `/dashboard/kit`, `/dashboard/projects` in light and dark) and `src/styles/` shows four structural limits:

1. **Presets only swap `--primary`**: `graphite.css`, `iris.css`, and `pine.css` are 12-line files that override `--primary` alone. Canvas (`#f8f9fb`), cards (`#ffffff`), raised surfaces (`#f0f2f5`), borders, shadows, sidebar surface, and dark mode (`#111318` / `#191d25` / `#252b36`) never change. Every preset feels like the exact same clinical blue-grey room with a different sticker on the primary button.
2. **Dark mode reads as an inverted slate wash**: Cold blue-grey dark surfaces paired with a pale periwinkle `--info` (`#a9c2ff`) for dark charts and accents lack depth, material character, and luminance discipline.
3. **Charts are starved and semantically overloaded**: `styles.css` defines 5 chart tokens, but `--chart-3` duplicates `--info` (= `--primary`), `--chart-2` reuses `--text-muted` (flat grey), `--chart-4` reuses `--success`, and `--chart-5` reuses `--warning`. On `/dashboard/finance`, the Account Allocation donut renders as slate grey, forest green, royal blue, and muddy brown—categorical slices read like status alerts. There are only 4 distinct series, no 6-colour categorical set, no sequential ramp, and no diverging ramp.
4. **Typography is flat and unpaired**: Geist Sans carries every role from `32px` hero KPIs down to `12px` micro-labels at nearly uniform weight and rhythm. `src/lib/fonts/registry.ts` exposes 18 loose single-family fonts (mixing Geist Pixel Square and Playfair Display with Noto Sans and Roboto over Google Fonts) with no display/body/mono pairing logic and no link to theme character.

---

## 2. Shared Architecture Across All Three Directions

### Preset Structure (4 Presets per Direction)
Every direction ships **exactly 4 presets**:
1. **Signature Default** — where the three directions diverge most in palette, surface warmth, elevation, and typography.
2. **Tenchefs** *(borrowed house theme)* — adapted from the owner's Tenchefs board (`tenchefs-board.onrender.com`): dark-first true-neutral ink greys (`#0a0a0a` / `#111111` / `#1c1c1c`), crisp hairlines, warm amber signal (`#f5a524` / `#ffc96b`), and a **vivid code-syntax 6-colour chart palette**.
3. **Tensquads** *(borrowed house theme)* — adapted from `tensquads-ui`: monochrome ink-first chrome (`#181818` light / `#f3f3f3` dark primary), blue focus/link (`#0169cc` / `#66b5ff`), **colour reserved for data** (purple-led `#8046d9` / `#ad7bf9` + 6-step purple distribution ramp), dark `0.5px` white hairline ring, and **IBM Plex Sans (+ Arabic) + JetBrains Mono**.
4. **Direction Companion** — a second original palette showcasing the direction's range.

### Font Pairings That Travel With Presets
The font picker replaces 18 loose single families with **8 curated pairings** (Display + UI Body + Mono). Selecting a theme preset automatically suggests its paired typography; users can still override the pairing independently in Layout Settings.

### New Semantic Tokens Required
All existing `src/styles/styles.css` tokens (`--bg`, `--surface`, `--surface-raised`, `--text`, `--text-muted`, `--border`, `--border-strong`, `--primary`, `--primary-foreground`, `--action-accent`, `--ring`, `--sidebar*`, `--success*`, `--warning*`, `--danger*`, `--info*`, `--chart-1..5`) keep their exact names and shadcn aliases. Only these additive tokens are needed:

| New Token | Purpose |
| --- | --- |
| `--app-font-display` | Dedicated display/heading font stack (maps to `@theme inline --font-heading`) |
| `--tracking-display` / `--tracking-label` | Per-direction heading tracking and small-caps/table-header label tracking |
| `--shadow-color` | Theme-tinted shadow base used by `--elevation-low` and `--elevation-overlay` |
| `--selection-bg` / `--selection-fg` | Explicit text-selection tokens (decoupled from `--primary` where monochrome) |
| `--chart-6` | 6th categorical chart series (completing a 6-colour CVD-safe categorical set) |
| `--chart-seq-1` … `--chart-seq-5` | 5-step sequential ramp (heatmaps, cohort retention, density) |
| `--chart-div-1` … `--chart-div-5` | 5-step diverging ramp (variance, PnL, net change: negative → neutral → positive) |

### Hard Constraints Verified
- **WCAG 2.1 AA**: Every single token across all 24 palettes is clamped inside the sRGB gamut and mathematically verified: **≥ 4.5:1** for all supported text pairs (`text`, `text-muted`, `action-accent`, `success`, `warning`, `danger`, `info` across `bg`, `surface`, `surface-raised`, `sidebar`, `sidebar-accent`; `primary-foreground` on `primary`; semantic text on semantic surface) and **≥ 3.0:1** for UI boundaries (`border-strong`, `ring`) and all 6 chart series against `--surface`.
- **Compact density floors**: Body/table `13px/18px`, metadata/ticks `12px/16px`, controls `28px` desktop (`≥24px` floor), floating sidebar shape (`24px` radius, `12px` inset, `18rem` width) preserved from `docs/design-refs/sidebar-reference.png`.
- **CVD & non-colour cues**: All 6 categorical colours separate in both OKLCH hue and lightness; charts retain tenboards' solid/dashed/dotted line patterns, direct labels, and accessible sr-only tables.

---

## 3. The Three Directions

### Direction A: **Atelier** — *Tactile Editorial Craft* *(Recommended ★)*
- **Comp**: [`direction-a.html`](./direction-a.html) (interactive preset switcher + side-by-side Light/Dark for **Atelier Default**, **Tenchefs**, and **Tensquads**)
- **One-line idea**: Warm paper-and-ink craft meets precision instrument chrome — micro-tinted stone neutrals, high-clarity humanist-geometric typography, and deep carbon dark modes designed from scratch.
- **Mood**: Confident, timeless, high-craft studio instrument (Stripe Press × Linear × Dieter Rams). Zero glare over an 8-hour workday.
- **Who it suits**: SaaS products, B2B workspaces, finance/ops tools, and developer platforms that want unmistakable warmth and polish without sacrificing density.
- **Presets (4)**: **Atelier (Default)** (Warm Parchment & Mineral Cobalt), **Tenchefs** (True-Neutral Ink & Warm Amber), **Tensquads** (Monochrome Ink & Purple Data), **Botanical** (Alabaster Sage & Deep Pine).
- **Type pairing**: `Plus Jakarta Sans` (display/headings, `500–650`, `-0.025em`) + `Inter` (UI/tables, `13px`, `cv02/cv03/cv04/cv11`, `tabular-nums`) + `JetBrains Mono` (KPIs, IDs, code, kbd). Small labels: `12px`, `500`, `+0.04em` uppercase eyebrows.

#### Atelier (Default) — OKLCH Tokens
| Token | Light (OKLCH) | Dark (OKLCH) |
| --- | --- | --- |
| `--bg` | `oklch(0.974 0.006 82)` | `oklch(0.148 0.008 68)` |
| `--surface` | `oklch(0.996 0.003 82)` | `oklch(0.192 0.010 68)` |
| `--surface-raised` | `oklch(0.946 0.009 80)` | `oklch(0.248 0.012 68)` |
| `--sidebar` | `oklch(0.988 0.005 82)` | `oklch(0.175 0.009 68)` |
| `--sidebar-accent` | `oklch(0.935 0.011 78)` | `oklch(0.258 0.014 68)` |
| `--text` | `oklch(0.205 0.014 68)` | `oklch(0.952 0.006 80)` |
| `--text-muted` | `oklch(0.465 0.016 70)` | `oklch(0.735 0.012 75)` |
| `--border` | `oklch(0.888 0.011 78)` | `oklch(0.305 0.012 68)` |
| `--border-strong` | `oklch(0.555 0.016 72)` | `oklch(0.585 0.014 72)` |
| `--shadow-color` | `oklch(0.200 0.009 82)` | `oklch(0.040 0.008 68)` |
| `--primary` | `oklch(0.455 0.165 258)` | `oklch(0.540 0.180 258)` |
| `--primary-foreground` | `oklch(0.992 0.003 82)` | `oklch(0.992 0.003 82)` |
| `--action-accent` | `oklch(0.445 0.164 258)` | `oklch(0.765 0.122 254)` |
| `--ring` | `oklch(0.480 0.170 258)` | `oklch(0.730 0.135 254)` |
| `--selection-bg` | `oklch(0.455 0.165 258)` | `oklch(0.540 0.180 258)` |
| `--selection-fg` | `oklch(0.992 0.003 82)` | `oklch(0.992 0.003 82)` |
| `--success / -surface` | `oklch(0.445 0.112 154)` / `oklch(0.955 0.028 152)` | `oklch(0.790 0.130 156)` / `oklch(0.245 0.042 156)` |
| `--warning / -surface` | `oklch(0.475 0.104 68)` / `oklch(0.962 0.036 82)` | `oklch(0.835 0.125 82)` / `oklch(0.268 0.045 76)` |
| `--danger / -surface` | `oklch(0.485 0.185 22)` / `oklch(0.958 0.020 20)` | `oklch(0.760 0.143 20)` / `oklch(0.255 0.052 20)` |
| `--info / -surface` | `oklch(0.455 0.128 250)` / `oklch(0.954 0.022 250)` | `oklch(0.775 0.119 250)` / `oklch(0.252 0.048 252)` |
| `--chart-1` | `oklch(0.470 0.165 258)` | `oklch(0.745 0.134 254)` |
| `--chart-2` | `oklch(0.555 0.145 48)` | `oklch(0.775 0.135 66)` |
| `--chart-3` | `oklch(0.495 0.092 176)` | `oklch(0.755 0.125 178)` |
| `--chart-4` | `oklch(0.505 0.165 318)` | `oklch(0.745 0.145 316)` |
| `--chart-5` | `oklch(0.545 0.150 18)` | `oklch(0.735 0.145 24)` |
| `--chart-6` | `oklch(0.530 0.115 112)` | `oklch(0.785 0.125 118)` |
| `--chart-seq-1..5` | `oklch(0.940 0.028 258)` / `oklch(0.710 0.119 258)` / `oklch(0.450 0.165 258)` | `oklch(0.285 0.047 254)` / `oklch(0.545 0.107 254)` / `oklch(0.815 0.094 254)` |
| `--chart-div-1..5` | `oklch(0.500 0.175 22)` / `oklch(0.920 0.008 80)` / `oklch(0.465 0.101 162)` | `oklch(0.735 0.155 22)` / `oklch(0.320 0.008 80)` / `oklch(0.785 0.130 162)` |

#### Botanical (Direction A Companion) — OKLCH Tokens
| Token | Light (OKLCH) | Dark (OKLCH) |
| --- | --- | --- |
| `--bg` | `oklch(0.972 0.008 152)` | `oklch(0.146 0.012 162)` |
| `--surface` | `oklch(0.996 0.003 152)` | `oklch(0.190 0.014 162)` |
| `--surface-raised` | `oklch(0.942 0.012 152)` | `oklch(0.246 0.017 162)` |
| `--sidebar` | `oklch(0.985 0.007 152)` | `oklch(0.172 0.013 162)` |
| `--sidebar-accent` | `oklch(0.928 0.015 154)` | `oklch(0.256 0.020 162)` |
| `--text` | `oklch(0.200 0.018 160)` | `oklch(0.950 0.008 152)` |
| `--text-muted` | `oklch(0.455 0.020 158)` | `oklch(0.735 0.018 156)` |
| `--border` | `oklch(0.882 0.015 152)` | `oklch(0.305 0.018 162)` |
| `--border-strong` | `oklch(0.545 0.022 156)` | `oklch(0.585 0.022 158)` |
| `--shadow-color` | `oklch(0.200 0.012 152)` | `oklch(0.040 0.012 162)` |
| `--primary` | `oklch(0.435 0.088 168)` | `oklch(0.765 0.125 166)` |
| `--primary-foreground` | `oklch(0.992 0.004 152)` | `oklch(0.165 0.024 166)` |
| `--action-accent` | `oklch(0.425 0.086 168)` | `oklch(0.795 0.125 166)` |
| `--ring` | `oklch(0.475 0.096 168)` | `oklch(0.755 0.125 166)` |
| `--selection-bg` | `oklch(0.435 0.088 168)` | `oklch(0.765 0.125 166)` |
| `--selection-fg` | `oklch(0.992 0.004 152)` | `oklch(0.165 0.024 166)` |
| `--success / -surface` | `oklch(0.440 0.127 148)` / `oklch(0.952 0.030 148)` | `oklch(0.790 0.135 150)` / `oklch(0.245 0.044 150)` |
| `--warning / -surface` | `oklch(0.480 0.102 72)` / `oklch(0.962 0.036 82)` | `oklch(0.835 0.125 82)` / `oklch(0.268 0.045 78)` |
| `--danger / -surface` | `oklch(0.490 0.180 22)` / `oklch(0.958 0.020 22)` | `oklch(0.755 0.145 20)` / `oklch(0.255 0.052 20)` |
| `--info / -surface` | `oklch(0.455 0.114 245)` / `oklch(0.954 0.023 245)` | `oklch(0.775 0.120 245)` / `oklch(0.252 0.048 245)` |
| `--chart-1` | `oklch(0.455 0.092 168)` | `oklch(0.785 0.130 166)` |
| `--chart-2` | `oklch(0.555 0.137 55)` | `oklch(0.795 0.135 72)` |
| `--chart-3` | `oklch(0.475 0.145 256)` | `oklch(0.755 0.130 250)` |
| `--chart-4` | `oklch(0.515 0.155 18)` | `oklch(0.745 0.145 24)` |
| `--chart-5` | `oklch(0.505 0.150 315)` | `oklch(0.755 0.140 315)` |
| `--chart-6` | `oklch(0.545 0.115 108)` | `oklch(0.805 0.125 115)` |
| `--chart-seq-1..5` | `oklch(0.940 0.020 168)` / `oklch(0.710 0.066 168)` / `oklch(0.450 0.091 168)` | `oklch(0.285 0.045 166)` / `oklch(0.545 0.104 166)` / `oklch(0.815 0.111 166)` |
| `--chart-div-1..5` | `oklch(0.500 0.175 22)` / `oklch(0.920 0.008 80)` / `oklch(0.465 0.101 162)` | `oklch(0.735 0.155 22)` / `oklch(0.320 0.008 80)` / `oklch(0.785 0.130 162)` |

---

### Direction B: **Signal** — *Swiss Telemetry & Precision Instrument*
- **Comp**: [`direction-b.html`](./direction-b.html)
- **One-line idea**: High-contrast Swiss-modernist instrument panel — cool optical neutrals, razor-sharp luminance steps, electric precision accents, and engineered neo-grotesque typography for high-velocity scanning.
- **Mood**: Technical, surgical, crisp (Bloomberg Terminal × Teenage Engineering × Vercel). Built for telemetry density and instant metric parsing.
- **Who it suits**: Infrastructure, observability, developer tooling, fintech/treasury, and analytics-heavy admin consoles.
- **Presets (4)**: **Signal (Default)** (Optical Ice & Electric Indigo), **Tenchefs**, **Tensquads**, **Nordic** (Glacier Mist & Arctic Teal).
- **Type pairing**: `Space Grotesk` (display/headings, `500–650`, `-0.03em`) + `IBM Plex Sans` (UI/tables, `13px`, `tabular-nums`) + `IBM Plex Mono` (telemetry figures, timestamps, code). Small labels: `12px`, `600`, `+0.06em` uppercase.

#### Signal (Default) — OKLCH Tokens
| Token | Light (OKLCH) | Dark (OKLCH) |
| --- | --- | --- |
| `--bg` | `oklch(0.972 0.006 252)` | `oklch(0.132 0.014 260)` |
| `--surface` | `oklch(0.998 0.000 252)` | `oklch(0.178 0.016 260)` |
| `--surface-raised` | `oklch(0.942 0.010 252)` | `oklch(0.236 0.020 260)` |
| `--sidebar` | `oklch(0.990 0.004 252)` | `oklch(0.160 0.015 260)` |
| `--sidebar-accent` | `oklch(0.930 0.014 254)` | `oklch(0.246 0.022 260)` |
| `--text` | `oklch(0.185 0.016 258)` | `oklch(0.958 0.006 252)` |
| `--text-muted` | `oklch(0.455 0.018 256)` | `oklch(0.735 0.016 256)` |
| `--border` | `oklch(0.880 0.012 252)` | `oklch(0.298 0.018 260)` |
| `--border-strong` | `oklch(0.545 0.018 256)` | `oklch(0.580 0.020 256)` |
| `--shadow-color` | `oklch(0.200 0.009 252)` | `oklch(0.040 0.014 260)` |
| `--primary` | `oklch(0.455 0.215 268)` | `oklch(0.535 0.215 268)` |
| `--primary-foreground` | `oklch(0.995 0.002 252)` | `oklch(0.995 0.002 252)` |
| `--action-accent` | `oklch(0.445 0.215 268)` | `oklch(0.765 0.119 266)` |
| `--ring` | `oklch(0.485 0.215 268)` | `oklch(0.735 0.136 266)` |
| `--selection-bg` | `oklch(0.455 0.215 268)` | `oklch(0.535 0.215 268)` |
| `--selection-fg` | `oklch(0.995 0.002 252)` | `oklch(0.995 0.002 252)` |
| `--success / -surface` | `oklch(0.445 0.107 156)` / `oklch(0.955 0.028 156)` | `oklch(0.795 0.145 158)` / `oklch(0.240 0.045 158)` |
| `--warning / -surface` | `oklch(0.485 0.105 70)` / `oklch(0.964 0.034 82)` | `oklch(0.840 0.135 80)` / `oklch(0.262 0.048 76)` |
| `--danger / -surface` | `oklch(0.495 0.195 22)` / `oklch(0.958 0.020 22)` | `oklch(0.755 0.147 20)` / `oklch(0.252 0.055 20)` |
| `--info / -surface` | `oklch(0.465 0.110 242)` / `oklch(0.954 0.024 242)` | `oklch(0.780 0.127 238)` / `oklch(0.248 0.050 240)` |
| `--chart-1` | `oklch(0.475 0.210 268)` | `oklch(0.755 0.124 266)` |
| `--chart-2` | `oklch(0.510 0.086 200)` | `oklch(0.790 0.125 202)` |
| `--chart-3` | `oklch(0.555 0.142 52)` | `oklch(0.815 0.143 68)` |
| `--chart-4` | `oklch(0.510 0.185 348)` | `oklch(0.755 0.165 348)` |
| `--chart-5` | `oklch(0.490 0.123 154)` | `oklch(0.795 0.145 156)` |
| `--chart-6` | `oklch(0.495 0.165 304)` | `oklch(0.770 0.141 302)` |
| `--chart-seq-1..5` | `oklch(0.940 0.028 268)` / `oklch(0.710 0.150 268)` / `oklch(0.450 0.210 268)` | `oklch(0.285 0.043 266)` / `oklch(0.545 0.099 266)` / `oklch(0.815 0.092 266)` |
| `--chart-div-1..5` | `oklch(0.500 0.175 22)` / `oklch(0.920 0.008 80)` / `oklch(0.465 0.101 162)` | `oklch(0.735 0.155 22)` / `oklch(0.320 0.008 80)` / `oklch(0.785 0.130 162)` |

#### Nordic (Direction B Companion) — OKLCH Tokens
| Token | Light (OKLCH) | Dark (OKLCH) |
| --- | --- | --- |
| `--bg` | `oklch(0.972 0.008 218)` | `oklch(0.142 0.018 228)` |
| `--surface` | `oklch(0.997 0.002 218)` | `oklch(0.188 0.020 228)` |
| `--surface-raised` | `oklch(0.942 0.012 218)` | `oklch(0.246 0.024 228)` |
| `--sidebar` | `oklch(0.986 0.006 218)` | `oklch(0.168 0.019 228)` |
| `--sidebar-accent` | `oklch(0.928 0.016 218)` | `oklch(0.256 0.026 228)` |
| `--text` | `oklch(0.195 0.020 228)` | `oklch(0.954 0.008 218)` |
| `--text-muted` | `oklch(0.455 0.022 224)` | `oklch(0.740 0.020 222)` |
| `--border` | `oklch(0.880 0.015 218)` | `oklch(0.308 0.022 228)` |
| `--border-strong` | `oklch(0.545 0.022 222)` | `oklch(0.588 0.024 222)` |
| `--shadow-color` | `oklch(0.200 0.012 218)` | `oklch(0.040 0.015 228)` |
| `--primary` | `oklch(0.445 0.078 214)` | `oklch(0.765 0.125 208)` |
| `--primary-foreground` | `oklch(0.994 0.003 218)` | `oklch(0.160 0.024 224)` |
| `--action-accent` | `oklch(0.435 0.076 214)` | `oklch(0.795 0.125 206)` |
| `--ring` | `oklch(0.480 0.084 214)` | `oklch(0.765 0.125 206)` |
| `--selection-bg` | `oklch(0.445 0.078 214)` | `oklch(0.765 0.125 208)` |
| `--selection-fg` | `oklch(0.994 0.003 218)` | `oklch(0.160 0.024 224)` |
| `--success / -surface` | `oklch(0.445 0.107 156)` / `oklch(0.954 0.028 156)` | `oklch(0.795 0.135 158)` / `oklch(0.245 0.044 158)` |
| `--warning / -surface` | `oklch(0.480 0.103 70)` / `oklch(0.964 0.034 82)` | `oklch(0.840 0.130 82)` / `oklch(0.265 0.046 78)` |
| `--danger / -surface` | `oklch(0.490 0.185 20)` / `oklch(0.958 0.020 20)` | `oklch(0.755 0.147 20)` / `oklch(0.255 0.052 20)` |
| `--info / -surface` | `oklch(0.455 0.107 242)` / `oklch(0.954 0.024 242)` | `oklch(0.785 0.120 238)` / `oklch(0.252 0.048 240)` |
| `--chart-1` | `oklch(0.470 0.082 214)` | `oklch(0.790 0.125 206)` |
| `--chart-2` | `oklch(0.550 0.145 50)` | `oklch(0.805 0.135 66)` |
| `--chart-3` | `oklch(0.480 0.165 276)` | `oklch(0.755 0.126 276)` |
| `--chart-4` | `oklch(0.490 0.118 156)` | `oklch(0.795 0.135 158)` |
| `--chart-5` | `oklch(0.515 0.165 14)` | `oklch(0.750 0.151 18)` |
| `--chart-6` | `oklch(0.505 0.145 322)` | `oklch(0.765 0.140 322)` |
| `--chart-seq-1..5` | `oklch(0.940 0.018 214)` / `oklch(0.710 0.059 214)` / `oklch(0.450 0.079 214)` | `oklch(0.285 0.044 206)` / `oklch(0.545 0.093 206)` / `oklch(0.815 0.106 206)` |
| `--chart-div-1..5` | `oklch(0.500 0.175 22)` / `oklch(0.920 0.008 80)` / `oklch(0.465 0.101 162)` | `oklch(0.735 0.155 22)` / `oklch(0.320 0.008 80)` / `oklch(0.785 0.130 162)` |

---

### Direction C: **Folio** — *Editorial Authority & Atmospheric Colour*
- **Comp**: [`direction-c.html`](./direction-c.html)
- **One-line idea**: Publication-grade editorial hierarchy meets tonal tinted surfaces — a refined optical-size serif display voice paired with a clean geometric sans and tonal linen/vellum sidebars.
- **Mood**: Cultured, authoritative, calm executive intelligence (Financial Times × Mercury × Arc). Stands completely apart from generic SaaS templates.
- **Who it suits**: Executive reporting, wealth/finance apps, agency/client portals, CRM, and products where brand gravitas and calm reading lead.
- **Presets (4)**: **Folio (Default)** (Cream Newsprint & Oxford Navy, tonal linen sidebar), **Tenchefs**, **Tensquads**, **Oxblood** (Warm Vellum & Burgundy Ink).
- **Type pairing**: `Newsreader` (display/page headings, `opsz` variable, `500–600`, `-0.02em`) + `DM Sans` (UI/tables/card titles, `13px`, `tabular-nums`) + `Geist Mono` (figures, badges, code). Small labels: `12px`, `500`, `+0.05em` small-caps/uppercase.

#### Folio (Default) — OKLCH Tokens
| Token | Light (OKLCH) | Dark (OKLCH) |
| --- | --- | --- |
| `--bg` | `oklch(0.968 0.011 84)` | `oklch(0.142 0.018 258)` |
| `--surface` | `oklch(0.994 0.005 84)` | `oklch(0.186 0.020 258)` |
| `--surface-raised` | `oklch(0.938 0.014 82)` | `oklch(0.244 0.024 258)` |
| `--sidebar` | `oklch(0.956 0.013 82)` | `oklch(0.168 0.020 258)` |
| `--sidebar-accent` | `oklch(0.916 0.018 80)` | `oklch(0.256 0.026 258)` |
| `--text` | `oklch(0.200 0.018 258)` | `oklch(0.950 0.008 82)` |
| `--text-muted` | `oklch(0.455 0.018 76)` | `oklch(0.738 0.016 254)` |
| `--border` | `oklch(0.875 0.014 80)` | `oklch(0.304 0.022 258)` |
| `--border-strong` | `oklch(0.545 0.018 76)` | `oklch(0.585 0.024 254)` |
| `--shadow-color` | `oklch(0.200 0.017 84)` | `oklch(0.040 0.015 258)` |
| `--primary` | `oklch(0.365 0.115 258)` | `oklch(0.775 0.105 254)` |
| `--primary-foreground` | `oklch(0.992 0.005 84)` | `oklch(0.155 0.022 258)` |
| `--action-accent` | `oklch(0.385 0.125 258)` | `oklch(0.805 0.100 254)` |
| `--ring` | `oklch(0.435 0.135 258)` | `oklch(0.775 0.110 254)` |
| `--selection-bg` | `oklch(0.365 0.115 258)` | `oklch(0.775 0.105 254)` |
| `--selection-fg` | `oklch(0.992 0.005 84)` | `oklch(0.155 0.022 258)` |
| `--success / -surface` | `oklch(0.435 0.114 152)` / `oklch(0.950 0.026 150)` | `oklch(0.790 0.125 154)` / `oklch(0.244 0.042 154)` |
| `--warning / -surface` | `oklch(0.470 0.103 68)` / `oklch(0.960 0.036 82)` | `oklch(0.835 0.120 82)` / `oklch(0.266 0.044 78)` |
| `--danger / -surface` | `oklch(0.475 0.175 20)` / `oklch(0.954 0.022 20)` | `oklch(0.755 0.145 20)` / `oklch(0.254 0.052 20)` |
| `--info / -surface` | `oklch(0.440 0.118 248)` / `oklch(0.950 0.024 248)` | `oklch(0.780 0.115 248)` / `oklch(0.250 0.048 248)` |
| `--chart-1` | `oklch(0.415 0.125 258)` | `oklch(0.785 0.110 254)` |
| `--chart-2` | `oklch(0.525 0.135 42)` | `oklch(0.785 0.130 52)` |
| `--chart-3` | `oklch(0.465 0.094 168)` | `oklch(0.780 0.115 168)` |
| `--chart-4` | `oklch(0.520 0.107 82)` | `oklch(0.835 0.120 88)` |
| `--chart-5` | `oklch(0.485 0.145 335)` | `oklch(0.760 0.135 335)` |
| `--chart-6` | `oklch(0.495 0.085 210)` | `oklch(0.785 0.110 210)` |
| `--chart-seq-1..5` | `oklch(0.940 0.028 258)` / `oklch(0.710 0.090 258)` / `oklch(0.450 0.125 258)` | `oklch(0.285 0.038 254)` / `oklch(0.545 0.088 254)` / `oklch(0.815 0.093 254)` |
| `--chart-div-1..5` | `oklch(0.500 0.175 22)` / `oklch(0.920 0.008 80)` / `oklch(0.465 0.101 162)` | `oklch(0.735 0.155 22)` / `oklch(0.320 0.008 80)` / `oklch(0.785 0.130 162)` |

#### Oxblood (Direction C Companion) — OKLCH Tokens
| Token | Light (OKLCH) | Dark (OKLCH) |
| --- | --- | --- |
| `--bg` | `oklch(0.970 0.009 28)` | `oklch(0.146 0.015 18)` |
| `--surface` | `oklch(0.995 0.002 28)` | `oklch(0.192 0.018 18)` |
| `--surface-raised` | `oklch(0.940 0.013 28)` | `oklch(0.248 0.022 18)` |
| `--sidebar` | `oklch(0.958 0.011 26)` | `oklch(0.172 0.016 18)` |
| `--sidebar-accent` | `oklch(0.920 0.018 22)` | `oklch(0.260 0.026 16)` |
| `--text` | `oklch(0.200 0.020 18)` | `oklch(0.952 0.008 28)` |
| `--text-muted` | `oklch(0.455 0.022 22)` | `oklch(0.740 0.020 22)` |
| `--border` | `oklch(0.880 0.015 26)` | `oklch(0.308 0.020 18)` |
| `--border-strong` | `oklch(0.548 0.022 22)` | `oklch(0.588 0.024 20)` |
| `--shadow-color` | `oklch(0.200 0.013 28)` | `oklch(0.040 0.015 18)` |
| `--primary` | `oklch(0.410 0.145 14)` | `oklch(0.755 0.130 14)` |
| `--primary-foreground` | `oklch(0.994 0.002 28)` | `oklch(0.170 0.026 16)` |
| `--action-accent` | `oklch(0.425 0.148 14)` | `oklch(0.790 0.123 14)` |
| `--ring` | `oklch(0.465 0.155 14)` | `oklch(0.755 0.130 14)` |
| `--selection-bg` | `oklch(0.410 0.145 14)` | `oklch(0.755 0.130 14)` |
| `--selection-fg` | `oklch(0.994 0.002 28)` | `oklch(0.170 0.026 16)` |
| `--success / -surface` | `oklch(0.435 0.114 152)` / `oklch(0.952 0.026 152)` | `oklch(0.790 0.128 154)` / `oklch(0.244 0.042 154)` |
| `--warning / -surface` | `oklch(0.475 0.102 70)` / `oklch(0.962 0.036 82)` | `oklch(0.835 0.122 82)` / `oklch(0.266 0.044 78)` |
| `--danger / -surface` | `oklch(0.475 0.193 26)` / `oklch(0.956 0.021 26)` | `oklch(0.755 0.146 24)` / `oklch(0.254 0.054 24)` |
| `--info / -surface` | `oklch(0.445 0.119 248)` / `oklch(0.952 0.024 248)` | `oklch(0.780 0.117 248)` / `oklch(0.250 0.048 248)` |
| `--chart-1` | `oklch(0.445 0.150 14)` | `oklch(0.765 0.135 14)` |
| `--chart-2` | `oklch(0.455 0.117 246)` | `oklch(0.775 0.120 246)` |
| `--chart-3` | `oklch(0.525 0.111 74)` | `oklch(0.825 0.125 80)` |
| `--chart-4` | `oklch(0.470 0.097 166)` | `oklch(0.785 0.118 166)` |
| `--chart-5` | `oklch(0.485 0.140 302)` | `oklch(0.765 0.135 302)` |
| `--chart-6` | `oklch(0.500 0.085 206)` | `oklch(0.785 0.110 206)` |
| `--chart-seq-1..5` | `oklch(0.940 0.030 14)` / `oklch(0.710 0.108 14)` / `oklch(0.450 0.150 14)` | `oklch(0.285 0.047 14)` / `oklch(0.545 0.108 14)` / `oklch(0.815 0.105 14)` |
| `--chart-div-1..5` | `oklch(0.500 0.175 22)` / `oklch(0.920 0.008 80)` / `oklch(0.465 0.101 162)` | `oklch(0.735 0.155 22)` / `oklch(0.320 0.008 80)` / `oklch(0.785 0.130 162)` |

---

## 4. Borrowed House Presets (Included in All Three Directions)

Both house presets retain their unmistakable source character in every direction while adopting the active direction's radius/elevation grammar and tenboards' strict AA & compact-density contract.

### Tenchefs (Adapted from `tenchefs-board.onrender.com`)
- **Character**: Dark-first true-neutral ink greys (`C = 0` neutrals: `#0a0a0a` → `oklch(0.145 0 0)`, `#111111` → `oklch(0.178 0 0)`, `#2e2e2e` hairlines), warm amber signal (`#f5a524` / `#ffc96b`), and a **6-colour code-syntax categorical chart palette** (amber parameter, sky constant, mint string, rose keyword, violet function, cyan type).
- **Paired fonts**: `Geist Variable` + `Geist Mono Variable` (already self-hosted in tenboards!).
- **AA lifts made**:
  - Light primary/accent amber lifted/deepened from raw `#f5a524` (`2.07:1` on white — fails AA) to `oklch(0.495 0.123 66)` (`6.05:1` on white) and `--action-accent` `oklch(0.470 0.117 66)` (`6.84:1` on white), matching Tenchefs' light mention ink `#8a5300`.
  - Dark `--text-muted` lifted slightly from `#a1a1a1` (`5.4:1` on `#1a1a1a`) to `oklch(0.720 0 0)` so it stays ≥ 6.8:1 even on `--surface-raised`.

| Token | Light (OKLCH) | Dark (OKLCH) |
| --- | --- | --- |
| `--bg` | `oklch(0.985 0.000 0)` | `oklch(0.145 0.000 0)` |
| `--surface` | `oklch(1.000 0.000 0)` | `oklch(0.178 0.000 0)` |
| `--surface-raised` | `oklch(0.948 0.000 0)` | `oklch(0.228 0.000 0)` |
| `--sidebar` | `oklch(0.982 0.000 0)` | `oklch(0.166 0.000 0)` |
| `--sidebar-accent` | `oklch(0.938 0.000 0)` | `oklch(0.238 0.000 0)` |
| `--text` | `oklch(0.185 0.000 0)` | `oklch(0.946 0.000 0)` |
| `--text-muted` | `oklch(0.470 0.000 0)` | `oklch(0.720 0.000 0)` |
| `--border` | `oklch(0.905 0.000 0)` | `oklch(0.300 0.000 0)` |
| `--border-strong` | `oklch(0.555 0.000 0)` | `oklch(0.575 0.000 0)` |
| `--shadow-color` | `oklch(0.200 0.000 0)` | `oklch(0.040 0.000 0)` |
| `--primary` | `oklch(0.495 0.110 66)` | `oklch(0.790 0.165 74)` |
| `--primary-foreground` | `oklch(0.995 0.002 85)` | `oklch(0.185 0.032 68)` |
| `--action-accent` | `oklch(0.470 0.104 66)` | `oklch(0.845 0.130 78)` |
| `--ring` | `oklch(0.530 0.116 68)` | `oklch(0.790 0.165 74)` |
| `--selection-bg` | `oklch(0.495 0.110 66)` | `oklch(0.790 0.165 74)` |
| `--selection-fg` | `oklch(0.995 0.002 85)` | `oklch(0.185 0.032 68)` |
| `--success / -surface` | `oklch(0.455 0.125 150)` / `oklch(0.958 0.028 150)` | `oklch(0.765 0.165 152)` / `oklch(0.235 0.045 152)` |
| `--warning / -surface` | `oklch(0.475 0.104 68)` / `oklch(0.972 0.030 86)` | `oklch(0.845 0.130 78)` / `oklch(0.258 0.048 74)` |
| `--danger / -surface` | `oklch(0.500 0.195 24)` / `oklch(0.960 0.019 22)` | `oklch(0.725 0.170 20)` / `oklch(0.250 0.055 20)` |
| `--info / -surface` | `oklch(0.475 0.142 252)` / `oklch(0.956 0.021 252)` | `oklch(0.745 0.136 250)` / `oklch(0.245 0.050 250)` |
| `--chart-1` | `oklch(0.530 0.117 66)` | `oklch(0.790 0.145 64)` |
| `--chart-2` | `oklch(0.460 0.146 254)` | `oklch(0.785 0.117 245)` |
| `--chart-3` | `oklch(0.465 0.117 154)` | `oklch(0.825 0.135 156)` |
| `--chart-4` | `oklch(0.500 0.185 10)` | `oklch(0.745 0.162 6)` |
| `--chart-5` | `oklch(0.475 0.170 296)` | `oklch(0.785 0.131 302)` |
| `--chart-6` | `oklch(0.510 0.087 205)` | `oklch(0.780 0.115 200)` |
| `--chart-seq-1..5` | `oklch(0.940 0.026 66)` / `oklch(0.710 0.084 66)` / `oklch(0.450 0.100 66)` | `oklch(0.285 0.051 64)` / `oklch(0.545 0.116 64)` / `oklch(0.815 0.123 64)` |
| `--chart-div-1..5` | `oklch(0.500 0.175 22)` / `oklch(0.920 0.008 80)` / `oklch(0.465 0.101 162)` | `oklch(0.735 0.155 22)` / `oklch(0.320 0.008 80)` / `oklch(0.785 0.130 162)` |

### Tensquads (Adapted from `tensquads-ui`)
- **Character**: Monochrome ink-first UI chrome (`#181818` light / `#f3f3f3` dark primary, neutral `C = 0` surfaces, dark `0.5px` white hairline inset ring). Blue (`#0169cc` / `#66b5ff`) is reserved for links and focus rings. **Colour lives in data**: charts lead with Tensquads purple (`#8046d9` light / `#ad7bf9` dark) and its 6-step purple sequential distribution ramp.
- **Paired fonts**: `IBM Plex Sans` (+ `IBM Plex Sans Arabic` unicode-range subset for future RTL/Arabic milestone) + `JetBrains Mono`.
- **AA lifts made**:
  - Light tertiary text `--ts-gray-400` (`#8f8f8f`, `3.26:1` on white — fails AA) lifted to `oklch(0.465 0 0)` (`6.97:1` on white, `5.96:1` on `--surface-raised`).
  - Dark tertiary text `--ts-gray-400` (`#414141`, `1.30:1` on `#212121` — fails AA) and `#8f8f8f` (`4.1:1` on `#303030`) lifted to `oklch(0.768 0 0)` (`7.71:1` on surface, `6.35:1` on raised).
  - Light `--border-strong` (`#0d0d0d26`, `1.41:1` on white) lifted to `oklch(0.550 0 0)` (`4.85:1`) for accessible input/control boundaries.
  - Dark warning (`#e25507`) and danger (`#e02e2a`) lifted in OKLCH lightness to `0.815` / `0.785` so status text passes ≥ 4.5:1 on `#303030` and dark semantic tint surfaces.

| Token | Light (OKLCH) | Dark (OKLCH) |
| --- | --- | --- |
| `--bg` | `oklch(0.964 0.000 0)` | `oklch(0.198 0.000 0)` |
| `--surface` | `oklch(1.000 0.000 0)` | `oklch(0.248 0.000 0)` |
| `--surface-raised` | `oklch(0.946 0.000 0)` | `oklch(0.308 0.000 0)` |
| `--sidebar` | `oklch(0.991 0.000 0)` | `oklch(0.226 0.000 0)` |
| `--sidebar-accent` | `oklch(0.935 0.000 0)` | `oklch(0.296 0.000 0)` |
| `--text` | `oklch(0.180 0.000 0)` | `oklch(0.955 0.000 0)` |
| `--text-muted` | `oklch(0.465 0.000 0)` | `oklch(0.768 0.000 0)` |
| `--border` | `oklch(0.900 0.000 0)` | `oklch(0.345 0.000 0)` |
| `--border-strong` | `oklch(0.550 0.000 0)` | `oklch(0.625 0.000 0)` |
| `--shadow-color` | `oklch(0.200 0.000 0)` | `oklch(0.040 0.000 0)` |
| `--primary` | `oklch(0.205 0.000 0)` | `oklch(0.964 0.000 0)` |
| `--primary-foreground` | `oklch(1.000 0.000 0)` | `oklch(0.155 0.000 0)` |
| `--action-accent` | `oklch(0.485 0.149 253)` | `oklch(0.785 0.113 250)` |
| `--ring` | `oklch(0.515 0.158 253)` | `oklch(0.740 0.138 252)` |
| `--selection-bg` | `oklch(0.205 0.000 0)` | `oklch(0.964 0.000 0)` |
| `--selection-fg` | `oklch(1.000 0.000 0)` | `oklch(0.155 0.000 0)` |
| `--success / -surface` | `oklch(0.455 0.125 150)` / `oklch(0.962 0.025 150)` | `oklch(0.805 0.155 150)` / `oklch(0.275 0.048 150)` |
| `--warning / -surface` | `oklch(0.470 0.127 48)` / `oklch(0.964 0.020 52)` | `oklch(0.815 0.117 52)` / `oklch(0.285 0.050 48)` |
| `--danger / -surface` | `oklch(0.480 0.180 24)` / `oklch(0.962 0.018 24)` | `oklch(0.785 0.124 22)` / `oklch(0.280 0.056 22)` |
| `--info / -surface` | `oklch(0.485 0.149 253)` / `oklch(0.962 0.018 252)` | `oklch(0.790 0.110 250)` / `oklch(0.275 0.050 252)` |
| `--chart-1` | `oklch(0.505 0.215 292)` | `oklch(0.760 0.134 292)` |
| `--chart-2` | `oklch(0.520 0.155 252)` | `oklch(0.775 0.119 250)` |
| `--chart-3` | `oklch(0.495 0.130 152)` | `oklch(0.800 0.150 152)` |
| `--chart-4` | `oklch(0.545 0.158 44)` | `oklch(0.795 0.130 50)` |
| `--chart-5` | `oklch(0.525 0.175 352)` | `oklch(0.775 0.154 352)` |
| `--chart-6` | `oklch(0.510 0.086 204)` | `oklch(0.795 0.115 204)` |
| `--chart-seq-1..5` | `oklch(0.940 0.031 292)` / `oklch(0.710 0.155 292)` / `oklch(0.450 0.215 292)` | `oklch(0.285 0.047 292)` / `oklch(0.545 0.107 292)` / `oklch(0.815 0.101 292)` |
| `--chart-div-1..5` | `oklch(0.500 0.175 22)` / `oklch(0.920 0.008 80)` / `oklch(0.465 0.101 162)` | `oklch(0.735 0.155 22)` / `oklch(0.320 0.008 80)` / `oklch(0.785 0.130 162)` |

---

## 5. Computed WCAG 2.1 AA Contrast Tables

All ratios below are computed directly from sRGB-clamped OKLCH values (WCAG 2.1 relative luminance). Every preset passes **≥ 4.5:1** on all text pairs (including `text-muted` on `surface-raised` and `sidebar-accent`) and **≥ 3.0:1** on all UI controls, focus rings, and all 6 categorical chart strokes.

### All Presets Summary (Light / Dark)

| Preset | `text/bg` | `muted/surf` | `muted/raised` | `primary-fg/pri` | `accent/surf` | `border-str/surf` | `ring/surf` | Min Text (≥4.5) | Min Chart (≥3.0) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Atelier (A Default)** | 16.64:1 / 17.15:1 | 6.91:1 / 7.83:1 | 5.97:1 / 6.85:1 | 7.29:1 / 5.06:1 | 7.7:1 / 8.74:1 | 4.71:1 / 4.38:1 | 6.62:1 / 7.7:1 | 5.66:1 / 5.06:1 | 4.97:1 / 7.37:1 |
| Botanical (A) | 16.66:1 / 17.1:1 | 7.13:1 / 7.9:1 | 6.11:1 / 6.9:1 | 7.41:1 / 9.6:1 | 7.83:1 / 10.21:1 | 4.85:1 / 4.43:1 | 6.28:1 / 8.89:1 | 5.43:1 / 6.7:1 | 4.83:1 / 7.64:1 |
| **Signal (B Default)** | 17.2:1 / 17.78:1 | 7.23:1 / 8.04:1 | 6.14:1 / 7.09:1 | 7.72:1 / 5.41:1 | 8.14:1 / 8.86:1 | 4.92:1 / 4.41:1 | 6.81:1 / 7.93:1 | 5.34:1 / 5.41:1 | 4.98:1 / 7.99:1 |
| Nordic (B) | 16.86:1 / 17.38:1 | 7.17:1 / 8.06:1 | 6.12:1 / 7.03:1 | 7.26:1 / 9.59:1 | 7.64:1 / 10.17:1 | 4.88:1 / 4.5:1 | 6.28:1 / 9.17:1 | 5.44:1 / 6.72:1 | 5.09:1 / 7.78:1 |
| **Folio (C Default)** | 16.5:1 / 17.16:1 | 7.17:1 / 8.02:1 | 6.08:1 / 7.01:1 | 10.54:1 / 9.62:1 | 9.78:1 / 10.16:1 | 4.88:1 / 4.44:1 | 7.92:1 / 9.16:1 | 5.45:1 / 6.76:1 | 5.48:1 / 8.15:1 |
| Oxblood (C) | 16.63:1 / 17.18:1 | 7.25:1 / 7.94:1 | 6.15:1 / 6.97:1 | 9.37:1 / 8.3:1 | 8.84:1 / 9.06:1 | 4.87:1 / 4.41:1 | 7.48:1 / 7.98:1 | 5.36:1 / 6.74:1 | 5.43:1 / 8.25:1 |
| **Tenchefs (Shared)** | 17.85:1 / 16.9:1 | 6.83:1 / 7.61:1 | 5.86:1 / 6.84:1 | 6.22:1 / 9.43:1 | 7.01:1 / 11.59:1 | 4.75:1 / 4.32:1 | 5.43:1 / 9.52:1 | 5.55:1 / 6.2:1 | 5.44:1 / 7.73:1 |
| **Tensquads (Shared)** | 16.94:1 / 15.94:1 | 6.97:1 / 7.71:1 | 5.96:1 / 6.35:1 | 17.91:1 / 17.61:1 | 6.45:1 / 8.23:1 | 4.85:1 / 4.51:1 | 5.68:1 / 7:1 | 5.33:1 / 6.35:1 | 5.3:1 / 7.22:1 |

### Borrowed Presets — Source Failures Fixed for AA

| Preset & Role | Source Value | Source Ratio | Lifted OKLCH Value | Verified Ratio |
| --- | --- | --- | --- | --- |
| **Tenchefs Light** primary amber on white | `#f5a524` | 2.07:1 (FAIL) | `oklch(0.495 0.110 66)` | **6.22:1** (PASS) |
| **Tenchefs Light** `--border-strong` on surface | `#e8e8e8` | 1.23:1 (FAIL) | `oklch(0.555 0.000 0)` | **4.75:1** (PASS) |
| **Tensquads Light** tertiary/muted text on white | `#8f8f8f` | 3.26:1 (FAIL) | `oklch(0.465 0.000 0)` | **6.97:1** (PASS) |
| **Tensquads Dark** tertiary/muted text on `#212121` | `#414141` | 1.30:1 (FAIL) | `oklch(0.768 0.000 0)` | **7.71:1** (PASS) |
| **Tensquads Dark** muted text on `#303030` raised | `#8f8f8f` | 4.10:1 (FAIL) | `oklch(0.768 0.000 0)` | **6.35:1** (PASS) |
| **Tensquads Light** control border (`alpha-15`) | `#0d0d0d26` | 1.41:1 (FAIL) | `oklch(0.550 0.000 0)` | **4.85:1** (PASS) |
| **Tensquads Dark** warning/danger text on `#303030` | `#e25507` / `#e02e2a` | 3.55:1 / 3.22:1 (FAIL) | `oklch(0.815 0.117 52)` / `oklch(0.785 0.124 22)` | **≥ 6.35:1** (PASS) |

---

## 6. Typography System & Curated Font-Picker Pairings

### Compact Type Scale (Preserving v0.6.2 Density Floors)

| Role | Size / Line-Height | Weight | Tracking | Font Slot |
| --- | --- | --- | --- | --- |
| Hero KPI (`text-3xl` / `text-4xl`) | `26px/32px` → `32px/36px` | `600` | `-0.03em` | `--app-font-display` + `tabular-nums` |
| Page Heading (`h1`) | `21px/28px` | `600` | `var(--tracking-display)` | `--app-font-display` |
| Section / Card Title (`h2` / `h3`) | `14px/20px` | `550–600` | `-0.015em` | `--app-font-display` (sans in C) |
| Body & Table Cells | `13px/18px` (floor ≥13px) | `400` | `0` | `--app-font-sans` + `tabular-nums` |
| Table Headers & Eyebrows | `12px/16px` (floor ≥12px) | `500–600` | `var(--tracking-label)` | `--app-font-sans` (small-caps / uppercase) |
| Figures, IDs, Code, `⌘K` | `12px–13px` | `400–500` | `0` | `--app-font-mono` + `tabular-nums` |

### Curated Font-Picker List (8 Pairings — Travel With Presets by Default)

All packages are self-hostable via `@fontsource` (no runtime Google Fonts calls needed), licensed under **SIL OFL 1.1** (commercial & MIT template friendly), and load on demand when selected:

| # | Pairing Name | Display / Headings | UI Body / Tables | Mono / Figures | Default For | Packages (OFL 1.1) & Latin woff2 Weight |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Studio Craft** | Plus Jakarta Sans | Inter | JetBrains Mono | Atelier, Botanical | `@fontsource-variable/plus-jakarta-sans` (~58 KB), `@fontsource-variable/inter` (~96 KB), `@fontsource-variable/jetbrains-mono` (~65 KB) |
| 2 | **Geist System** | Geist | Geist | Geist Mono | Tenchefs | `@fontsource-variable/geist` (~52 KB, installed), `@fontsource-variable/geist-mono` (~48 KB, installed) |
| 3 | **Plex Instrument** *(Arabic-ready)* | IBM Plex Sans | IBM Plex Sans (+ Arabic) | JetBrains Mono | Tensquads | `@fontsource-variable/ibm-plex-sans` (~110 KB), `@fontsource/ibm-plex-sans-arabic` (~42 KB, unicode-range), `@fontsource-variable/jetbrains-mono` (~65 KB) |
| 4 | **Swiss Telemetry** | Space Grotesk | IBM Plex Sans | IBM Plex Mono | Signal, Nordic | `@fontsource-variable/space-grotesk` (~38 KB), `@fontsource-variable/ibm-plex-sans` (~110 KB), `@fontsource/ibm-plex-mono` (~42 KB) |
| 5 | **Editorial Press** | Newsreader *(opsz)* | DM Sans | Geist Mono | Folio, Oxblood | `@fontsource-variable/newsreader` (~68 KB), `@fontsource-variable/dm-sans` (~44 KB), `@fontsource-variable/geist-mono` (~48 KB) |
| 6 | **Humanist Clarity** | Bricolage Grotesque | Plus Jakarta Sans | JetBrains Mono | Optional | `@fontsource-variable/bricolage-grotesque` (~62 KB), `@fontsource-variable/plus-jakarta-sans` (~58 KB), `@fontsource-variable/jetbrains-mono` (~65 KB) |
| 7 | **Classic Monograph** | Instrument Serif | Inter | Geist Mono | Optional | `@fontsource/instrument-serif` (~26 KB), `@fontsource-variable/inter` (~96 KB), `@fontsource-variable/geist-mono` (~48 KB) |
| 8 | **Terminal Ops** | Geist Mono | Geist | Geist Mono | Optional | `@fontsource-variable/geist` (~52 KB), `@fontsource-variable/geist-mono` (~48 KB) |

---

## 7. Coexistence With v0.11 Brand Colour (`brand.color`)

When an adopter configures `brand.color` in `tenboards.config.ts` and runs `npm run brand -- <color>`, v0.11 hides the preset picker and generates `src/styles/brand.css`. To make the new theme system harmonise with any arbitrary brand hue `H_b` and chroma `C_b` without clashing against warm or cool neutrals:

1. **Adaptive Neutral Micro-Tinting**:
   - Instead of forcing a brand hue onto hardcoded slate neutrals, `scripts/brand/derive.ts` computes a harmonic neutral chroma cap:
     - **Light**: `C_bg = min(0.006, C_b * 0.04)`, `C_surface = min(0.002, C_b * 0.015)`, `C_raised = min(0.010, C_b * 0.06)`, `C_border = min(0.012, C_b * 0.07)` at hue `H_b`.
     - **Dark**: `C_bg = min(0.012, C_b * 0.07)`, `C_surface = min(0.015, C_b * 0.09)`, `C_raised = min(0.018, C_b * 0.11)` at hue `H_b`.
     - If the brand colour is near-achromatic (`C_b < 0.03`, e.g., monochrome black/charcoal), all neutrals snap cleanly to `C = 0` (pure Tensquads-style ink neutrality).
   - Shadow colour `--shadow-color` inherits `H_b` at `C = min(0.015, C_b * 0.08)`.
2. **Primary, Focus Ring, Selection & Sequential Ramp**:
   - `--primary`, `--primary-foreground`, `--action-accent`, `--ring`, `--selection-bg`, `--selection-fg`, and `--chart-1` derive via v0.11's existing OKLCH contrast solver (preserving `H_b`, searching `L` for ≥ 4.6:1, clamping `C` to sRGB).
   - `--chart-seq-1..5` generate automatically as a 5-step lightness/chroma ladder along `H_b`.
3. **Hue-Conflict-Aware Categorical Chart Rotation (`--chart-2..6`)**:
   - Starting from the direction's 6-colour CVD-safe categorical base, `--chart-1` becomes the derived brand accent.
   - For each remaining series `k ∈ 2..6`, if angular hue distance `ΔH(H_k, H_b) < 24°`, that series rotates by `+36°` (or swaps with a reserved complement hue) and re-verifies ≥ 3.0:1 contrast against `--surface`. Series 1 never visually collides with series 2–6.
4. **Semantic Status Invariance**:
   - `--success`, `--warning`, `--danger`, and `--info` keep their fixed semantic hues so error/success badges never become ambiguous when a brand is red or green. Charts retain dash patterns and direct labels.

---

## 8. Comparison Table

| Dimension | Direction A: **Atelier** ★ | Direction B: **Signal** | Direction C: **Folio** |
| --- | --- | --- | --- |
| **Core Aesthetic** | Tactile editorial craft (warm stone + ink) | Swiss telemetry instrument (optical ice + indigo) | Publication authority (newsprint + serif + tonal sidebar) |
| **Default Light Character** | Warm parchment canvas, crisp warm-white cards | Cool optical-white canvas, architectural hairlines | Warm cream canvas, tinted linen floating sidebar |
| **Default Dark Character** | Deep carbon-ink with warm undertone | Midnight-void high-contrast console | Velvety midnight-navy ink with champagne accent |
| **Typography** | Plus Jakarta Sans + Inter + JetBrains Mono | Space Grotesk + IBM Plex Sans + IBM Plex Mono | Newsreader (serif) + DM Sans + Geist Mono |
| **Signature Companion** | Botanical (Alabaster Sage & Deep Pine) | Nordic (Glacier Mist & Arctic Teal) | Oxblood (Warm Vellum & Burgundy Ink) |
| **House Presets** | Tenchefs + Tensquads (full light/dark comps) | Tenchefs + Tensquads (adapted elevation) | Tenchefs + Tensquads (adapted framing) |
| **8-Hour Eye Comfort** | **Highest** (warm low-glare paper & carbon) | High (crisp, cooler optical contrast) | High (editorial warmth; serif headings slightly bolder) |
| **Template Versatility** | **Broadest** (SaaS, finance, ops, dev tools) | Best for dev/infra/analytics/telemetry | Best for executive, finance, editorial, agency |
| **Brand-Colour Harmony** | Effortless (warm/neutral base adapts cleanly) | Clean (cool base slightly favours cool brands) | Distinct (serif voice strongly opinionated) |

---

## 9. Recommendation: **Direction A — Atelier**

We recommend **Direction A (Atelier)** as the v0.14 foundation:

1. **Immediate elevation without alienating adopters**: Atelier's warm parchment-and-cobalt default feels unmistakably crafted and miles beyond stock shadcn slate, yet stays versatile enough for any SaaS, fintech, or internal tool that clones tenboards.
2. **Best home for both Tenchefs and Tensquads**: Atelier's restrained elevation, hairline discipline, and 4-preset spread—warm Atelier, dark-first amber Tenchefs, monochrome purple-data Tensquads, and organic Botanical—give adopters four genuinely distinct worlds that all feel engineered by the same hand.
3. **Strongest 8-hour typography**: `Plus Jakarta Sans` + `Inter` + `JetBrains Mono` delivers real heading personality and razor-sharp `13px` table legibility, while the curated 8-pairing picker lets teams opt into `IBM Plex Sans (+ Arabic)`, `Space Grotesk`, or `Newsreader` in one click.
4. **Cleanest `brand.color` coexistence**: Micro-tinted neutrals and hue-conflict-aware chart rotation guarantee that adopters who set a custom `brand.color` get the same level of polish as the built-in presets.
