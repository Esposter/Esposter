import { SHEER_COLD_DAMAGE_FLAT, SHEER_COLD_DAMAGE_SHARE } from "#src/services/sheerCold/constants";

// The damage a full gauge deals over its intervals: its share of the character's max HP and the flat amount, each
export const getSheerColdDamage = (intervals: number, maxHealth: number): number =>
  intervals * (SHEER_COLD_DAMAGE_SHARE * maxHealth + SHEER_COLD_DAMAGE_FLAT);
