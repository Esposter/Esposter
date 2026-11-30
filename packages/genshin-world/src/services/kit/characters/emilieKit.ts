import type { KitBehaviour } from "#src/models/kit/KitBehaviour";

import { getAscension4DamageBonus } from "#src/services/kit/characters/emilie/getAscension4DamageBonus";
import { getConstellationStatus } from "#src/services/kit/characters/emilie/getConstellationStatus";

export const EMILIE_CHARACTER_ID = 10_000_099;
// Emilie's behaviour: the Lumidouce Case's summon hit and Spiritbreath Thorn each cut the Dendro RES of the enemy they
// Strike from Constellation 2, and from Ascension 4 each strike of hers on a Burning enemy adds a DMG Bonus read from
// Her total ATK. Thorn's cooldown has always run out before the skill's comes round again, so every press lands it. Not
// Built: the Lumidouce Case's ticks, its levels and Cleardew, so the skill deals its summon hit and Thorn only; and the
// Burst, the Lumidouce Case at level 3 striking a random enemy in its area every 0.3 seconds and moving on Cleardew, so
// Until the Cleardew hook lands the burst deals nothing and only spends its energy
// Constellation 1 needs Fragrance Extraction's DMG and Cleardew Cologne's Lingering Fragrance, which are not built
// Constellation 4 needs Aromatic Explication's duration and target interval, which the Lumidouce Case does not build
// Constellation 6 needs Abiding Fragrance and Aromatic Explication's bursts, which are not built
export const createEmilieKitBehaviour = (): KitBehaviour => ({
  getStrikeDamageBonus: ({ combatant }, enemy) => getAscension4DamageBonus(combatant, enemy),
  skill: { hits: [{ enemyStatus: getConstellationStatus }, { enemyStatus: getConstellationStatus }] },
});
