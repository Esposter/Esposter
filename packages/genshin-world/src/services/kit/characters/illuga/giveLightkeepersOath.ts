import type { KitContext } from "#src/models/kit/KitContext";

import {
  LIGHTKEEPERS_OATH_SECONDS,
  LIGHTKEEPERS_OATH_STATUS_ID,
  TORCHFORGER_ASCENSION,
} from "#src/services/kit/characters/illuga/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";

// Gives each other deployed member Lightkeeper's Oath as Illuga's skill or burst starts, from ascension 1 on
export const giveLightkeepersOath = ({ activeCombatant, kitEffectState, party }: KitContext): void => {
  if (activeCombatant.ascension < TORCHFORGER_ASCENSION) return;
  for (const characterId of getDeployedCharacterIds(party))
    if (characterId !== activeCombatant.characterId)
      addKitStatus(kitEffectState, characterId, {
        id: LIGHTKEEPERS_OATH_STATUS_ID,
        secondsRemaining: LIGHTKEEPERS_OATH_SECONDS,
      });
};
