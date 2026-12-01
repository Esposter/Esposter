import { MAX_WEAPON_REFINEMENT } from "#src/services/weapon/constants";
import { z } from "zod";

// A weapon the player has, by its data's id, and how far it has grown: its level, the EXP it holds towards the next
// Level, its ascension phase, and its refinement rank from one to five
export interface Weapon {
  ascension: number;
  experience: number;
  id: number;
  level: number;
  refinement: number;
}

export const weaponSchema = z.object({
  ascension: z.int().nonnegative(),
  experience: z.int().nonnegative(),
  id: z.int().positive(),
  level: z.int().positive(),
  refinement: z.int().positive().max(MAX_WEAPON_REFINEMENT),
}) satisfies z.ZodType<Weapon>;
