import type { EnemyStatus } from "#src/models/enemy/EnemyStatus";

export const CONSTELLATION_6_HEALTH_SHARE = 0.5;
export const CONSTELLATION_6_ELEMENTAL_MASTERY = 200;
export const CONSTELLATION_6_INCOMING_HEALING_BONUS = 0.3;
export const CONSTELLATION_6_TICK_SECONDS = 0.5;
export const CONSTELLATION_6_SOURCE = "diona-constellation-6";

// Drunkards' Farce, as the dump's Diona_PermanentSkill_2 row (promote 4, params -0.1 and 15) gives it: from Ascension
// 4, enemies Signature Mix reaches lose 10% of their ATK for 15 seconds. Gcsim leaves it unbuilt, so each enemy the
// Burst's initial hit or a tick strikes is the one that entered its AoE
export const DRUNKARDS_FARCE_ASCENSION = 4;
export const DRUNKARDS_FARCE_STATUS: EnemyStatus = {
  attackReduction: 0.1,
  damageTakenBonus: 0,
  id: "diona-drunkards-farce",
  secondsRemaining: 15,
};
