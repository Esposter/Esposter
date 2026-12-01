import type { EnemyStatus } from "#src/models/enemy/EnemyStatus";
import type { Combatant } from "#src/models/kit/Combatant";

import { Element } from "#src/models/shared/Element";
import {
  ASCENSION_4_RES_SHREDS,
  ASCENSION_4_SECONDS,
  ASCENSION_4_STATUS_ID,
  CRYO_HYDRO_ELEMENTS,
} from "#src/services/kit/characters/escoffier/constants";
import { ASCENSION_4 } from "#src/services/kit/constants";
import { countDeployedElements } from "#src/services/party/countDeployedElements";

// The RES shred a hit of hers applies to the enemy it strikes, as the team stands
export const getAscension4Status = (combatant: Combatant): EnemyStatus | undefined => {
  const shred = ASCENSION_4_RES_SHREDS[countDeployedElements(combatant.deployedElements, CRYO_HYDRO_ELEMENTS)];
  if (combatant.ascension < ASCENSION_4 || !shred) return undefined;
  return {
    damageTakenBonus: 0,
    id: ASCENSION_4_STATUS_ID,
    resistanceReduction: { [Element.Cryo]: shred, [Element.Hydro]: shred },
    secondsRemaining: ASCENSION_4_SECONDS,
  };
};
