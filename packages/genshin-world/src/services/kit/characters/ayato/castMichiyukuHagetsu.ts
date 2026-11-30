import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import {
  MICHIYUKU_HAGETSU_ENERGY,
  MICHIYUKU_HAGETSU_ENERGY_CEILING,
  MICHIYUKU_HAGETSU_ID,
} from "#src/services/kit/characters/ayato/constants";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";
import { getPartyMember } from "#src/services/party/getPartyMember";

// Michiyuku Hagetsu's field follows the whole world, as the energy is given to Ayato wherever he stands off the field
export const castMichiyukuHagetsu = (kitEffectState: KitEffectState, combatant: Combatant): void => {
  castKitField(
    kitEffectState,
    combatant.characterId,
    { x: 0, z: 0 },
    {
      id: MICHIYUKU_HAGETSU_ID,
      nextTickSeconds: 1,
      onTick: ({ party }) => {
        if (getPartyMember(party, combatant.characterId).energy < MICHIYUKU_HAGETSU_ENERGY_CEILING)
          gainPartyMemberEnergy(party, combatant, MICHIYUKU_HAGETSU_ENERGY);
      },
      secondsRemaining: Number.POSITIVE_INFINITY,
      tickIntervalSeconds: 1,
    },
  );
};
