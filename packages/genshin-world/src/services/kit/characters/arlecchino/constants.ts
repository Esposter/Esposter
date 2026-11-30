import { AttackTag } from "#src/models/combat/AttackTag";

// The attack kinds Constellation 6's CRIT covers: her Normal Attacks and Balemoon Rising
export const CONSTELLATION_6_ATTACK_TAGS = new Set<AttackTag>([AttackTag.ElementalBurst, AttackTag.NormalAttack]);
export const CONSTELLATION_6_STATUS_ID = "arlecchino-constellation-6";
