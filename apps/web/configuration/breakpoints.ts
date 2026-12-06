export const BREAKPOINTS = { lg: 1280, md: 960, sm: 600, xl: 1920, xs: 0, xxl: 2560 } as const;
// Smallest first, the order the thresholds apply and UnoCSS emits them in
const BREAKPOINT_ENTRIES = Object.entries(BREAKPOINTS).toSorted(([, left], [, right]) => left - right);
export const BREAKPOINT_ORDER = BREAKPOINT_ENTRIES.map(([name]) => name);

export const UNOCSS_BREAKPOINTS = Object.fromEntries(BREAKPOINT_ENTRIES.map(([name, width]) => [name, `${width}px`]));
