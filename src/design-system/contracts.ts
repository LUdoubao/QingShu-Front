export const THEME_CONTEXTS = ["content", "workspace"] as const;
export const COMPONENT_STATES = [
  "default",
  "hover",
  "focus",
  "active",
  "disabled",
  "loading",
  "error"
] as const;
export const DENSITY_PRESETS = ["comfortable", "compact"] as const;

export type ThemeContext = (typeof THEME_CONTEXTS)[number];
export type ComponentState = (typeof COMPONENT_STATES)[number];
export type DensityPreset = (typeof DENSITY_PRESETS)[number];

export interface ThemeDescriptor {
  id: ThemeContext;
  label: string;
  description: string;
  defaultSurface: "content" | "workspace";
}

export interface TokenCategoryDescriptor {
  id:
    | "color"
    | "typography"
    | "spacing"
    | "radius"
    | "shadow"
    | "motion"
    | "breakpoint"
    | "zIndex";
  label: string;
  description: string;
}
