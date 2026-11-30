import { ReactionType } from "#src/models/combat/ReactionType";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";

// Constellation 1: the recast adds an Electro hit of 50% of ATK 3 frames into it and another at its own hitmark.
// As gcsim v2.47.2 (MIT) keqing/skill.go gives them, the wiki's point-blank range is not checked either
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/keqing/skill.go
export const CONSTELLATION_1 = 1;
export const CONSTELLATION_1_START_FRAMES = 3;
export const CONSTELLATION_1_TALENT_MULTIPLIER = 0.5;
// Constellation 4: an Electro-related reaction Keqing triggers gives her 25% ATK for 10 seconds, as gcsim v2.47.2 (MIT)
// The cons.go and keqing.go files give it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/keqing/cons.go
export const CONSTELLATION_4 = 4;
export const CONSTELLATION_4_ATTACK_BONUS = 0.25;
export const CONSTELLATION_4_SECONDS = 10;
// Constellation 6: each Normal Attack, Charged Attack, Elemental Skill and Burst gives her 6% Electro DMG Bonus for 8
// Seconds, from a source of its own so the same kind of action restarts it, as gcsim v2.47.2 (MIT) keqing/cons.go gives
// It
export const CONSTELLATION_6 = 6;
export const CONSTELLATION_6_ELECTRO_DAMAGE_BONUS = 0.06;
export const CONSTELLATION_6_SECONDS = 8;
// Constellation 2: a normal or charged attack's hit on an enemy under Electro gives a 50% chance of an Electro
// Particle, at most once every 5 seconds, which lands 100 frames later at the default ParticleDelay, as gcsim v2.47.2
// (MIT) keqing/cons.go gives it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/keqing/cons.go
export const CONSTELLATION_2 = 2;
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
