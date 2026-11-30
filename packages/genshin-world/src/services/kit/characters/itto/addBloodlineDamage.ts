import type { Combatant } from "#src/models/kit/Combatant";

// The share of Itto's DEF that each slash of the Arataki Kesagiri adds to its DMG
const BLOODLINE_DEFENSE_SHARE = 0.35;

export const addBloodlineDamage = (striker: Combatant): number => BLOODLINE_DEFENSE_SHARE * striker.attributes.defense;
