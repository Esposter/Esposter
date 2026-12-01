import { ReactionType } from "#src/models/combat/ReactionType";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";

export const CONSTELLATION_1_START_FRAMES = 3;
export const CONSTELLATION_1_TALENT_MULTIPLIER = 0.5;
export const CONSTELLATION_4_ATTACK_BONUS = 0.25;
export const CONSTELLATION_4_SECONDS = 10;
export const CONSTELLATION_6_ELECTRO_DAMAGE_BONUS = 0.06;
export const CONSTELLATION_6_SECONDS = 8;
export const CONSTELLATION_2_CHANCE = 0.5;
export const CONSTELLATION_2_COOLDOWN_ID = "keqing-constellation-2-cooldown";
export const CONSTELLATION_2_COOLDOWN_SECONDS = 5;
export const CONSTELLATION_2_PARTICLE_DELAY_ID = "keqing-constellation-2-particle-delay";
export const CONSTELLATION_2_PARTICLE_DELAY_SECONDS = toKitSeconds(100);
// The reactions Constellation 4 counts, as gcsim subscribes to them: the Electro ones, and Hyperbloom, which gcsim
// Counts whatever its element. Swirl and Crystallize count only when they are Electro
export const CONSTELLATION_4_REACTIONS: ReadonlySet<ReactionType> = new Set([
  ReactionType.Aggravate,
  ReactionType.ElectroCharged,
  ReactionType.Hyperbloom,
  ReactionType.LunarCharged,
  ReactionType.Overloaded,
  ReactionType.Quicken,
  ReactionType.Superconduct,
]);
