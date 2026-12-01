import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { Party } from "#src/models/party/Party";

import { ElementDamageBonusAttributeMap } from "#src/services/combat/damage/ElementDamageBonusAttributeMap";
import { CONSTELLATION_6_DAMAGE_BONUS, CONSTELLATION_6_SECONDS } from "#src/services/kit/characters/kirara/constants";
import { CONSTELLATION_6 } from "#src/services/kit/constants";
import { buffKitTeam } from "#src/services/kit/effects/buffKitTeam";

export const buffTeamElementalDamage = (kitEffectState: KitEffectState, party: Party, combatant: Combatant): void => {
  if (combatant.constellationCount < CONSTELLATION_6) return;

  for (const attribute of Object.values(ElementDamageBonusAttributeMap))
    buffKitTeam(kitEffectState, party, {
      amount: CONSTELLATION_6_DAMAGE_BONUS,
      attribute,
      secondsRemaining: CONSTELLATION_6_SECONDS,
    });
};
