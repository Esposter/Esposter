// The workspace packages the parity page imports, whose builds a page started before them does not reflect
export const PARITY_PAGE_PACKAGES = ["genshin-engine", "genshin-interface", "genshin-text"] as const;
// Allow small changes in visibility within the world benchmark's warm-up and measured frames.
export const WORLD_DRAW_TOLERANCE = 0.02;
