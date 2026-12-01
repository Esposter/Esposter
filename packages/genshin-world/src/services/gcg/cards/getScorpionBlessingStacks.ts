import type { GcgSideState } from "#src/models/gcg/GcgSideState";

import { findScorpionBlessing } from "#src/services/gcg/cards/findScorpionBlessing";

// The stacks of Scorpion Blessing a side holds, each of which adds 1 DMG to the damage of the Burning Assault
export const getScorpionBlessingStacks = (side: GcgSideState): number => findScorpionBlessing(side)?.counter ?? 0;
