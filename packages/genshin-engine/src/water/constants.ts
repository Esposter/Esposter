// The river ribbon's per-vertex foam its bends gather, which the water material reads where a river passes it
export const RIVER_BEND_FOAM_ATTRIBUTE = "bendFoam";
// A bend gathers full foam on its outer bank where its radius is as small as this many of the river's widths, and less
// In proportion past it. Provisional: fitted to the foam a recording of a bending river shows on its outer bank
export const BEND_FOAM_FULL_RADIUS_WIDTHS = 2;
// The level given where a place has no water, far under any ground, so nothing on it swims, drowns or is hidden
export const NO_WATER_LEVEL = -10_000;
