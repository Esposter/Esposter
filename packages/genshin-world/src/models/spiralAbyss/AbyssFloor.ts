import type { AbyssChamber } from "#src/models/spiralAbyss/AbyssChamber";

import { abyssChamberSchema } from "#src/models/spiralAbyss/AbyssChamber";
import { ABYSS_FLOOR_CHAMBER_COUNT } from "#src/services/spiralAbyss/constants";
import { z } from "zod";

// A floor of the Spiral Abyss: its place in the twelve, its three chambers, the teams each chamber takes (one, or two
// For the two halves of a chamber, which share one clock), and the stars its three chambers must hold for the floor
// Above
export interface AbyssFloor {
  chambers: AbyssChamber[];
  id: number;
  index: number;
  teamCount: number;
  unlockStarCount: number;
}

export const abyssFloorSchema = z.object({
  chambers: z.array(abyssChamberSchema).length(ABYSS_FLOOR_CHAMBER_COUNT),
  id: z.int().positive(),
  index: z.int().positive(),
  teamCount: z.int().positive(),
  unlockStarCount: z.int().positive(),
}) satisfies z.ZodType<AbyssFloor>;
