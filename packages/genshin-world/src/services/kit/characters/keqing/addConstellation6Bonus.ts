import type { KitContext } from "#src/models/kit/KitContext";

import { Attribute } from "#src/models/character/Attribute";
import {
  CONSTELLATION_6_ELECTRO_DAMAGE_BONUS,
  CONSTELLATION_6_SECONDS,
} from "#src/services/kit/characters/keqing/constants";
import { CONSTELLATION_6 } from "#src/services/kit/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";

// Constellation 6's Electro DMG Bonus from the start of an action, which the same kind of action restarts for its
// Source
export const addConstellation6Bonus = (
  { activeCombatant: { characterId, constellationCount }, kitEffectState }: KitContext,
  source: string,
): void => {
  if (constellationCount < CONSTELLATION_6) return;
  buffKitMember(kitEffectState, characterId, {
    amount: CONSTELLATION_6_ELECTRO_DAMAGE_BONUS,
    attribute: Attribute.ElectroDamageBonus,
    secondsRemaining: CONSTELLATION_6_SECONDS,
    source: `keqing-constellation-6-${source}`,
  });
};
