import { ReactionType } from "#src/models/combat/ReactionType";

// Measured: gcsim (MIT) nilou/skill.go, Dance of Haftkarsvar's Pirouette lasts ten seconds from the cast, and Lunar
// Prayer, which its third sword dance sets off, lasts eight seconds
// https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/nilou
export const PIROUETTE_SECONDS = 10;
export const LUNAR_PRAYER_SECONDS = 8;
export const PIROUETTE_END_TASK_ID = "nilou-pirouette-end";
// The sword dance's third step, the Luminous Illusion
export const LUMINOUS_ILLUSION_STEP = 2;
// Measured: gcsim (MIT) nilou/cons.go, Constellation 1 raises Luminous Illusion's DMG by 65%, and Constellation 6 gives
// 0.6% CRIT Rate and 1.2% CRIT DMG for each 1,000 Max HP, capped at 30% and 60%
export const CONSTELLATION_1 = 1;
export const CONSTELLATION_1_ILLUSION_DAMAGE_BONUS = 0.65;
export const CONSTELLATION_6 = 6;
export const CONSTELLATION_6_CRIT_RATE_PER_MAX_HEALTH = 0.006 / 1000;
export const CONSTELLATION_6_CRIT_RATE_MAX = 0.3;
export const CONSTELLATION_6_CRIT_DAMAGE_PER_MAX_HEALTH = 0.012 / 1000;
export const CONSTELLATION_6_CRIT_DAMAGE_MAX = 0.6;
// Measured: gcsim (MIT) nilou/asc.go, Ascension 1 gives each member of a Dendro and Hydro team Golden Chalice's Bounty
// For 30 seconds, and a Dendro hit on a member under it gives the team 100 Elemental Mastery for 10 seconds
// https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/nilou
export const ASCENSION_1 = 1;
export const GOLDEN_CHALICE_BOUNTY_SECONDS = 30;
export const GOLDEN_CHALICE_ELEMENTAL_MASTERY = 100;
// Measured: gcsim (MIT) nilou/cons.go, Constellation 2 lowers the Hydro RES of an enemy that a member under Golden
// Chalice's bounty hits with Hydro, and the Dendro RES of an enemy that a Bloom or Lunar-Bloom reaction triggers on, by
// 35% for 10 seconds. In gcsim the Dendro half is also gated on the Bounty, which the talent's text does not do, so the
// Text stands https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/nilou
export const CONSTELLATION_2 = 2;
export const CONSTELLATION_2_RES_REDUCTION = 0.35;
export const CONSTELLATION_2_SECONDS = 10;
export const CONSTELLATION_2_HYDRO_STATUS_ID = "nilou-c2-hydro";
export const CONSTELLATION_2_DENDRO_STATUS_ID = "nilou-c2-dendro";
export const CONSTELLATION_2_BLOOM_REACTION_TYPES = new Set<ReactionType>([
  ReactionType.Bloom,
  ReactionType.LunarBloom,
]);
export const GOLDEN_CHALICE_ELEMENTAL_MASTERY_SECONDS = 10;
// Measured: gcsim (MIT) nilou/cons.go, Constellation 4 gives 15 Elemental Energy when the third step of Pirouette
// Strikes an enemy, and raises Dance of Abzendegi's DMG by 50% for 8 seconds
// https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/nilou
export const CONSTELLATION_4 = 4;
export const CONSTELLATION_4_ENERGY = 15;
export const CONSTELLATION_4_BURST_DAMAGE_BONUS = 0.5;
export const CONSTELLATION_4_BURST_SECONDS = 8;
export const CONSTELLATION_4_BURST_STATUS_ID = "nilou-c4-burst";
// Measured: gcsim (MIT) nilou/asc.go, Ascension 4 raises a Bountiful Core's DMG by 9% for each 1,000 Max HP above
// 30,000, Capped at 400%
// https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/nilou
export const ASCENSION_4 = 4;
export const ASCENSION_4_HEALTH_THRESHOLD = 30_000;
export const ASCENSION_4_DAMAGE_BONUS_PER_MAX_HEALTH = 0.09 / 1000;
export const ASCENSION_4_DAMAGE_BONUS_MAX = 4;
