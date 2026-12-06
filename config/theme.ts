/**
 * Centralized typography (Inter, 10px–18px) and color token configuration.
 * Components must consume font sizes and colors from this config rather than
 * hardcoding fixed pixel/Tailwind font sizes or hex values.
 */

export type FontSizeKey = "xxs" | "xs" | "sm" | "md" | "l" | "xl";

export interface FontSizeToken {
  px: number;
  px2xl: number;
  lineHeight: string;
  className: string;
  cssVar: string;
}

/**
 * Strictly bounded between 10px and 18px across xl and 2xl viewports.
 * Actual values are bound to CSS variables in app/globals.css for responsive scaling.
 */
export const fontSizes: Record<FontSizeKey, FontSizeToken> = {
  xxs: {
    px: 10,
    px2xl: 10.5,
    lineHeight: "1.35",
    className: "text-token-xxs",
    cssVar: "var(--fs-xxs)",
  },
  xs: {
    px: 11,
    px2xl: 11.5,
    lineHeight: "1.4",
    className: "text-token-xs",
    cssVar: "var(--fs-xs)",
  },
  sm: {
    px: 12,
    px2xl: 12.5,
    lineHeight: "1.45",
    className: "text-token-sm",
    cssVar: "var(--fs-sm)",
  },
  md: {
    px: 13,
    px2xl: 14,
    lineHeight: "1.45",
    className: "text-token-md",
    cssVar: "var(--fs-md)",
  },
  l: {
    px: 15,
    px2xl: 16,
    lineHeight: "1.4",
    className: "text-token-l",
    cssVar: "var(--fs-l)",
  },
  xl: {
    px: 18,
    px2xl: 18,
    lineHeight: "1.2",
    className: "text-token-xl",
    cssVar: "var(--fs-xl)",
  },
} as const;

export const themeColors = {
  surface: {
    canvas: "var(--color-canvas)",
    card: "var(--color-surface-card)",
    tile: "var(--color-surface-tile)",
    tileHover: "var(--color-surface-tile-hover)",
    sidebarFooter: "var(--color-sidebar-footer)",
    segmentedTrack: "var(--color-segmented-track)",
  },
  border: {
    subtle: "var(--color-border-subtle)",
    input: "var(--color-border-input)",
  },
  text: {
    primary: "var(--color-text-primary)",
    secondary: "var(--color-text-secondary)",
    muted: "var(--color-text-muted)",
    subtle: "var(--color-text-subtle)",
    inverse: "var(--color-text-inverse)",
  },
  brand: {
    primary: "var(--color-brand-primary)",
    primaryHover: "var(--color-brand-primary-hover)",
    tint: "var(--color-brand-tint)",
    text: "var(--color-brand-text)",
  },
  control: {
    darkBg: "var(--color-dark-pill)",
    darkBgHover: "var(--color-dark-pill-hover)",
    darkText: "var(--color-text-inverse)",
  },
  status: {
    holidayBg: "var(--color-status-holiday)",
    holidayText: "var(--color-text-inverse)",
    woffBg: "var(--color-status-woff-bg)",
    woffText: "var(--color-status-woff-text)",
    working: "var(--color-status-working)",
    wfh: "var(--color-status-wfh)",
    leave: "var(--color-status-leave)",
    notInYetBg: "var(--color-status-not-in-yet-bg)",
    notInYetText: "var(--color-status-not-in-yet-text)",
    inBg: "var(--color-status-in)",
    outBg: "var(--color-status-out)",
  },
  headerBadges: {
    clockInBg: "var(--color-badge-clockin-bg)",
    clockInText: "var(--color-badge-clockin-text)",
    workedBg: "var(--color-badge-worked-bg)",
    workedText: "var(--color-badge-worked-text)",
    clockOutBg: "var(--color-badge-clockout-bg)",
    clockOutText: "var(--color-badge-clockout-text)",
  },
} as const;

export const themeConfig = {
  fontFamily: {
    sans: "var(--font-inter), Inter, system-ui, -apple-system, sans-serif",
  },
  fontSize: fontSizes,
  colors: themeColors,
  layout: {
    sidebarWidthXl: "236px",
    sidebarWidth2xl: "260px",
    sidebarCollapsedWidth: "74px",
    rightPanelWidthXl: "352px",
    rightPanelWidth2xl: "392px",
  },
} as const;
