import type { ThemeContext, ThemeDescriptor } from "./contracts";

export const themeDescriptors: Record<ThemeContext, ThemeDescriptor> = {
  content: {
    id: "content",
    label: "Content Theme",
    description: "User-facing content surfaces with brand warmth and reading-first rhythm.",
    defaultSurface: "content"
  },
  workspace: {
    id: "workspace",
    label: "Workspace Theme",
    description: "Creator and admin workspace optimized for density, clarity and operational speed.",
    defaultSurface: "workspace"
  }
};

export function getThemeDataAttributes(theme: ThemeContext) {
  return {
    "data-ui-theme": theme,
    "data-ui-surface": themeDescriptors[theme].defaultSurface
  };
}
