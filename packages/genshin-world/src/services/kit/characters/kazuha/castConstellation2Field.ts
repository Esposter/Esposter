import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { Attribute } from "#src/models/character/Attribute";
import {
  CONSTELLATION_2_CHECK_SECONDS,
  CONSTELLATION_2_ELEMENTAL_MASTERY,
  CONSTELLATION_2_FIELD_ID,
  CONSTELLATION_2_RADIUS,
  CONSTELLATION_2_SECONDS,
  CONSTELLATION_2_SOURCE,
} from "#src/services/kit/characters/kazuha/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { checkIsInKitField } from "#src/services/kit/effects/checkIsInKitField";

// Constellation 2's field, cast with the Autumn Whirlwind and standing as long as it: each check gives the active
// Member, and Kazuha too when he is off the field, Elemental Mastery for a second while the active member stands within
// Its circle
export const castConstellation2Field = (
  kitEffectState: KitEffectState,
  characterId: number,
  whirlwind: KitSummon,
): void => {
  const field = castKitField(kitEffectState, characterId, whirlwind.body.position, {
    id: CONSTELLATION_2_FIELD_ID,
    nextTickSeconds: 0,
    onTick: ({ activeCombatant, body, kitEffectState: tickState }) => {
      if (!checkIsInKitField(field, body.position)) return;
      const buff = {
        amount: CONSTELLATION_2_ELEMENTAL_MASTERY,
        attribute: Attribute.ElementalMastery,
        secondsRemaining: CONSTELLATION_2_SECONDS,
        source: CONSTELLATION_2_SOURCE,
      };
      buffKitMember(tickState, activeCombatant.characterId, buff);
      if (activeCombatant.characterId !== characterId) buffKitMember(tickState, characterId, buff);
    },
    radius: CONSTELLATION_2_RADIUS,
    secondsRemaining: whirlwind.secondsRemaining,
    tickIntervalSeconds: CONSTELLATION_2_CHECK_SECONDS,
  });
};
