import type { KitContext } from "#src/models/kit/KitContext";

import { Attribute } from "#src/models/character/Attribute";
import {
  CONSTELLATION_6_ELEMENTAL_MASTERY,
  CONSTELLATION_6_HEALTH_SHARE,
  CONSTELLATION_6_INCOMING_HEALING_BONUS,
  CONSTELLATION_6_SOURCE,
  CONSTELLATION_6_TICK_SECONDS,
} from "#src/services/kit/characters/diona/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";
import { getPartyMember } from "#src/services/party/getPartyMember";

// The buffs Cat's Tail Closing Time gives each deployed member on a tick, each lasting to the next: Elemental Mastery
// Above half its HP, and Incoming Healing Bonus at or below it
export const addConstellation6Buffs = ({ kitEffectState, party }: KitContext): void => {
  for (const characterId of getDeployedCharacterIds(party)) {
    const { healthShare } = getPartyMember(party, characterId);
    if (healthShare <= CONSTELLATION_6_HEALTH_SHARE)
      buffKitMember(kitEffectState, characterId, {
        amount: CONSTELLATION_6_INCOMING_HEALING_BONUS,
        attribute: Attribute.IncomingHealingBonus,
        secondsRemaining: CONSTELLATION_6_TICK_SECONDS,
        source: CONSTELLATION_6_SOURCE,
      });
    else
      buffKitMember(kitEffectState, characterId, {
        amount: CONSTELLATION_6_ELEMENTAL_MASTERY,
        attribute: Attribute.ElementalMastery,
        secondsRemaining: CONSTELLATION_6_TICK_SECONDS,
        source: CONSTELLATION_6_SOURCE,
      });
  }
};
