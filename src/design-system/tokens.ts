import type { TokenCategoryDescriptor } from "./contracts";

export const tokenCategories: TokenCategoryDescriptor[] = [
  {
    id: "color",
    label: "Color",
    description: "Semantic colors for brand, text, borders, feedback states and surfaces."
  },
  {
    id: "typography",
    label: "Typography",
    description: "Font families, size scale, line-height scale and weight tokens."
  },
  {
    id: "spacing",
    label: "Spacing",
    description: "Shared spacing rhythm for component padding, layout gaps and page sections."
  },
  {
    id: "layout",
    label: "Layout",
    description: "Container width, gutters, sidebar width and grid columns for content and workspace shells."
  },
  {
    id: "radius",
    label: "Radius",
    description: "Corner radius presets for cards, controls, dialogs and shells."
  },
  {
    id: "shadow",
    label: "Shadow",
    description: "Depth tokens aligned to content cards and workspace elevation."
  },
  {
    id: "motion",
    label: "Motion",
    description: "Transition timing and easing for interactive states and surface changes."
  },
  {
    id: "breakpoint",
    label: "Breakpoint",
    description: "Shared responsive breakpoints for content and workspace shells."
  },
  {
    id: "zIndex",
    label: "Z Index",
    description: "Layer order for nav, overlays, drawers, dialogs and toast surfaces."
  }
];

export const tokenRegistry = {
  color: {
    bgApp: "--ds-color-bg-app",
    bgSurface: "--ds-color-bg-surface",
    bgElevated: "--ds-color-bg-elevated",
    textPrimary: "--ds-color-text-primary",
    textSecondary: "--ds-color-text-secondary",
    borderDefault: "--ds-color-border-default",
    brandPrimary: "--ds-color-brand-primary",
    brandSecondary: "--ds-color-brand-secondary",
    success: "--ds-color-success",
    warning: "--ds-color-warning",
    danger: "--ds-color-danger"
  },
  typography: {
    fontBody: "--ds-font-family-body",
    fontDisplay: "--ds-font-family-display",
    fontMono: "--ds-font-family-mono",
    fontWeightRegular: "--ds-font-weight-regular",
    fontWeightMedium: "--ds-font-weight-medium",
    fontWeightSemibold: "--ds-font-weight-semibold",
    fontWeightBold: "--ds-font-weight-bold",
    letterSpacingTight: "--ds-letter-spacing-tight",
    letterSpacingEyebrow: "--ds-letter-spacing-eyebrow",
    textSm: "--ds-font-size-sm",
    textMd: "--ds-font-size-md",
    textLg: "--ds-font-size-lg",
    leadingMd: "--ds-line-height-md"
  },
  spacing: {
    xs: "--ds-space-2",
    sm: "--ds-space-3",
    md: "--ds-space-4",
    lg: "--ds-space-6",
    xl: "--ds-space-8"
  },
  layout: {
    gutterMobile: "--ds-layout-gutter-mobile",
    gutterTablet: "--ds-layout-gutter-tablet",
    gutterDesktop: "--ds-layout-gutter-desktop",
    containerContent: "--ds-layout-container-content",
    containerContentWide: "--ds-layout-container-content-wide",
    containerWorkspace: "--ds-layout-container-workspace",
    sidebarContent: "--ds-layout-sidebar-content",
    sidebarWorkspace: "--ds-layout-sidebar-workspace",
    gridColumnsMobile: "--ds-grid-columns-mobile",
    gridColumnsTablet: "--ds-grid-columns-tablet",
    gridColumnsDesktop: "--ds-grid-columns-desktop"
  },
  radius: {
    sm: "--ds-radius-sm",
    md: "--ds-radius-md",
    lg: "--ds-radius-lg",
    xl: "--ds-radius-xl",
    pill: "--ds-radius-pill"
  },
  shadow: {
    sm: "--ds-shadow-sm",
    md: "--ds-shadow-md",
    lg: "--ds-shadow-lg"
  },
  motion: {
    fast: "--ds-motion-fast",
    normal: "--ds-motion-normal",
    slow: "--ds-motion-slow",
    easeStandard: "--ds-ease-standard"
  },
  breakpoint: {
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
    xxl: "1440px"
  },
  zIndex: {
    nav: "--ds-z-nav",
    dropdown: "--ds-z-dropdown",
    drawer: "--ds-z-drawer",
    modal: "--ds-z-modal",
    toast: "--ds-z-toast"
  }
} as const;
