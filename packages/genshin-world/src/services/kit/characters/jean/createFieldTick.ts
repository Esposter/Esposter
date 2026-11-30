import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitField } from "#src/models/kit/KitField";

import { addEnemyStatus } from "#src/services/enemy/addEnemyStatus";
import {
  ANEMO_RESISTANCE_CONSTELLATION,
  ANEMO_RESISTANCE_STATUS,
  LET_THE_WIND_LEAD_ASCENSION,
  LET_THE_WIND_LEAD_ENERGY_SHARE,
} from "#src/services/kit/characters/jean/constants";
import { changeKitMemberHealth } from "#src/services/kit/effects/changeKitMemberHealth";
import { checkIsInKitField } from "#src/services/kit/effects/checkIsInKitField";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";

// The Dandelion Field's tick, written for Jean as she cast it, with its heals in HP. Tick 0 is its activation, which
// Heals the character on the field by the activation heal and, from Ascension 4, gives Jean back a fifth of the
// Burst's energy. Each later tick heals the character on the field by the regeneration. From Constellation 4 each tick
// Also cuts the Anemo RES of each opponent within the field
export const createFieldTick =
  (owner: Combatant, field: Pick<KitField, "centre" | "radius">, activationHeal: number, regenerationHeal: number) =>
  (context: KitContext, tickIndex: number): void => {
    const isActivation = tickIndex === 0;
    changeKitMemberHealth(
      context,
      owner,
      context.activeCombatant.characterId,
      isActivation ? activationHeal : regenerationHeal,
    );
    if (owner.constellationCount >= ANEMO_RESISTANCE_CONSTELLATION)
      for (const enemy of context.enemyMap.values())
        if (checkIsInKitField(field, enemy.position)) addEnemyStatus(enemy, ANEMO_RESISTANCE_STATUS);
    if (!isActivation || owner.ascension < LET_THE_WIND_LEAD_ASCENSION) return;
    gainPartyMemberEnergy(context.party, owner, LET_THE_WIND_LEAD_ENERGY_SHARE * owner.kit.burstEnergyCost);
  };
