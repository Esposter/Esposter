export const BREAKPOINTS = { lg: 1280, md: 960, sm: 600, xl: 1920, xs: 0, xxl: 2560 } as const;
// Smallest first, the order the thresholds apply and UnoCSS emits them in
export const BREAKPOINT_ORDER = ["xs", "sm", "md", "lg", "xl", "xxl"] as const;

export const UNOCSS_BREAKPOINTS = Object.fromEntries(BREAKPOINT_ORDER.map((name) => [name, `${BREAKPOINTS[name]}px`]));
