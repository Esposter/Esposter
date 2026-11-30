import type { KitContext } from "#src/models/kit/KitContext";

import {
  SEEDS_OF_SKANDHA_CAST_SECONDS,
  SEEDS_OF_SKANDHA_CAST_STATUS_ID,
} from "#src/services/kit/characters/nahida/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";

// Starts a cast of All Schemes to Know, restarting the count of the marks it gives
export const startSkillCast = ({ activeCombatant, kitEffectState }: KitContext): void => {
  addKitStatus(kitEffectState, activeCombatant.characterId, {
    id: SEEDS_OF_SKANDHA_CAST_STATUS_ID,
    secondsRemaining: SEEDS_OF_SKANDHA_CAST_SECONDS,
    stacks: 0,
  });
};
