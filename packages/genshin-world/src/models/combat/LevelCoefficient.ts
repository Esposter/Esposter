import { z } from "zod";

// A level's coefficients as the game's element coefficient table gives them: a character's reaction multiplier, an
// Enemy's or the environment's, and a Crystallize shield's health before Elemental Mastery
export interface LevelCoefficient {
  characterLevelMultiplier: number;
  crystallizeShieldHealth: number;
  enemyLevelMultiplier: number;
  level: number;
}

export const levelCoefficientSchema = z.object({
  characterLevelMultiplier: z.number().positive(),
  crystallizeShieldHealth: z.number().positive(),
  enemyLevelMultiplier: z.number().positive(),
  level: z.int().positive(),
}) satisfies z.ZodType<LevelCoefficient>;
