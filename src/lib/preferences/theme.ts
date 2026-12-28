const THEME_MODE_OPTIONS = [
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
  { label: "System", value: "system" },
] as const;

export const THEME_MODE_VALUES = THEME_MODE_OPTIONS.map((o) => o.value);
export type ThemeMode = (typeof THEME_MODE_VALUES)[number];
export type ResolvedThemeMode = "light" | "dark";

// --- generated:themePresets:start ---

export const THEME_PRESET_OPTIONS = [
  {
    label: "Cobalt",
    value: "default",
    primary: {
      light: "#0b57f0",
      dark: "#7aa7ff",
    },
  },
  {
    label: "Violet",
    value: "violet",
    primary: {
      light: "#6435e9",
      dark: "#a993ff",
    },
  },
  {
    label: "Emerald",
    value: "emerald",
    primary: {
      light: "#007a52",
      dark: "#34d399",
    },
  },
  {
    label: "Studio",
    value: "studio",
    primary: {
      light: "#4b5bd6",
      dark: "#8e9af3",
    },
  },
] as const;

export const THEME_PRESET_VALUES = THEME_PRESET_OPTIONS.map((p) => p.value);

export type ThemePreset = (typeof THEME_PRESET_OPTIONS)[number]["value"];

// --- generated:themePresets:end ---
